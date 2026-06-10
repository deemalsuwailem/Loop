import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  TouchableOpacity,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';

import BottomTabNav from '../components/BottomTabNav';
import { router } from 'expo-router';
import { notificationsApi } from '../services/api';
import { AppNotification } from '../store/data';

const TYPE_COLORS: Record<string, string> = {
  reminder: '#745296',
  update: '#527196',
  registration: '#529671',
};

const FILTERS = ['All', 'Reminders', 'Pending'];

export default function Notifications() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  useEffect(() => {
    notificationsApi.getAll()
      .then((res) => {
        const mapped: AppNotification[] = res.data.data.map((n: any) => ({
          id:      n._id || n.id,
          type:    n.type,
          title:   n.title,
          message: n.message,
          time:    n.time || '',
          unread:  n.unread,
        }));
        setNotifications(mapped);
      })
      .catch(() => {}); // Not logged in: show empty
  }, []);

  const filteredNotifs = notifications.filter((notif) => {
    if (activeFilter === 'Reminders') return notif.type === 'reminder';
    if (activeFilter === 'Pending') return notif.unread;
    return true;
  });

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <LinearGradient colors={['#f0ebf5', '#e3ecf9']} style={styles.gradient}>
        <SafeAreaView style={styles.safeArea} edges={['top']}>
          <View style={styles.header}>
            <View style={styles.topBar}>
              <TouchableOpacity
                onPress={() => router.push('/menu')}
                style={styles.menuBtn}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Image
                  source={require('../assets/images/menu.png')}
                  style={styles.menuIcon}
                  resizeMode="contain"
                />
              </TouchableOpacity>
              <Text style={styles.headerTitleCenter}>Notifications</Text>
              <View style={{ width: 40 }} />
            </View>

            <View style={styles.filterContainer}>
              {FILTERS.map((filter) => (
                <TouchableOpacity
                  key={filter}
                  style={[
                    styles.filterChip,
                    activeFilter === filter && styles.filterChipActive,
                  ]}
                  onPress={() => setActiveFilter(filter)}
                >
                  <Text
                    style={[
                      styles.filterText,
                      activeFilter === filter && styles.filterTextActive,
                    ]}
                  >
                    {filter}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.divider} />

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {filteredNotifs.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No notifications found</Text>
              </View>
            ) : (
              filteredNotifs.map((notif) => (
                <View
                  key={notif.id}
                  style={[styles.card, notif.unread && styles.cardUnread]}
                >
                  <View style={[styles.typeDot, { backgroundColor: TYPE_COLORS[notif.type] ?? '#745296' }]} />
                  <View style={styles.cardBody}>
                    <View style={styles.cardTop}>
                      <Text style={styles.cardTitle}>{notif.title}</Text>
                      <Text style={styles.cardTime}>{notif.time}</Text>
                    </View>
                    <Text style={styles.cardMessage}>{notif.message}</Text>
                  </View>
                </View>
              ))
            )}
            <View style={{ height: 100 }} />
          </ScrollView>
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
    paddingTop: 12,
    paddingBottom: 8,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  menuBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  menuIcon: {
    width: 24,
    height: 24,
    tintColor: '#333',
  },
  headerTitleCenter: {
    fontSize: 22,
    fontWeight: '800',
    color: '#333',
    textAlign: 'center',
    flex: 1,
  },
  filterContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.6)',
    borderWidth: 1,
    borderColor: 'rgba(116,82,150,0.1)',
  },
  filterChipActive: {
    backgroundColor: '#745296',
    borderColor: '#745296',
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
  },
  filterTextActive: {
    color: '#fff',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(116,82,150,0.08)',
    marginHorizontal: 24,
    marginBottom: 16,
  },
  scrollContent: {
    paddingHorizontal: 24,
  },
  emptyContainer: {
    paddingTop: 60,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 15,
    color: '#999',
    fontWeight: '500',
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  cardUnread: {
    borderLeftWidth: 3,
    borderLeftColor: '#745296',
  },
  typeDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 4,
    marginRight: 12,
  },
  cardBody: {
    flex: 1,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333',
    flex: 1,
    marginRight: 8,
  },
  cardTime: {
    fontSize: 11,
    color: '#999',
    fontWeight: '500',
  },
  cardMessage: {
    fontSize: 13,
    color: '#666',
    lineHeight: 19,
  },
});
