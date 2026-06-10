import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { getToken } from '../services/api';
import { useAppState } from '../store/app-state';
import { getUserRole } from '../store/global-state';

export default function AuthSplash() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const { refreshUserData } = useAppState();

  useEffect(() => {
    const checkPersistedAuth = async () => {
      try {
        const token = await getToken();
        if (token) {
          await refreshUserData();
          const role = getUserRole();
          if (role === 'ORGANIZER') {
            router.replace('/organizer-dashboard');
            return;
          } else if (role === 'ADMIN') {
            router.replace('/admin-dashboard');
            return;
          } else if (role === 'STUDENT' || role === 'EXTERNAL_ORGANIZER') {
            router.replace('/home');
            return;
          }
        }
      } catch (err) {
        console.log('Auto-login session checking failed:', err);
      } finally {
        setCheckingAuth(false);
      }
    };
    checkPersistedAuth();
  }, []);

  if (checkingAuth) {
    return (
      <View style={{ flex: 1, backgroundColor: '#f0ebf5', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#745296" />
      </View>
    );
  }
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      <View style={styles.container}>
        {/* Logo Area */}
        <View style={styles.logoSection}>
          <Text style={styles.tagline}>Stay in the</Text>
          <View style={styles.logoCard}>
            <Image
              source={require('../assets/images/loop_logo_2.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
        </View>

        {/* Login Options Area */}
        <View style={styles.loginSection}>
          <Text style={styles.loginHint}>Select your login type</Text>

          {/* Internal User Button */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push({ pathname: '/signin', params: { type: 'internal' } })}
            style={styles.primaryButton}
          >
            <Text style={styles.buttonSubLabel}>Sign in as</Text>
            <Text style={styles.buttonLabel}>IAU Internal User</Text>
          </TouchableOpacity>

          {/* External User Button */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push({ pathname: '/signin', params: { type: 'external' } })}
            style={styles.secondaryButton}
          >
            <Text style={styles.buttonSubLabelPurple}>Sign in as</Text>
            <Text style={styles.buttonLabelPurple}>IAU External User</Text>
          </TouchableOpacity>
        </View>

        {/* Footer Area */}
        <View style={styles.footer}>
          <TouchableOpacity>
            <Text style={styles.helpText}>Need help?</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f0ebf5',
  },
  container: {
    flex: 1,
    paddingHorizontal: 32,
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logoSection: {
    width: '100%',
    alignItems: 'center',
    marginTop: 60,
  },
  tagline: {
    color: '#745296',
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 24,
  },
  logoCard: {
    width: '100%',
    height: 192,
    backgroundColor: '#ffffff',
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.05,
        shadowRadius: 20,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  loginSection: {
    width: '100%',
    alignItems: 'center',
  },
  loginHint: {
    color: '#6b7280',
    fontSize: 14,
    marginBottom: 24,
    fontStyle: 'italic',
  },
  primaryButton: {
    width: '100%',
    backgroundColor: '#745296',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    // Cross-platform shadow
    ...Platform.select({
      ios: {
        shadowColor: '#745296',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  buttonSubLabel: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  buttonLabel: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
  },
  secondaryButton: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#745296',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  buttonSubLabelPurple: {
    color: 'rgba(116,82,150,0.65)',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  buttonLabelPurple: {
    color: '#745296',
    fontSize: 18,
    fontWeight: '700',
  },
  footer: {
    width: '100%',
    alignItems: 'center',
    paddingBottom: 8,
  },
  helpText: {
    color: '#745296',
    fontSize: 16,
    fontWeight: '600',
  },
});
