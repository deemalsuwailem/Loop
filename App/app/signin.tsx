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
import { setUserRole, setUserEmail, setDisplayName } from '../store/global-state';
import { authApi, saveToken } from '../services/api';
import { useAppState } from '../store/app-state';

export default function SignIn() {
  const { type } = useLocalSearchParams<{ type?: string }>();
  const [email, setEmail]           = useState('');
  const [password, setPassword]     = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [loading, setLoading]       = useState(false);

  const { refreshUserData, refreshEvents, refreshUpdates } = useAppState();

  const handleSignIn = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Missing Fields', 'Please enter your email and password.');
      return;
    }
    try {
      setLoading(true);
      const res = await authApi.login(email.trim().toLowerCase(), password);
      const { token, user } = res.data;
      await saveToken(token);
      setUserRole(user.role);
      setUserEmail(user.email);
      setDisplayName(user.displayName || user.fullName);

      // Refresh app data state using the newly stored auth token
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
      const msg = err?.response?.data?.message || 'Login failed. Please try again.';
      Alert.alert('Sign In Failed', msg);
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
              onPress={() => router.push('/')}
              style={styles.backRow}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Image
                source={require('../assets/images/arrow-back.png')}
                style={{ width: 24, height: 24, tintColor: '#745296' }}
                resizeMode="contain"
              />
              <Text style={styles.backText}>Back to Home</Text>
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
              <Text style={styles.pageTitle}>Sign In</Text>
            </View>

            <View style={styles.form}>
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
                    placeholder="Enter your password"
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
                    <Ionicons
                      name={passwordVisible ? 'eye-off' : 'eye'}
                      size={22}
                      color="#aaaaaa"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <TouchableOpacity
                onPress={() => router.push('/forgot-password')}
                style={styles.forgotBtn}
              >
                <Text style={styles.forgotText}>Forgot password?</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleSignIn}
                activeOpacity={0.9}
                style={styles.primaryButton}
                disabled={loading}
              >
                {loading
                  ? <ActivityIndicator color="#ffffff" />
                  : <Text style={styles.primaryButtonText}>Sign In</Text>
                }
              </TouchableOpacity>
            </View>

            <View style={styles.linkRow}>
              <Text style={styles.linkPre}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => router.push({ pathname: '/signup', params: { type } })}>
                <Text style={styles.linkAction}>Sign Up</Text>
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
    paddingTop: 56,
    paddingBottom: 16,
  },
  logoCardWrapper: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 40,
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
    marginTop: 28,
  },
  form: {
    width: '100%',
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
  forgotBtn: {
    marginBottom: 36,
    marginLeft: 4,
  },
  forgotText: {
    color: '#745296',
    fontSize: 15,
    fontWeight: '600',
  },
  primaryButton: {
    width: '100%',
    backgroundColor: '#745296',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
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
    marginTop: 40,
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
