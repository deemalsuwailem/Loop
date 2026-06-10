import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { setUserEmail, setDisplayName, setUserRole } from '../store/global-state';
import { authApi, saveToken } from '../services/api';
import { useAppState } from '../store/app-state';

export default function SignUp() {
  const { type } = useLocalSearchParams<{ type?: string }>();
  const [firstName, setFirstName]     = useState('');
  const [lastName, setLastName]       = useState('');
  const [email, setEmail]             = useState('');
  const [password, setPassword]       = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const [isExternal, setIsExternal]   = useState(type === 'external');
  const [organization, setOrganization] = useState('');
  const [loading, setLoading]         = useState(false);

  const { refreshUserData, refreshEvents, refreshUpdates } = useAppState();

  const handleSignUp = async () => {
    if (!firstName || !email || !password) {
      Alert.alert('Missing Fields', 'Please fill in all required fields.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Password Mismatch', 'Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Weak Password', 'Password must be at least 6 characters.');
      return;
    }
    try {
      setLoading(true);
      const res = await authApi.register(
        firstName.trim(),
        lastName.trim(),
        email.trim().toLowerCase(),
        password,
        isExternal ? organization : undefined
      );
      const { token, user } = res.data;
      await saveToken(token);
      setUserRole(user.role);
      setUserEmail(user.email);
      setDisplayName(user.displayName || user.fullName);

      // Hydrate the app state context with the newly registered user's token
      await refreshUserData();
      await refreshEvents();
      await refreshUpdates();

      if (user.role === 'ORGANIZER') {
        router.push('/organizer-dashboard');
      } else if (user.role === 'ADMIN') {
        router.push('/admin-dashboard');
      } else {
        router.push('/home');
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Registration failed. Please try again.';
      Alert.alert('Sign Up Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.navBar}>
            <TouchableOpacity
              onPress={() => router.push('/signin')}
              style={styles.backRow}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Image
                source={require('../assets/images/arrow-back.png')}
                style={{ width: 24, height: 24, tintColor: '#745296' }}
                resizeMode="contain"
              />
              <Text style={styles.backText}>Back to Login</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.content}>
            <View style={styles.logoCardWrapper}>
              <View style={styles.logoCard}>
                <Image
                  source={require('../assets/images/loop_logo_2.png')}
                  style={styles.logoImage}
                  resizeMode="contain"
                />
              </View>
              <Text style={styles.pageTitle}>Create Account</Text>
            </View>

            {/* Toggle */}
            <View style={styles.toggleContainer}>
              <TouchableOpacity
                onPress={() => setIsExternal(false)}
                style={styles.toggleTab}
                hitSlop={{ top: 8, bottom: 8, left: 12, right: 12 }}
              >
                <Text style={[styles.toggleTabText, !isExternal && styles.toggleTabTextActive]}>
                  IAU Internal
                </Text>
                {!isExternal && <View style={styles.toggleUnderline} />}
              </TouchableOpacity>

              <View style={styles.toggleDivider} />

              <TouchableOpacity
                onPress={() => setIsExternal(true)}
                style={styles.toggleTab}
                hitSlop={{ top: 8, bottom: 8, left: 12, right: 12 }}
              >
                <Text style={[styles.toggleTabText, isExternal && styles.toggleTabTextActive]}>
                  IAU External
                </Text>
                {isExternal && <View style={styles.toggleUnderline} />}
              </TouchableOpacity>
            </View>

            {/* Form */}
            <View style={styles.form}>
              {/* Name Fields — stacked for Internal, side-by-side for External */}
              {isExternal ? (
                <View style={styles.nameRow}>
                  <View style={styles.nameField}>
                    <Text style={styles.label}>First Name</Text>
                    <TextInput
                      placeholder="First"
                      placeholderTextColor="#aaaaaa"
                      style={styles.input}
                      value={firstName}
                      onChangeText={setFirstName}
                    />
                  </View>
                  <View style={styles.nameField}>
                    <Text style={styles.label}>Last Name</Text>
                    <TextInput
                      placeholder="Last"
                      placeholderTextColor="#aaaaaa"
                      style={styles.input}
                      value={lastName}
                      onChangeText={setLastName}
                    />
                  </View>
                </View>
              ) : (
                <View>
                  <View style={styles.fieldGroup}>
                    <Text style={styles.label}>First Name</Text>
                    <TextInput
                      placeholder="Enter your first name"
                      placeholderTextColor="#aaaaaa"
                      style={styles.input}
                      value={firstName}
                      onChangeText={setFirstName}
                    />
                  </View>
                  <View style={styles.fieldGroup}>
                    <Text style={styles.label}>Last Name</Text>
                    <TextInput
                      placeholder="Enter your last name"
                      placeholderTextColor="#aaaaaa"
                      style={styles.input}
                      value={lastName}
                      onChangeText={setLastName}
                    />
                  </View>
                </View>
              )}

              {/* Organization (External only) */}
              {isExternal && (
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Organization</Text>
                  <TextInput
                    placeholder="Enter your organization"
                    placeholderTextColor="#aaaaaa"
                    style={styles.input}
                    value={organization}
                    onChangeText={setOrganization}
                  />
                </View>
              )}

              {/* Email */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Email Address</Text>
                <TextInput
                  placeholder="Enter your email"
                  placeholderTextColor="#aaaaaa"
                  style={styles.input}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={email}
                  onChangeText={setEmail}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Password</Text>
                <View style={styles.passwordRow}>
                  <TextInput
                    placeholder="Create password"
                    placeholderTextColor="#aaaaaa"
                    style={[styles.input, styles.passwordInput]}
                    secureTextEntry={!passwordVisible}
                    value={password}
                    onChangeText={setPassword}
                  />
                  <TouchableOpacity
                    onPress={() => setPasswordVisible(!passwordVisible)}
                    style={styles.eyeBtn}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Ionicons name={passwordVisible ? 'eye-off' : 'eye'} size={22} color="#aaaaaa" />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Confirm Password</Text>
                <View style={styles.passwordRow}>
                  <TextInput
                    placeholder="Repeat password"
                    placeholderTextColor="#aaaaaa"
                    style={[styles.input, styles.passwordInput]}
                    secureTextEntry={!confirmPasswordVisible}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                  />
                  <TouchableOpacity
                    onPress={() => setConfirmPasswordVisible(!confirmPasswordVisible)}
                    style={styles.eyeBtn}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Ionicons name={confirmPasswordVisible ? 'eye-off' : 'eye'} size={22} color="#aaaaaa" />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Submit Button */}
              <TouchableOpacity
                onPress={handleSignUp}
                activeOpacity={0.9}
                style={styles.primaryButton}
                disabled={loading}
              >
                {loading
                  ? <ActivityIndicator color="#ffffff" />
                  : <Text style={styles.primaryButtonText}>
                      {isExternal ? 'Submit for Approval' : 'Sign Up'}
                    </Text>
                }
              </TouchableOpacity>
            </View>

            {/* Login Link */}
            <View style={styles.linkRow}>
              <Text style={styles.linkPre}>Already have an account? </Text>
              <TouchableOpacity onPress={() => router.push('/signin')}>
                <Text style={styles.linkAction}>Log In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const INPUT_HEIGHT = 56;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f0ebf5',
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  navBar: {
    paddingHorizontal: 32,
    paddingTop: 16,
    paddingBottom: 8,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backText: {
    color: '#745296',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 32,
    paddingTop: 24,
    paddingBottom: 16,
  },
  logoCardWrapper: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 28,
  },
  logoCard: {
    width: 277,
    height: 119,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  pageTitle: {
    color: '#333333',
    fontSize: 24,
    fontWeight: '700',
    marginTop: 20,
    textAlign: 'center',
  },
  toggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  toggleTab: {
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingBottom: 4,
  },
  toggleTabText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#b0a0c0',
  },
  toggleTabTextActive: {
    color: '#745296',
    fontWeight: '700',
  },
  toggleUnderline: {
    height: 2.5,
    backgroundColor: '#745296',
    borderRadius: 2,
    width: '100%',
    marginTop: 4,
  },
  toggleDivider: {
    width: 1.5,
    height: 18,
    backgroundColor: '#d0c8dc',
    marginHorizontal: 20,
  },
  form: {
    width: '100%',
  },
  nameRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  nameField: {
    flex: 1,
  },
  fieldGroup: {
    marginBottom: 20,
  },
  label: {
    color: '#333333',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
    marginLeft: 4,
  },
  input: {
    width: '100%',
    height: INPUT_HEIGHT,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    paddingHorizontal: 20,
    fontSize: 15,
    color: '#333333',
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
  passwordRow: {
    position: 'relative',
  },
  passwordInput: {
    paddingRight: 52,
  },
  eyeBtn: {
    position: 'absolute',
    right: 16,
    top: 0,
    height: INPUT_HEIGHT,
    justifyContent: 'center',
  },
  primaryButton: {
    width: '100%',
    backgroundColor: '#745296',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    ...Platform.select({
      ios: {
        shadowColor: '#745296',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
  },
  linkRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 32,
    paddingBottom: 32,
  },
  linkPre: {
    color: '#6b7280',
    fontSize: 15,
  },
  linkAction: {
    color: '#745296',
    fontSize: 15,
    fontWeight: '700',
  },
});
