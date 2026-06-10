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
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';

import { getOrganizerById } from '../store/data';
import { useAppState } from '../store/app-state';

export default function OrganizerUpdates() {
  const [newUpdate, setNewUpdate] = useState('');
  const { selectedOrganizerId, updates, selectedUpdateId, createNewUpdate, updateExistingUpdate } = useAppState();

  const organizer = getOrganizerById(selectedOrganizerId);
  const myUpdates = updates.filter(u => u.organizerId === selectedOrganizerId);
  const isEditing = !!selectedUpdateId;

  useEffect(() => {
    if (isEditing) {
      const updateToEdit = updates.find(u => u.id === selectedUpdateId);
      if (updateToEdit) {
        setNewUpdate(updateToEdit.content);
      }
    }
  }, [selectedUpdateId]);

  const handlePost = () => {
    if (!newUpdate.trim()) return;

    if (isEditing) {
      updateExistingUpdate(selectedUpdateId, newUpdate.trim());
      Alert.alert('Success', 'Update modified successfully');
    } else if (organizer) {
      createNewUpdate(selectedOrganizerId, organizer.name, newUpdate.trim());
      Alert.alert('Success', 'Update posted successfully');
    }
    
    setNewUpdate('');
    router.back();
  };

  if (!organizer) {
    return (
      <View style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <Text>Organizer not found</Text>
        </SafeAreaView>
      </View>
    );
  }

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
              <Image
                source={require('../assets/images/menu/x-2.png')}
                style={{ width: 24, height: 24 }}
                resizeMode="contain"
              />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{isEditing ? 'Edit Update' : 'Post Update'}</Text>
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
              <View style={styles.composeCard}>
                <Text style={styles.composeLabel}>{isEditing ? 'Modify Update' : 'New Update'}</Text>
                <TextInput
                  placeholder="Share an update with your followers..."
                  placeholderTextColor="#aaaaaa"
                  style={styles.textArea}
                  multiline
                  numberOfLines={4}
                  value={newUpdate}
                  onChangeText={setNewUpdate}
                  textAlignVertical="top"
                />
                <TouchableOpacity
                  style={[styles.postBtn, !newUpdate.trim() && styles.postBtnDisabled]}
                  onPress={handlePost}
                  disabled={!newUpdate.trim()}
                >
                  <Text style={styles.postBtnText}>{isEditing ? 'Save Changes' : 'Post Update'}</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.pastTitle}>Previous Updates</Text>

              {myUpdates.length === 0 && (
                <Text style={styles.emptyText}>No previous updates</Text>
              )}

              {myUpdates.map((update) => (
                <View key={update.id} style={styles.updateCard}>
                  <View style={styles.updateHeader}>
                    <View style={styles.updateAvatarGroup}>
                      <View style={styles.updateAvatar} />
                      <Text style={styles.updateAuthor}>{update.organizerName}</Text>
                    </View>
                    <Text style={styles.updateDate}>{update.date}</Text>
                  </View>
                  <Text style={styles.updateContent}>{update.content}</Text>
                </View>
              ))}

              <View style={{ height: 40 }} />
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}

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
  composeCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 18,
    marginBottom: 24,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  composeLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
  },
  textArea: {
    backgroundColor: '#f9f6fc',
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
    color: '#333',
    height: 110,
    borderWidth: 1,
    borderColor: '#ede8f5',
    marginBottom: 14,
  },
  postBtn: {
    backgroundColor: '#745296',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#745296',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  postBtnDisabled: {
    backgroundColor: '#c4aedd',
  },
  postBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  pastTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
  },
  updateCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  updateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  updateAvatarGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  updateAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E5E5EA',
  },
  updateAuthor: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
  },
  updateDate: {
    fontSize: 12,
    color: '#999',
    fontWeight: '500',
  },
  updateContent: {
    fontSize: 13,
    color: '#555',
    lineHeight: 20,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
});
