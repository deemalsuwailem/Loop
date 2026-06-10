import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Dimensions,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

import BottomTabNav from '../components/BottomTabNav';
import { useAppState } from '../store/app-state';

const { width } = Dimensions.get('window');

export default function RegistrationSuccess() {
  const { events, selectedEventId } = useAppState();
  const event = events.find(e => e.id === selectedEventId) || events[0];

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <LinearGradient colors={['#f0ebf5', '#e3ecf9']} style={styles.gradient}>
        <SafeAreaView style={styles.safeArea} edges={['top']}>

          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => router.push('/home')}
              style={styles.backBtn}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Image
                source={require('../assets/images/registration-confirmed/x.png')}
                style={{ width: 24, height: 24 }}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>

          <View style={styles.content}>
            <View style={styles.successIconWrapper}>
              <Image
                source={require('../assets/images/registration-confirmed/tick.png')}
                style={{ width: 70, height: 70 }}
                resizeMode="contain"
              />
            </View>

            <Text style={styles.successTitle}>Registration Confirmed!</Text>

            {event ? (
              <View style={styles.ticketCard}>
                <Text style={styles.ticketEventTitle}>{event.title}</Text>

                <View style={styles.qrContainer}>
                  <Image
                    source={require('../assets/images/registration-confirmed/qr-code.png')}
                    style={{ width: 200, height: 200 }}
                    resizeMode="contain"
                  />
                </View>

                <Text style={styles.ticketInfo}>
                  {event.building || event.location}{"\n"}{event.date}, {event.time}
                </Text>
              </View>
            ) : (
              <View style={styles.ticketCard}>
                <Text style={styles.ticketEventTitle}>Hackathon</Text>
                <View style={styles.qrContainer}>
                  <Image
                    source={require('../assets/images/registration-confirmed/qr-code.png')}
                    style={{ width: 200, height: 200 }}
                    resizeMode="contain"
                  />
                </View>
                <Text style={styles.ticketInfo}>
                  Building A11, CCSIT{"\n"}Jan 30, 09:00 AM
                </Text>
              </View>
            )}

            <View style={styles.actionsContainer}>
              <TouchableOpacity 
                style={styles.calendarBtn}
                onPress={() => router.push('/add-to-calendar')}
              >
                <Text style={styles.calendarBtnText}>Add to Calendar</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.directionsBtn}
                onPress={() => {
                  if (event) {
                    router.push({
                      pathname: '/map',
                      params: { building: event.building || event.location }
                    });
                  } else {
                    router.push('/map');
                  }
                }}
              >
                <Text style={styles.directionsBtnText}>Get Directions</Text>
              </TouchableOpacity>
            </View>
          </View>

        </SafeAreaView>
      </LinearGradient>

      <BottomTabNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0ebf5',
  },
  gradient: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 10,
    alignItems: 'flex-start',
  },
  backBtn: {
    padding: 4,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 30,
    paddingTop: 30,
  },
  successIconWrapper: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  successIconBg: {
    position: 'absolute',
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 3.5,
    borderColor: '#745296',
    opacity: 0.1,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#745296',
    marginBottom: 30,
    textAlign: 'center',
  },
  ticketCard: {
    width: 296,
    height: 324,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 48,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  ticketEventTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000',
    textAlign: 'center',
  },
  qrContainer: {
    width: 200,
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrCodePlaceholder: {
    width: 175,
    height: 175,
    backgroundColor: '#000',
    borderRadius: 8,
  },
  qrInner: {
    flex: 1,
    borderWidth: 10,
    borderColor: '#fff',
    borderRadius: 4,
  },
  ticketInfo: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    textAlign: 'center',
    lineHeight: 18,
  },
  actionsContainer: {
    width: '100%',
    gap: 12,
  },
  calendarBtn: {
    width: '100%',
    height: 50,
    backgroundColor: '#745296',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#745296',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  calendarBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
  },
  directionsBtn: {
    width: '100%',
    height: 50,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#745296',
    alignItems: 'center',
    justifyContent: 'center',
  },
  directionsBtnText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '500',
  },
});
