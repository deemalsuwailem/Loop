import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  Dimensions,
  Image,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Edit2, Mail, X, Link, Info, AlignLeft } from 'lucide-react-native';
import { Modal } from 'react-native';

import { getUserRole, getProfileData, setProfileData } from '../store/global-state';
import { getOrganizerById, getEventsByOrganizer, getUpdatesByOrganizer } from '../store/data';
import { useAppState as useEventsState } from '../store/app-state';
import { usersApi } from '../services/api';
import BottomTabNav from '../components/BottomTabNav';

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150'
];

const { width } = Dimensions.get('window');

export default function OrganizerProfile() {
  const role = getUserRole();
  const profile = getProfileData();
  const isInternal = role === 'ORGANIZER';
  
  const [activeTab, setActiveTab] = useState('About');
  const { selectedOrganizerId, toggleSaved, isEventSaved, setSelectedEvent } = useEventsState();
  
  // Data for External View
  const organizer = getOrganizerById(selectedOrganizerId);
  const events = getEventsByOrganizer(selectedOrganizerId);
  const updates = getUpdatesByOrganizer(selectedOrganizerId);
  const tabs = ['About', 'Events', 'Updates'];

  // Form State (for Internal)
  const [organizerFirstName, setOrganizerFirstName] = useState(profile.firstName || '');
  const [organizerLastName, setOrganizerLastName] = useState(profile.lastName || '');
  const [organizerProfileImage, setOrganizerProfileImage] = useState(profile.profileImage || PRESET_AVATARS[1]);
  const [avatarModalVisible, setAvatarModalVisible] = useState(false);
  const [bio, setBio] = useState(profile.bio);
  const [description, setDescription] = useState(profile.description);
  const [emailState, setEmailState] = useState(profile.email);
  const [xAccount, setXAccount] = useState(profile.xAccount);
  const [linkedIn, setLinkedIn] = useState(profile.linkedIn);

  // Change Password Specific States
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleChangePasswordSubmit = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields.');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'New password and confirm password do not match.');
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert('Error', 'New password must be at least 6 characters.');
      return;
    }

    try {
      await usersApi.changePassword({ currentPassword, newPassword });
      Alert.alert('Success', 'Password changed successfully!');
      setPasswordModalVisible(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Could not change password.';
      Alert.alert('Error', msg);
    }
  };

  const { refreshUserData } = useEventsState();

  useEffect(() => {
    const fetchLatestData = async () => {
      try {
        await refreshUserData();
        const updated = getProfileData();
        setOrganizerFirstName(updated.firstName || '');
        setOrganizerLastName(updated.lastName || '');
        setOrganizerProfileImage(updated.profileImage || PRESET_AVATARS[1]);
        setBio(updated.bio || '');
        setDescription(updated.description || '');
        setEmailState(updated.email || '');
        setXAccount(updated.xAccount || '');
        setLinkedIn(updated.linkedIn || '');
      } catch {}
    };
    fetchLatestData();
  }, []);

  const handleSave = async () => {
    if (!organizerFirstName.trim() || !organizerLastName.trim()) {
      Alert.alert('Error', 'First name and Last name are required.');
      return;
    }

    try {
      const fullName = `${organizerFirstName.trim()} ${organizerLastName.trim()}`;
      await usersApi.updateMe({
        firstName: organizerFirstName.trim(),
        lastName: organizerLastName.trim(),
        displayName: fullName,
        profileImage: organizerProfileImage,
        bio,
        description,
        xAccount,
        linkedIn,
      });

      setProfileData({
        firstName: organizerFirstName.trim(),
        lastName: organizerLastName.trim(),
        displayName: fullName,
        profileImage: organizerProfileImage,
        bio,
        description,
        xAccount,
        linkedIn,
      });

      Alert.alert('Success', 'Profile updated successfully!', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Could not save profile changes.';
      Alert.alert('Error', msg);
    }
  };

  const handleEventPress = (id: string) => {
    setSelectedEvent(id);
    router.push('/event-detail');
  };

  const renderExternalView = () => {
    if (!organizer) return <Text style={styles.emptyText}>Organizer not found</Text>;
    
    return (
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.organizerCard}>
          <View style={styles.topSection}>
            <View style={styles.avatarCircle} />
            <View style={styles.nameSection}>
              <Text style={styles.organizerName}>{organizer.name}</Text>
              <TouchableOpacity style={styles.followBtn}>
                <Text style={styles.followBtnText}>Follow</Text>
              </TouchableOpacity>
            </View>
          </View>
          <Text style={styles.shortBio}>{organizer.description}</Text>
        </View>

        <View style={styles.tabsContainer}>
          {tabs.map((tab) => (
            <TouchableOpacity key={tab} onPress={() => setActiveTab(tab)} style={styles.tabItem}>
              <Text style={[styles.tabText, activeTab === tab ? styles.activeTabText : styles.inactiveTabText]}>
                {tab}
              </Text>
              {activeTab === tab && <View style={styles.activeIndicator} />}
            </TouchableOpacity>
          ))}
        </View>

        {activeTab === 'About' && (
          <View style={styles.aboutContentCard}>
            <Text style={styles.sectionTitle}>Who are we?</Text>
            <Text style={styles.longDescription}>{organizer.description}</Text>
            <Text style={styles.deptInfo}>Department of: {organizer.name}</Text>
            <View style={styles.socialIconsRow}>
              <TouchableOpacity style={styles.socialIcon}><X size={20} color="#745296" /></TouchableOpacity>
              <TouchableOpacity style={styles.socialIcon}><Mail size={20} color="#745296" /></TouchableOpacity>
            </View>
          </View>
        )}

        {activeTab === 'Events' && (
          <View style={styles.eventsContentCard}>
            {events.length === 0 && <Text style={styles.emptyText}>No events yet</Text>}
            {events.map((event, idx) => (
              <View key={idx} style={styles.eventCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.cardInfoCol}>
                    <Text style={styles.cardEventTitle}>{event.title}</Text>
                    <Text style={styles.cardCategory}>{event.category}</Text>
                  </View>
                </View>
                <TouchableOpacity style={styles.moreInfoBtn} onPress={() => handleEventPress(event.id)}>
                  <Text style={styles.moreInfoText}>More Information</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {activeTab === 'Updates' && (
          <View style={styles.updatesContentCard}>
            {updates.length === 0 && <Text style={styles.emptyText}>No updates yet</Text>}
            {updates.map((update, idx) => (
              <View key={idx} style={styles.updateCard}>
                <Text style={styles.updateAuthorName}>{update.organizerName}</Text>
                <Text style={styles.updateBodyText}>{update.content}</Text>
              </View>
            ))}
          </View>
        )}
        <View style={{ height: 100 }} />
      </ScrollView>
    );
  };

  const renderInternalView = () => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      {/* Top Section: Photo (Left) | Name (Right) */}
      <View style={styles.profileTopSection}>
        <View style={styles.photoContainer}>
          <View style={styles.photoWrapper}>
            <Image
              source={{ uri: organizerProfileImage }}
              style={styles.profilePhoto}
              resizeMode="cover"
            />
            <TouchableOpacity
              style={styles.cameraBtn}
              onPress={() => setAvatarModalVisible(true)}
            >
              <Image
                source={require('../assets/images/menu/camera.png')}
                style={{ width: 14, height: 14, tintColor: '#fff' }}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.nameContainer}>
          <Text style={styles.roleLabelText}>Internal Organizer</Text>
          <Text style={{ fontSize: 22, fontWeight: '700', color: '#333', marginTop: 4 }}>
            {organizerFirstName} {organizerLastName}
          </Text>
        </View>
      </View>

      {/* Form Fields */}
      <View style={styles.formContainer}>
        {/* First Name */}
        <View style={styles.inputGroup}>
          <View style={styles.labelRow}>
            <Edit2 size={16} color="#745296" />
            <Text style={styles.inputLabel}>First Name</Text>
          </View>
          <TextInput
            style={styles.textInput}
            value={organizerFirstName}
            onChangeText={setOrganizerFirstName}
            placeholder="First Name"
          />
        </View>

        {/* Last Name */}
        <View style={styles.inputGroup}>
          <View style={styles.labelRow}>
            <Edit2 size={16} color="#745296" />
            <Text style={styles.inputLabel}>Last Name</Text>
          </View>
          <TextInput
            style={styles.textInput}
            value={organizerLastName}
            onChangeText={setOrganizerLastName}
            placeholder="Last Name"
          />
        </View>

        {/* Email Address (Read-only) */}
        <View style={styles.inputGroup}>
          <View style={styles.labelRow}>
            <Mail size={16} color="#745296" />
            <Text style={styles.inputLabel}>Email Address</Text>
          </View>
          <TextInput
            style={[styles.textInput, { backgroundColor: '#f5f5f5', color: '#888' }]}
            value={emailState}
            editable={false}
            selectTextOnFocus={false}
          />
        </View>

        {/* Bio */}
        <View style={styles.inputGroup}>
          <View style={styles.labelRow}>
            <Info size={16} color="#745296" />
            <Text style={styles.inputLabel}>Bio</Text>
          </View>
          <TextInput
            style={styles.textInput}
            value={bio}
            onChangeText={setBio}
            placeholder="Short bio"
          />
        </View>

        {/* Description */}
        <View style={styles.inputGroup}>
          <View style={styles.labelRow}>
            <AlignLeft size={16} color="#745296" />
            <Text style={styles.inputLabel}>Description</Text>
          </View>
          <TextInput
            style={[styles.textInput, styles.textArea]}
            value={description}
            onChangeText={setDescription}
            multiline
            placeholder="Detailed description"
          />
        </View>

        {/* X Account */}
        <View style={styles.inputGroup}>
          <View style={styles.labelRow}>
            <X size={16} color="#745296" />
            <Text style={styles.inputLabel}>X Account</Text>
          </View>
          <TextInput
            style={styles.textInput}
            value={xAccount}
            onChangeText={setXAccount}
            placeholder="@username"
          />
        </View>

        {/* LinkedIn Account */}
        <View style={styles.inputGroup}>
          <View style={styles.labelRow}>
            <Link size={16} color="#745296" />
            <Text style={styles.inputLabel}>LinkedIn Account URL</Text>
          </View>
          <TextInput
            style={styles.textInput}
            value={linkedIn}
            onChangeText={setLinkedIn}
            placeholder="linkedin.com/in/username"
          />
        </View>

        {/* Change Password Button */}
        <View style={{ marginBottom: 20 }}>
          <Text style={[styles.inputLabel, { marginBottom: 8 }]}>Security</Text>
          <TouchableOpacity
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#fff',
              borderWidth: 1,
              borderColor: '#e2e8f0',
              padding: 14,
              borderRadius: 12,
            }}
            onPress={() => setPasswordModalVisible(true)}
          >
            <Image
              source={require('../assets/images/menu/lock.png')}
              style={{ width: 18, height: 18, tintColor: '#745296', marginRight: 12 }}
              resizeMode="contain"
            />
            <Text style={{ fontSize: 15, fontWeight: '600', color: '#333' }}>Change Password</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveBtnText}>Save Changes</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 100 }} />
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <LinearGradient colors={['#f0ebf5', '#e3ecf9']} style={styles.gradient}>
        <SafeAreaView style={styles.safeArea} edges={['top']}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}><X size={24} color="#745296" /></TouchableOpacity>
            <Text style={styles.headerTitle}>Profile</Text>
            <View style={{ width: 24 }} />
          </View>
          {isInternal ? renderInternalView() : renderExternalView()}
        </SafeAreaView>
      </LinearGradient>

      {/* ─── Avatar Selector Modal ─── */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={avatarModalVisible}
        onRequestClose={() => setAvatarModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Choose Avatar</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 16, marginVertical: 20 }}>
              {PRESET_AVATARS.map((avatar, idx) => (
                <TouchableOpacity
                  key={idx}
                  onPress={() => {
                    setOrganizerProfileImage(avatar);
                    setAvatarModalVisible(false);
                  }}
                >
                  <Image
                    source={{ uri: avatar }}
                    style={{
                      width: 80,
                      height: 80,
                      borderRadius: 40,
                      borderWidth: organizerProfileImage === avatar ? 3 : 0,
                      borderColor: '#745296',
                    }}
                  />
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={styles.cancelModalBtn}
              onPress={() => setAvatarModalVisible(false)}
            >
              <Text style={styles.cancelModalText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ─── Change Password Modal ─── */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={passwordModalVisible}
        onRequestClose={() => setPasswordModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Change Password</Text>
            
            <View style={{ width: '100%', gap: 12, marginVertical: 14 }}>
              <TextInput
                style={[styles.textInput, { margin: 0 }]}
                placeholder="Current Password"
                secureTextEntry
                value={currentPassword}
                onChangeText={setCurrentPassword}
              />
              <TextInput
                style={[styles.textInput, { margin: 0 }]}
                placeholder="New Password (min 6 chars)"
                secureTextEntry
                value={newPassword}
                onChangeText={setNewPassword}
              />
              <TextInput
                style={[styles.textInput, { margin: 0 }]}
                placeholder="Confirm New Password"
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
            </View>

            <View style={{ flexDirection: 'row', gap: 12, width: '100%', marginTop: 8 }}>
              <TouchableOpacity
                style={[styles.cancelModalBtn, { flex: 1 }]}
                onPress={() => {
                  setPasswordModalVisible(false);
                  setCurrentPassword('');
                  setNewPassword('');
                  setConfirmPassword('');
                }}
              >
                <Text style={styles.cancelModalText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.saveBtn, { flex: 1, margin: 0, height: 48, justifyContent: 'center' }]}
                onPress={handleChangePasswordSubmit}
              >
                <Text style={styles.saveBtnText}>Update</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <BottomTabNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  gradient: { flex: 1 },
  safeArea: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, paddingTop: 12, paddingBottom: 16 },
  backBtn: { padding: 8 },
  headerTitle: { fontSize: 20, fontWeight: '800', color: '#333' },
  scrollContent: { paddingHorizontal: 24, paddingTop: 10 },
  emptyText: { textAlign: 'center', marginTop: 40, color: '#999' },

  // External View Styles
  organizerCard: { padding: 20, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 16, borderWidth: 1, borderColor: '#745296', marginBottom: 20 },
  topSection: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  avatarCircle: { width: 65, height: 65, borderRadius: 32.5, backgroundColor: '#E5E5EA' },
  nameSection: { marginLeft: 15, gap: 5 },
  organizerName: { fontSize: 18, fontWeight: '700', color: '#333' },
  followBtn: { paddingHorizontal: 15, paddingVertical: 5, borderRadius: 20, borderWidth: 1, borderColor: '#745296' },
  followBtnText: { fontSize: 12, color: '#745296' },
  shortBio: { fontSize: 13, color: '#666', lineHeight: 18 },
  tabsContainer: { flexDirection: 'row', height: 47, marginBottom: 15 },
  tabItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabText: { fontSize: 14, fontWeight: '600', color: '#999' },
  activeTabText: { color: '#745296' },
  inactiveTabText: { color: '#999' },
  activeIndicator: { position: 'absolute', bottom: 0, width: 40, height: 3, backgroundColor: '#745296', borderRadius: 2 },
  aboutContentCard: { padding: 20, backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: '#eee' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#745296', marginBottom: 10 },
  longDescription: { fontSize: 14, color: '#333', lineHeight: 20, marginBottom: 15 },
  deptInfo: { fontSize: 13, fontWeight: '600', color: '#666', marginBottom: 15 },
  socialIconsRow: { flexDirection: 'row', gap: 15 },
  socialIcon: { padding: 5 },
  eventsContentCard: { gap: 15 },
  eventCard: { backgroundColor: '#fff', borderRadius: 16, padding: 15, borderWidth: 1, borderColor: '#eee' },
  cardHeader: { marginBottom: 10 },
  cardInfoCol: { flex: 1 },
  cardEventTitle: { fontSize: 16, fontWeight: '700', color: '#333' },
  cardCategory: { fontSize: 12, color: '#999' },
  moreInfoBtn: { backgroundColor: '#745296', borderRadius: 8, paddingVertical: 10, alignItems: 'center' },
  moreInfoText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  updatesContentCard: { gap: 15 },
  updateCard: { backgroundColor: '#fff', borderRadius: 16, padding: 15, borderWidth: 1, borderColor: '#eee' },
  updateAuthorName: { fontSize: 15, fontWeight: '700', color: '#333', marginBottom: 5 },
  updateBodyText: { fontSize: 14, color: '#666', lineHeight: 18 },

  // Internal View Styles
  profileTopSection: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 24, padding: 20, marginBottom: 24, ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10 }, android: { elevation: 4 } }) },
  photoContainer: { marginRight: 20 },
  photoWrapper: { position: 'relative' },
  profilePhoto: { width: 90, height: 90, borderRadius: 45, backgroundColor: '#f0f0f0', borderWidth: 3, borderColor: '#74529620' },
  cameraBtn: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#745296', width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' },
  nameContainer: { flex: 1 },
  roleLabelText: { fontSize: 12, fontWeight: '800', color: '#745296', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
  nameEditRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  nameInput: { fontSize: 20, fontWeight: '700', color: '#333', flex: 1, padding: 0 },
  editBtnSmall: { padding: 4 },
  formContainer: { backgroundColor: '#fff', borderRadius: 24, padding: 20, ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10 }, android: { elevation: 4 } }) },
  inputGroup: { marginBottom: 20 },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  inputLabel: { fontSize: 14, fontWeight: '700', color: '#666' },
  textInput: { backgroundColor: '#f8f9fb', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, color: '#333', borderWidth: 1, borderColor: '#eee' },
  textArea: { height: 100, textAlignVertical: 'top' },
  saveBtn: { backgroundColor: '#745296', height: 54, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginTop: 10, ...Platform.select({ ios: { shadowColor: '#745296', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 12 }, android: { elevation: 8 } }) },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    width: '85%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: 8,
  },
  cancelModalBtn: {
    height: 48,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  cancelModalText: {
    color: '#64748b',
    fontSize: 15,
    fontWeight: '600',
  },
});
