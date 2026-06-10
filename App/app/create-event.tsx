import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
  Image,
  KeyboardAvoidingView,
  Modal,
  TouchableWithoutFeedback,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { CheckCircle2, AlertCircle, X, Camera, Upload } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { uploadApi, API_HOST } from '../services/api';

const CATEGORIES = ['Computer', 'Engineering', 'Business', 'Science', 'Art', 'Health'];

import { BUILDINGS, getOrganizerById } from '../store/data';
import { useAppState } from '../store/app-state';

import DateTimePicker from '@react-native-community/datetimepicker';

const getImageUrl = (url?: string) => {
  if (!url) return '';
  // Replace localhost with the real host on all platforms —
  // physical devices cannot reach the dev machine via "localhost"
  if (url.includes('localhost')) {
    return url.replace('localhost', API_HOST);
  }
  return url;
};


export default function CreateEvent() {
  const { 
    selectedOrganizerId, 
    addEvent, 
    isEditMode, 
    selectedEventId, 
    events, 
    updateExistingEvent 
  } = useAppState();
  const organizer = getOrganizerById(selectedOrganizerId);

  const [title, setTitle] = useState('');
  const [date, setDate] = useState(new Date());
  const [time, setTime] = useState(new Date());
  const [location, setLocation] = useState('');
  const [capacity, setCapacity] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [fundingGoal, setFundingGoal] = useState('');
  
  const [imageUri, setImageUri] = useState('');
  const [uploadedImageUrl, setUploadedImageUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  
  const [dateText, setDateText] = useState('');
  const [timeText, setTimeText] = useState('');
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState<'success' | 'error'>('success');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (isEditMode && selectedEventId) {
      const eventToEdit = events.find(e => e.id === selectedEventId);
      if (eventToEdit) {
        setTitle(eventToEdit.title);
        setLocation(eventToEdit.location);
        setCapacity(eventToEdit.capacity.toString());
        setDescription(eventToEdit.description);
        setSelectedCategory(eventToEdit.category);
        setDateText(eventToEdit.date);
        setTimeText(eventToEdit.time);
        setImageUri(eventToEdit.imageUrl || '');
        setUploadedImageUrl(eventToEdit.imageUrl || '');
        setFundingGoal(eventToEdit.fundingGoal ? eventToEdit.fundingGoal.toString() : '');

        if (eventToEdit.dateRaw) {
          setDate(new Date(eventToEdit.dateRaw));
        } else if (eventToEdit.date) {
          const parsed = new Date(eventToEdit.date);
          if (!isNaN(parsed.getTime())) {
            setDate(parsed);
          }
        }
      }
    } else {
      setTitle('');
      setLocation('');
      setCapacity('');
      setDescription('');
      setSelectedCategory('');
      setDateText('');
      setTimeText('');
      setDate(new Date());
      setTime(new Date());
      setImageUri('');
      setUploadedImageUrl('');
      setFundingGoal('');
    }
  }, [isEditMode, selectedEventId, events]);

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setDate(selectedDate);
      setDateText(selectedDate.toLocaleDateString());
    }
  };

  const onTimeChange = (event: any, selectedTime?: Date) => {
    setShowTimePicker(false);
    if (selectedTime) {
      setTime(selectedTime);
      setTimeText(selectedTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }
  };

  const handlePickImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert('Permission Denied', 'Please allow media library access to pick an image.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const selectedUri = result.assets[0].uri;
        setImageUri(selectedUri);
        setUploadedImageUrl('');
      }
    } catch (err: any) {
      Alert.alert('Error', 'Failed to pick image: ' + err.message);
    }
  };

  const handleRemoveImage = () => {
    setImageUri('');
    setUploadedImageUrl('');
  };

  const handleSubmit = async () => {
    // Basic Validation
    if (!title || !dateText || !timeText || !location || !capacity || !selectedCategory) {
      setModalType('error');
      setErrorMessage('Please fill in all required fields before submitting.');
      setModalVisible(true);
      return;
    }

    setIsUploading(true);
    let finalImageUrl = uploadedImageUrl;

    if (imageUri && !imageUri.startsWith('http')) {
      try {
        const formData = new FormData();
        const filename = imageUri.split('/').pop() || 'image.jpg';
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : `image/jpeg`;

        formData.append('image', {
          uri: imageUri,
          name: filename,
          type,
        } as any);

        const uploadRes = await uploadApi.uploadImage(formData);
        if (uploadRes.data && uploadRes.data.url) {
          finalImageUrl = uploadRes.data.url;
          setUploadedImageUrl(finalImageUrl);
        }
      } catch (err: any) {
        setIsUploading(false);
        setModalType('error');
        setErrorMessage('Failed to upload event cover image: ' + (err.message || 'Server error'));
        setModalVisible(true);
        return;
      }
    }

    const endDateTime = new Date(time);
    endDateTime.setHours(time.getHours() + 3);
    const endTimeText = endDateTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Format date as YYYY-MM-DD
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    const dateRawText = `${yyyy}-${mm}-${dd}`;

    const eventData = {
      title,
      category: selectedCategory,
      organizer: selectedOrganizerId,
      organizerName: organizer?.name || 'IAU',
      organizerId: selectedOrganizerId,
      date: dateText && dateText !== 'Select Date' ? dateText : (isEditMode && selectedEventId ? (events.find(e => e.id === selectedEventId)?.date || dateText) : dateText),
      dateRaw: isEditMode && selectedEventId ? (events.find(e => e.id === selectedEventId)?.dateRaw || dateRawText) : dateRawText,
      time: timeText && timeText !== 'Select Time' ? timeText : (isEditMode && selectedEventId ? (events.find(e => e.id === selectedEventId)?.time || timeText) : timeText),
      endTime: isEditMode && selectedEventId ? (events.find(e => e.id === selectedEventId)?.endTime || endTimeText) : endTimeText,
      location: location,
      building: location,
      description: description,
      capacity: parseInt(capacity) || 0,
      fundingGoal: parseInt(fundingGoal) || 0,
      fundingReceived: isEditMode && selectedEventId ? (events.find(e => e.id === selectedEventId)?.fundingReceived || 0) : 0,
      imageUrl: finalImageUrl,
    };

    try {
      if (isEditMode && selectedEventId) {
        await updateExistingEvent(selectedEventId, eventData);
      } else {
        await addEvent(eventData);
      }
      setIsUploading(false);
      setModalType('success');
      setModalVisible(true);
    } catch (err: any) {
      setIsUploading(false);
      setModalType('error');
      setErrorMessage(err.message || 'Failed to submit event details.');
      setModalVisible(true);
    }
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    if (modalType === 'success') {
      router.push('/organizer-dashboard');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <LinearGradient
        colors={['rgba(255,255,255,0.20)', 'rgba(227,236,248,0.20)', 'rgba(116,82,150,0.20)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <SafeAreaView style={styles.safeArea} edges={['top']}>
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.backBtn}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <X size={24} color="#333" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{isEditMode ? 'Edit Event' : 'Create Event'}</Text>
            <View style={{ width: 24 }} />
          </View>

          <View style={styles.divider} />

          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ flex: 1 }}
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
            >
              {/* Event Cover Photo Picker Section */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Event Cover Image</Text>
                {imageUri ? (
                  <View style={styles.imagePreviewContainer}>
                    <TouchableOpacity onPress={handlePickImage} activeOpacity={0.9} style={{ width: '100%', height: '100%' }}>
                      <Image source={{ uri: getImageUrl(imageUri) }} style={styles.imagePreview} />
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={styles.removeImageBtn} 
                      onPress={handleRemoveImage}
                      activeOpacity={0.8}
                    >
                      <X size={16} color="#fff" />
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity 
                    style={styles.imagePickerContainer} 
                    onPress={handlePickImage}
                    activeOpacity={0.7}
                  >
                    <View style={styles.imagePlaceholderContainer}>
                      <Camera size={28} color="#745296" style={{ marginBottom: 8 }} />
                      <Text style={styles.imagePlaceholderText}>Upload Event Cover Photo</Text>
                      <Text style={styles.imageSubtext}>JPG, PNG, WEBP up to 5MB</Text>
                    </View>
                  </TouchableOpacity>
                )}
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Event Title</Text>
                <TextInput
                  placeholder="Enter event title"
                  placeholderTextColor="#aaaaaa"
                  style={styles.input}
                  value={title}
                  onChangeText={setTitle}
                />
              </View>

              <View style={styles.rowFields}>
                <View style={[styles.fieldGroup, { flex: 1, marginRight: 10 }]}>
                  <Text style={styles.label}>Date</Text>
                  <TouchableOpacity 
                    style={styles.input} 
                    onPress={() => setShowDatePicker(true)}
                  >
                    <Text style={{ color: dateText ? '#333' : '#aaaaaa', marginTop: 15 }}>
                      {dateText || 'Select Date'}
                    </Text>
                  </TouchableOpacity>
                  {showDatePicker && (
                    <DateTimePicker
                      value={date}
                      mode="date"
                      display="default"
                      onChange={onDateChange}
                    />
                  )}
                </View>
                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <Text style={styles.label}>Time</Text>
                  <TouchableOpacity 
                    style={styles.input} 
                    onPress={() => setShowTimePicker(true)}
                  >
                    <Text style={{ color: timeText ? '#333' : '#aaaaaa', marginTop: 15 }}>
                      {timeText || 'Select Time'}
                    </Text>
                  </TouchableOpacity>
                  {showTimePicker && (
                    <DateTimePicker
                      value={time}
                      mode="time"
                      display="default"
                      onChange={onTimeChange}
                    />
                  )}
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Location</Text>
                <TouchableOpacity 
                  style={styles.input} 
                  onPress={() => setShowLocationPicker(true)}
                >
                  <Text style={{ color: location ? '#333' : '#aaaaaa', marginTop: 15 }}>
                    {location || 'Select Building / Hall'}
                  </Text>
                </TouchableOpacity>

                {/* Building Picker Modal */}
                <Modal
                  visible={showLocationPicker}
                  transparent={true}
                  animationType="slide"
                  onRequestClose={() => setShowLocationPicker(false)}
                >
                  <TouchableWithoutFeedback onPress={() => setShowLocationPicker(false)}>
                    <View style={styles.modalOverlay}>
                      <TouchableWithoutFeedback onPress={e => e.stopPropagation()}>
                        <View style={styles.buildingModalContent}>
                          <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Select Location</Text>
                            <TouchableOpacity onPress={() => setShowLocationPicker(false)}>
                              <X size={24} color="#333" />
                            </TouchableOpacity>
                          </View>
                          <ScrollView style={styles.buildingsList} showsVerticalScrollIndicator={false}>
                            {BUILDINGS.map((building) => (
                              <TouchableOpacity
                                key={building.id}
                                style={[
                                  styles.buildingItem,
                                  location === building.name && styles.buildingItemActive
                                ]}
                                onPress={() => {
                                  setLocation(building.name);
                                  setShowLocationPicker(false);
                                }}
                              >
                                <Text style={[
                                  styles.buildingItemText,
                                  location === building.name && styles.buildingItemTextActive
                                ]}>
                                  {building.name}
                                </Text>
                              </TouchableOpacity>
                            ))}
                          </ScrollView>
                        </View>
                      </TouchableWithoutFeedback>
                    </View>
                  </TouchableWithoutFeedback>
                </Modal>
              </View>

              <View style={styles.rowFields}>
                <View style={[styles.fieldGroup, { flex: 1, marginRight: 10 }]}>
                  <Text style={styles.label}>Capacity</Text>
                  <TextInput
                    placeholder="Max attendees"
                    placeholderTextColor="#aaaaaa"
                    style={styles.input}
                    keyboardType="number-pad"
                    value={capacity}
                    onChangeText={setCapacity}
                  />
                </View>
                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <Text style={styles.label}>Funding Goal ($)</Text>
                  <TextInput
                    placeholder="e.g. 1000"
                    placeholderTextColor="#aaaaaa"
                    style={styles.input}
                    keyboardType="number-pad"
                    value={fundingGoal}
                    onChangeText={setFundingGoal}
                  />
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Description</Text>
                <TextInput
                  placeholder="Describe your event..."
                  placeholderTextColor="#aaaaaa"
                  style={[styles.input, styles.textArea]}
                  multiline
                  numberOfLines={4}
                  value={description}
                  onChangeText={setDescription}
                  textAlignVertical="top"
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Category</Text>
                <View style={styles.categoriesGrid}>
                  {CATEGORIES.map((cat) => (
                    <TouchableOpacity
                      key={cat}
                      style={[
                        styles.categoryChip,
                        selectedCategory === cat && styles.categoryChipActive,
                      ]}
                      onPress={() => setSelectedCategory(cat)}
                    >
                      <Text style={[
                        styles.categoryChipText,
                        selectedCategory === cat && styles.categoryChipTextActive,
                      ]}>
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <TouchableOpacity
                style={[styles.submitBtn, isUploading && { opacity: 0.8 }]}
                onPress={handleSubmit}
                disabled={isUploading}
              >
                {isUploading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.submitBtnText}>{isEditMode ? 'Update Event' : 'Submit for Approval'}</Text>
                )}
              </TouchableOpacity>

              <View style={{ height: 40 }} />
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </LinearGradient>

      {/* Status Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={handleCloseModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {modalType === 'success' ? (
              <View style={styles.modalBody}>
                <CheckCircle2 size={70} color="#4CAF50" strokeWidth={1.5} />
                <Text style={styles.modalTitleStatus}>{isEditMode ? 'Updated Successfully!' : 'Created Successfully!'}</Text>
                <Text style={styles.modalMessage}>
                  {isEditMode 
                    ? 'Your event details have been updated successfully.' 
                    : 'Your event has been submitted for approval. You will be notified once it\'s reviewed.'}
                </Text>
              </View>
            ) : (
              <View style={styles.modalBody}>
                <AlertCircle size={70} color="#F44336" strokeWidth={1.5} />
                <Text style={[styles.modalTitleStatus, { color: '#F44336' }]}>Oops! Error</Text>
                <Text style={styles.modalMessage}>{errorMessage}</Text>
              </View>
            )}

            <TouchableOpacity
              style={[
                styles.modalBtn,
                modalType === 'error' && { backgroundColor: '#F44336' }
              ]}
              onPress={handleCloseModal}
            >
              <Text style={styles.modalBtnText}>{modalType === 'success' ? 'Go to Dashboard' : 'Try Again'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const INPUT_HEIGHT = 52;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  gradient: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 10,
    paddingBottom: 15,
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    width: '100%',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  fieldGroup: {
    marginBottom: 18,
  },
  rowFields: {
    flexDirection: 'row',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginLeft: 4,
  },
  input: {
    height: INPUT_HEIGHT,
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingHorizontal: 16,
    fontSize: 14,
    color: '#333',
    borderWidth: 1,
    borderColor: '#f0f0f0',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  textArea: {
    height: 110,
    paddingTop: 14,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#fff',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#e0d8ec',
  },
  categoryChipActive: {
    backgroundColor: '#745296',
    borderColor: '#745296',
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#745296',
  },
  categoryChipTextActive: {
    color: '#fff',
  },
  submitBtn: {
    backgroundColor: '#745296',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
    ...Platform.select({
      ios: {
        shadowColor: '#745296',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  submitBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 30,
    padding: 32,
    width: '100%',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  modalBody: {
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitleStatus: {
    fontSize: 22,
    fontWeight: '800',
    color: '#333',
    marginTop: 16,
    marginBottom: 10,
    textAlign: 'center',
  },
  modalMessage: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
  },
  modalBtn: {
    backgroundColor: '#745296',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 16,
    width: '100%',
    alignItems: 'center',
  },
  modalBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  buildingModalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 24,
    width: '100%',
    maxHeight: '70%',
    position: 'absolute',
    bottom: 0,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingHorizontal: 4,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#333',
  },
  buildingsList: {
    marginBottom: 20,
  },
  buildingItem: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 14,
    marginBottom: 8,
    backgroundColor: '#f9f9f9',
  },
  buildingItemActive: {
    backgroundColor: '#74529620',
    borderWidth: 1,
    borderColor: '#745296',
  },
  buildingItemText: {
    fontSize: 15,
    color: '#555',
    fontWeight: '600',
  },
  buildingItemTextActive: {
    color: '#745296',
    fontWeight: '700',
  },
  imagePickerContainer: {
    width: '100%',
    height: 170,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#74529630',
    borderStyle: 'dashed',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#745296',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.04,
        shadowRadius: 10,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  imagePreviewContainer: {
    width: '100%',
    height: 170,
    position: 'relative',
    borderRadius: 16,
    overflow: 'hidden',
  },
  imagePreview: {
    width: '100%',
    height: '100%',
    borderRadius: 16,
  },
  removeImageBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  imagePlaceholderContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  imagePlaceholderText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  imageSubtext: {
    fontSize: 11,
    color: '#888',
  },
});
