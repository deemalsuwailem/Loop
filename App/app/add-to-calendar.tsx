import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Image,
  Alert,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import * as Calendar from 'expo-calendar';

import { useAppState } from '../store/app-state';

// Helper to parse dates and times robustly
function parseDateTime(dateStr: string, timeStr: string): Date {
  try {
    const sanitizedTime = timeStr.replace(/[\u202f\u00a0\s]+/g, ' ').trim();
    const [month, day, year] = dateStr.split('/').map(Number);
    const match = sanitizedTime.match(/^(\d+):(\d+)\s*(AM|PM)$/i);

    if (!match) {
      // Fallback
      return new Date(year, month - 1, day, 12, 0, 0);
    }

    let [_, hoursStr, minutesStr, ampm] = match;
    let hours = Number(hoursStr);
    let minutes = Number(minutesStr);

    if (ampm.toUpperCase() === 'PM' && hours < 12) {
      hours += 12;
    } else if (ampm.toUpperCase() === 'AM' && hours === 12) {
      hours = 0;
    }

    return new Date(year, month - 1, day, hours, minutes, 0);
  } catch (err) {
    console.error('Failed to parse date/time:', err);
    return new Date();
  }
}

export default function AddToCalendar() {
  const [notifyEnabled, setNotifyEnabled] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const { events, selectedEventId } = useAppState();
  const event = events.find(e => e.id === selectedEventId) || events[0];

  const handleConfirmAndSave = async () => {
    if (!event) return;
    try {
      setIsSaving(true);

      // 1. Request OS Calendar Permission
      const { status: calendarStatus } = await Calendar.requestCalendarPermissionsAsync();

      if (calendarStatus !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Loop needs permission to access your device calendar to add events. Please enable it in your system settings.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'OK', onPress: () => Linking.openSettings() }
          ]
        );
        setIsSaving(false);
        return;
      }

      // 2. Resolve Writable Calendar ID
      let calendarId = '';
      if (Platform.OS === 'ios') {
        const defaultCalendar = await Calendar.getDefaultCalendarAsync();
        calendarId = defaultCalendar.id;
      } else {
        const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
        const writableCal = calendars.find(cal => cal.allowsModifications);
        if (writableCal) {
          calendarId = writableCal.id;
        } else {
          // If no writable calendar exists, create a new local calendar on Android
          calendarId = await Calendar.createCalendarAsync({
            title: 'Loop Event Management Events',
            color: '#745296',
            entityType: Calendar.EntityTypes.EVENT,
            sourceId: calendars[0]?.source?.id || '1',
            source: calendars[0]?.source || {
              name: 'Loop Event Management Account',
              type: 'LOCAL',
            },
            name: 'loopeventmanagementevent',
            ownerAccount: 'loopeventmanagement',
            accessLevel: Calendar.CalendarAccessLevel.OWNER,
          });
        }
      }

      // 3. Parse and Calculate Event Start and End Dates
      const startDate = parseDateTime(event.date, event.time);
      let endDate = new Date(startDate.getTime() + 60 * 60 * 1000); // Default to 1 hr duration

      if (event.endTime) {
        endDate = parseDateTime(event.date, event.endTime);
        // If event ends past midnight
        if (endDate.getTime() < startDate.getTime()) {
          endDate.setDate(endDate.getDate() + 1);
        }
      }

      // 4. Create the Calendar Event
      await Calendar.createEventAsync(calendarId, {
        title: event.title,
        startDate: startDate,
        endDate: endDate,
        location: event.location,
        notes: `${event.description}\n\nOrganized by: ${event.organizer}`,
        timeZone: 'GMT', // standard timezone fallback
      });

      // 5. Success UI Dialog Confirmation
      Alert.alert(
        'Added Successfully!',
        `"${event.title}" has been successfully added to your device calendar.`,
        [
          {
            text: 'Great!',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (err: any) {
      console.error(err);
      Alert.alert('Error', 'Could not add event to device calendar: ' + (err.message || 'Unknown error'));
    } finally {
      setIsSaving(false);
    }
  };

  if (!event) return null;

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <LinearGradient colors={['#f0ebf5', '#e3ecf9']} style={styles.gradient}>
        <SafeAreaView style={styles.safeArea} edges={['top']}>
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.backBtn}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Image
                source={require('../assets/images/arrow-back.png')}
                style={{ width: 24, height: 24, tintColor: '#745296' }}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>

          <View style={styles.content}>
            <View style={styles.calendarIconWrapper}>
              <Text style={styles.calendarEmoji}>📅</Text>
            </View>
            <Text style={styles.pageTitle}>Add to Calendar</Text>
            <Text style={styles.pageSubtitle}>Save this event to your calendar</Text>

            <View style={styles.eventCard}>
              <Text style={styles.eventTitle}>{event.title}</Text>
              <View style={styles.eventRow}>
                <Text style={styles.eventLabel}>Date</Text>
                <Text style={styles.eventValue}>{event.date}</Text>
              </View>
              <View style={styles.eventRow}>
                <Text style={styles.eventLabel}>Time</Text>
                <Text style={styles.eventValue}>{event.time}</Text>
              </View>
              {event.endTime ? (
                <View style={styles.eventRow}>
                  <Text style={styles.eventLabel}>End Time</Text>
                  <Text style={styles.eventValue}>{event.endTime}</Text>
                </View>
              ) : null}
              <View style={styles.eventRow}>
                <Text style={styles.eventLabel}>Location</Text>
                <Text style={styles.eventValue}>{event.location}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() => setNotifyEnabled(!notifyEnabled)}
            >
              <View style={[styles.checkbox, notifyEnabled && styles.checkboxChecked]}>
                {notifyEnabled && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.checkboxLabel}>Turn on notifications for this event</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.confirmBtn, isSaving && { opacity: 0.7 }]}
              onPress={handleConfirmAndSave}
              disabled={isSaving}
            >
              {isSaving ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.confirmBtnText}>Confirm & Save</Text>
              )}
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>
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
    paddingBottom: 10,
  },
  backBtn: {
    padding: 4,
  },
  content: {
    flex: 1,
    paddingHorizontal: 30,
    paddingTop: 20,
    alignItems: 'center',
  },
  calendarIconWrapper: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  calendarEmoji: {
    fontSize: 36,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#333',
    marginBottom: 6,
  },
  pageSubtitle: {
    fontSize: 14,
    color: '#888',
    fontWeight: '500',
    marginBottom: 28,
  },
  eventCard: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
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
  eventTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#333',
    marginBottom: 16,
  },
  eventRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  eventLabel: {
    fontSize: 13,
    color: '#999',
    fontWeight: '500',
  },
  eventValue: {
    fontSize: 13,
    color: '#333',
    fontWeight: '600',
    maxWidth: '70%',
    textAlign: 'right',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: 32,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#745296',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  checkboxChecked: {
    backgroundColor: '#745296',
  },
  checkmark: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  checkboxLabel: {
    fontSize: 14,
    color: '#555',
    fontWeight: '500',
    flex: 1,
  },
  confirmBtn: {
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
  confirmBtnText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
});
