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
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Edit2, Mail, X, Link, Info, AlignLeft } from 'lucide-react-native';

import { getUserRole, getProfileData, setProfileData, getUserEmail, getDisplayName } from '../store/global-state';
import BottomTabNav from '../components/BottomTabNav';
import { usersApi } from '../services/api';
import { useAppState } from '../store/app-state';

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150'
];

const PREDEFINED_INTERESTS = [
  'Fitness', 'Gym', 'Running', 'Yoga', 'Swimming',
  'Football', 'Basketball', 'Tennis', 'Cycling', 'Pilates', 'Cardio'
];

const { width } = Dimensions.get('window');

export default function Profile() {
  const role = getUserRole();
  const profile = getProfileData();
  const email = getUserEmail();
  const displayName = getDisplayName() || 'User';
  
  const isOrganizer = role === 'ORGANIZER' || role === 'EXTERNAL_ORGANIZER' || role === 'ADMIN';
  const isAdmin = role === 'ADMIN';
  const roleLabel = role === 'ADMIN' ? 'Admin' : role === 'ORGANIZER' ? 'Internal Organizer' : role === 'EXTERNAL_ORGANIZER' ? 'External Organizer' : 'Student';

  // Form State (for Organizer)
  const [organizerFirstName, setOrganizerFirstName] = useState(profile.firstName || '');
  const [organizerLastName, setOrganizerLastName] = useState(profile.lastName || '');
  const [organizerProfileImage, setOrganizerProfileImage] = useState(profile.profileImage || PRESET_AVATARS[1]);
  const [name, setName] = useState(profile.displayName);
  const [bio, setBio] = useState(profile.bio);
  const [description, setDescription] = useState(profile.description);
  const [emailState, setEmailState] = useState(profile.email);
  const [xAccount, setXAccount] = useState(profile.xAccount);
  const [linkedIn, setLinkedIn] = useState(profile.linkedIn);

  // Admin & Student Specific States
  const [firstName, setFirstName] = useState(profile.firstName || '');
  const [lastName, setLastName] = useState(profile.lastName || '');

  // Student specific hooks
  const [studentFirstName, setStudentFirstName] = useState(profile.firstName || '');
  const [studentLastName, setStudentLastName] = useState(profile.lastName || '');
  const [studentProfileImage, setStudentProfileImage] = useState(profile.profileImage || PRESET_AVATARS[0]);
  const [studentInterests, setStudentInterests] = useState<string[]>(profile.interests || []);
  const [avatarModalVisible, setAvatarModalVisible] = useState(false);

  // Change Password Specific States
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [newInterest, setNewInterest] = useState('');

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

  const { refreshUserData } = useAppState();

  useEffect(() => {
    const fetchLatestData = async () => {
      try {
        await refreshUserData();
        const updatedProfile = getProfileData();
        setName(updatedProfile.displayName);
        setFirstName(updatedProfile.firstName || '');
        setLastName(updatedProfile.lastName || '');
        setBio(updatedProfile.bio || '');
        setDescription(updatedProfile.description || '');
        setEmailState(updatedProfile.email || '');
        setXAccount(updatedProfile.xAccount || '');
        setLinkedIn(updatedProfile.linkedIn || '');

        // Student Data
        setStudentFirstName(updatedProfile.firstName || '');
        setStudentLastName(updatedProfile.lastName || '');
        setStudentProfileImage(updatedProfile.profileImage || PRESET_AVATARS[0]);
        setStudentInterests(updatedProfile.interests || []);

        // Organizer Data
        setOrganizerFirstName(updatedProfile.firstName || '');
        setOrganizerLastName(updatedProfile.lastName || '');
        setOrganizerProfileImage(updatedProfile.profileImage || PRESET_AVATARS[1]);
      } catch {}
    };
    fetchLatestData();
  }, []);

  const handleSave = async () => {
    try {
      if (isAdmin) {
        if (!firstName.trim() || !lastName.trim()) {
          Alert.alert('Error', 'First name and Last name are required.');
          return;
        }

        const fullName = `${firstName.trim()} ${lastName.trim()}`;
        await usersApi.updateMe({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          displayName: fullName,
        });

        setProfileData({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          displayName: fullName,
        });
      } else if (role === 'STUDENT') {
        if (!studentFirstName.trim() || !studentLastName.trim()) {
          Alert.alert('Error', 'First name and Last name are required.');
          return;
        }

        const fullName = `${studentFirstName.trim()} ${studentLastName.trim()}`;
        await usersApi.updateMe({
          firstName: studentFirstName.trim(),
          lastName: studentLastName.trim(),
          displayName: fullName,
          profileImage: studentProfileImage,
          interests: studentInterests,
        });

        setProfileData({
          firstName: studentFirstName.trim(),
          lastName: studentLastName.trim(),
          displayName: fullName,
          profileImage: studentProfileImage,
          interests: studentInterests,
        });
      } else {
        // Organizer save logic
        if (!organizerFirstName.trim() || !organizerLastName.trim()) {
          Alert.alert('Error', 'First name and Last name are required.');
          return;
        }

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
      }

      Alert.alert('Success', 'Profile updated successfully!', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Could not save profile changes.';
      Alert.alert('Error', msg);
    }
  };

  const renderAdminProfile = () => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      {/* Top Section: Simple Label + Name Header without Image */}
      <View style={[styles.profileTopSection, { flexDirection: 'column', alignItems: 'flex-start', paddingHorizontal: 28, paddingVertical: 10 }]}>
        <Text style={styles.roleLabelText}>{roleLabel}</Text>
        <Text style={{ fontSize: 24, fontWeight: '800', color: '#333', marginTop: 4 }}>
          {firstName} {lastName}
        </Text>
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
            value={firstName}
            onChangeText={setFirstName}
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
            value={lastName}
            onChangeText={setLastName}
            placeholder="Last Name"
          />
        </View>

        {/* Email Field (Static / Read-only) */}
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

      <View style={{ height: 120 }} />
    </ScrollView>
  );

  const renderStudentProfile = () => {
    const handleToggleInterest = (interest: string) => {
      if (studentInterests.includes(interest)) {
        setStudentInterests(studentInterests.filter(i => i !== interest));
      } else {
        if (studentInterests.length >= 5) {
          Alert.alert('Limit Reached', 'You can select a maximum of 5 interests.');
          return;
        }
        setStudentInterests([...studentInterests, interest]);
      }
    };

    return (
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Top Section: Photo (Left) | Name (Right) */}
        <View style={styles.profileTopSection}>
          <View style={styles.photoContainer}>
            <View style={styles.photoWrapper}>
              <Image
                source={{ uri: studentProfileImage }}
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
            <Text style={styles.roleLabelText}>{roleLabel}</Text>
            <Text style={{ fontSize: 22, fontWeight: '700', color: '#333', marginTop: 4 }}>
              {studentFirstName} {studentLastName}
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
              value={studentFirstName}
              onChangeText={setStudentFirstName}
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
              value={studentLastName}
              onChangeText={setStudentLastName}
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
              value={emailState || email}
              editable={false}
              selectTextOnFocus={false}
            />
          </View>

          {/* My Interests Area */}
          <View style={[styles.inputGroup, { marginTop: 10 }]}>
            <View style={[styles.labelRow, { justifyContent: 'space-between', width: '100%' }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Info size={16} color="#745296" />
                <Text style={styles.inputLabel}>My Interests ({studentInterests.length}/5)</Text>
              </View>
            </View>

            {/* Added Interests Chips Grid */}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 10, gap: 8 }}>
              {studentInterests.map((interest, index) => (
                <TouchableOpacity
                  key={index}
                  activeOpacity={0.8}
                  onPress={() => {
                    setStudentInterests(studentInterests.filter(i => i !== interest));
                  }}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingHorizontal: 14,
                    paddingVertical: 8,
                    borderRadius: 20,
                    backgroundColor: '#745296',
                    borderWidth: 1,
                    borderColor: '#745296',
                  }}
                >
                  <Text style={{ color: '#fff', fontSize: 13, fontWeight: '600', marginRight: 6 }}>
                    {interest}
                  </Text>
                  <Text style={{ color: '#fff', fontSize: 12, fontWeight: '800' }}>✕</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Custom Interest Adder (Hide when interests count reaches 5) */}
            {studentInterests.length < 5 ? (
              <View style={{ flexDirection: 'row', marginTop: 14, gap: 8 }}>
                <TextInput
                  style={[styles.textInput, { flex: 1, height: 44, margin: 0 }]}
                  placeholder="Type an interest (e.g. Running)..."
                  value={newInterest}
                  onChangeText={setNewInterest}
                />
                <TouchableOpacity
                  onPress={() => {
                    if (!newInterest.trim()) return;
                    const item = newInterest.trim();
                    if (studentInterests.some(i => i.toLowerCase() === item.toLowerCase())) {
                      Alert.alert('Duplicate', 'This interest is already added.');
                      return;
                    }
                    if (studentInterests.length >= 5) {
                      Alert.alert('Limit Reached', 'You can select a maximum of 5 interests.');
                      return;
                    }
                    setStudentInterests([...studentInterests, item]);
                    setNewInterest('');
                  }}
                  style={{
                    backgroundColor: '#745296',
                    borderRadius: 8,
                    paddingHorizontal: 16,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ color: '#fff', fontWeight: '600' }}>+ Add</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <Text style={{ fontSize: 13, color: '#888', fontStyle: 'italic', marginTop: 12 }}>
                You have added the maximum of 5 interests. Remove one to add another.
              </Text>
            )}
          </View>

          {/* Account Actions Section */}
          <View style={{ marginTop: 24, marginBottom: 12 }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: '#745296', marginBottom: 10 }}>Account Security</Text>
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

          {/* Save Changes Button */}
          <TouchableOpacity style={[styles.saveBtn, { marginTop: 10 }]} onPress={handleSave}>
            <Text style={styles.saveBtnText}>Save Changes</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>
    );
  };

  const renderOrganizerProfile = () => (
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
          <Text style={styles.roleLabelText}>{roleLabel}</Text>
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
            value={emailState || email}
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
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <X size={24} color="#745296" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>
              {role === 'ADMIN' ? 'Admin Profile' : isOrganizer ? 'Organizer Profile' : 'Profile'}
            </Text>
            <View style={{ width: 24 }} />
          </View>

          {role === 'ADMIN' ? renderAdminProfile() : isOrganizer ? renderOrganizerProfile() : renderStudentProfile()}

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
              {PRESET_AVATARS.map((avatar, idx) => {
                const currentSelection = isOrganizer ? organizerProfileImage : studentProfileImage;
                return (
                  <TouchableOpacity
                    key={idx}
                    onPress={() => {
                      if (isOrganizer) {
                        setOrganizerProfileImage(avatar);
                      } else {
                        setStudentProfileImage(avatar);
                      }
                      setAvatarModalVisible(false);
                    }}
                  >
                    <Image
                      source={{ uri: avatar }}
                      style={{
                        width: 80,
                        height: 80,
                        borderRadius: 40,
                        borderWidth: currentSelection === avatar ? 3 : 0,
                        borderColor: '#745296',
                      }}
                    />
                  </TouchableOpacity>
                );
              })}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 16,
  },
  backBtn: { padding: 8 },
  headerTitle: { fontSize: 20, fontWeight: '800', color: '#333' },
  scrollContent: { paddingHorizontal: 24, paddingTop: 10 },
  
  // Student Styles
  avatarSection: { alignItems: 'center', marginVertical: 30 },
  avatarWrapper: { position: 'relative' },
  avatarCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10 },
      android: { elevation: 6 },
    }),
  },
  editIconBtn: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#745296',
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  userName: { fontSize: 24, fontWeight: '700', color: '#333', marginTop: 16 },
  userRole: { fontSize: 16, color: '#745296', fontWeight: '600', marginTop: 4 },
  detailsContainer: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10 },
      android: { elevation: 4 },
    }),
  },
  detailItem: { marginBottom: 16 },
  detailLabel: { fontSize: 13, color: '#999', marginBottom: 4 },
  detailValue: { fontSize: 16, color: '#333', fontWeight: '600' },
  itemDivider: { height: 1, backgroundColor: '#f0f0f0', marginTop: 16 },
  sectionContainer: { marginTop: 32 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#333', marginBottom: 16 },
  interestsRow: { flexDirection: 'row', alignItems: 'center' },
  interestChip: {
    backgroundColor: '#f0ebf5',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#74529620',
  },
  interestText: { color: '#745296', fontSize: 14, fontWeight: '600' },
  addInterestBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
    borderWidth: 1,
    borderColor: '#eee',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#eee',
  },
  actionBtnText: { marginLeft: 12, fontSize: 16, fontWeight: '600', color: '#333' },

  // Organizer Styles
  profileTopSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 20,
    marginBottom: 24,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10 },
      android: { elevation: 4 },
    }),
  },
  photoContainer: { marginRight: 20 },
  photoWrapper: { position: 'relative' },
  profilePhoto: { width: 90, height: 90, borderRadius: 45, backgroundColor: '#f0f0f0', borderWidth: 3, borderColor: '#74529620' },
  cameraBtn: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#745296',
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  nameContainer: { flex: 1 },
  roleLabelText: { fontSize: 12, fontWeight: '800', color: '#745296', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
  nameEditRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  nameInput: { fontSize: 20, fontWeight: '700', color: '#333', flex: 1, padding: 0 },
  editBtnSmall: { padding: 4 },
  formContainer: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 20,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10 },
      android: { elevation: 4 },
    }),
  },
  inputGroup: { marginBottom: 20 },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  inputLabel: { fontSize: 14, fontWeight: '700', color: '#666' },
  textInput: {
    backgroundColor: '#f8f9fb',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: '#333',
    borderWidth: 1,
    borderColor: '#eee',
  },
  textArea: { height: 100, textAlignVertical: 'top' },
  saveBtn: {
    backgroundColor: '#745296',
    height: 54,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    ...Platform.select({
      ios: { shadowColor: '#745296', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 12 },
      android: { elevation: 8 },
    }),
  },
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
