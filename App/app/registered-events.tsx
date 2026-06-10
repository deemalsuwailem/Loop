import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Image } from 'react-native';
import { Calendar, Info } from 'lucide-react-native';

import { useState, useEffect } from 'react';
import BottomTabNav from '../components/BottomTabNav';
import { useAppState, Event } from '../store/app-state';

const DEMO_NOW = new Date().toISOString().split('T')[0];

export default function RegisteredEvents() {
  const { registeredEventIds, setSelectedEvent, events, refreshEvents } = useAppState();
  const [activeTab, setActiveTab] = useState<'Upcoming' | 'Past'>('Upcoming');

  useEffect(() => {
    refreshEvents();
  }, [refreshEvents]);

  const registeredEvents = registeredEventIds
    .map((id) => events.find(e => e.id === id))
    .filter(Boolean) as Event[];

  const upcomingEvents = registeredEvents.filter(e => e.dateRaw >= DEMO_NOW);
  const pastEvents = registeredEvents.filter(e => e.dateRaw < DEMO_NOW);

  const displayedEvents = activeTab === 'Upcoming' ? upcomingEvents : pastEvents;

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
              >
                <Image
                  source={require('../assets/images/menu.png')}
                  style={styles.menuIcon}
                  resizeMode="contain"
                />
              </TouchableOpacity>
              <Text style={styles.headerTitleCenter}>My Events</Text>
              <View style={styles.menuBtn} />
            </View>

            <View style={styles.tabContainer}>
              <TouchableOpacity
                style={[styles.tab, activeTab === 'Upcoming' && styles.tabActive]}
                onPress={() => setActiveTab('Upcoming')}
              >
                <Text style={[styles.tabText, activeTab === 'Upcoming' && styles.tabTextActive]}>
                  Upcoming ({upcomingEvents.length})
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.tab, activeTab === 'Past' && styles.tabActive]}
                onPress={() => setActiveTab('Past')}
              >
                <Text style={[styles.tabText, activeTab === 'Past' && styles.tabTextActive]}>
                  Past ({pastEvents.length})
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.divider} />

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {displayedEvents.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No {activeTab.toLowerCase()} events yet</Text>
              </View>
            ) : (
              displayedEvents.map((event) => (
                <View key={event.id} style={styles.card}>
                  <View style={styles.cardHeader}>
                    <View style={styles.cardInfo}>
                      <View style={styles.titleRow}>
                        <Text style={styles.cardTitle}>{event.title}</Text>
                        <View style={[styles.statusBadge, { backgroundColor: activeTab === 'Upcoming' ? '#e3f2fd' : '#e8f5e9' }]}>
                          <Text style={[styles.statusText, { color: activeTab === 'Upcoming' ? '#1565c0' : '#2e7d32' }]}>
                            {activeTab === 'Upcoming' ? 'Registered' : 'Attended'}
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.cardMeta}>{event.category} · {event.organizer}</Text>
                      <Text style={styles.cardDate}>📅 {event.date} · {event.time}</Text>
                    </View>
                  </View>

                  <View style={styles.actionContainer}>
                    <View style={styles.topActionRow}>
                      {activeTab === 'Upcoming' && (
                        <TouchableOpacity 
                          style={styles.secondaryBtn}
                          onPress={() => {
                            setSelectedEvent(event.id);
                            router.push('/add-to-calendar');
                          }}
                        >
                          <Text style={styles.secondaryBtnText}>Add</Text>
                          <Calendar size={14} color="#333" />
                        </TouchableOpacity>
                      )}
                      <TouchableOpacity 
                        style={[styles.secondaryBtn, { backgroundColor: '#e3f2fd' }]}
                        onPress={() => {
                          setSelectedEvent(event.id);
                          router.push('/event-detail');
                        }}
                      >
                        <Text style={[styles.secondaryBtnText, { color: '#1565c0' }]}>View Details</Text>
                        <Info size={14} color="#1565c0" />
                      </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                      style={[styles.actionBtn, activeTab === 'Past' && styles.actionBtnPast]}
                      onPress={() => {
                        setSelectedEvent(event.id);
                        if (activeTab === 'Upcoming') {
                          router.push('/registration-success');
                        }
                      }}
                    >
                      <Text style={styles.actionBtnText}>
                        {activeTab === 'Upcoming' ? 'View Ticket' : 'View Certificate'}
                      </Text>
                    </TouchableOpacity>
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
    backgroundColor: '#ffffff',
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
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 12,
    padding: 4,
    marginBottom: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  tabActive: {
    backgroundColor: '#fff',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  tabTextActive: {
    color: '#745296',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(0,0,0,0.05)',
    width: '100%',
    marginBottom: 10,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyText: {
    fontSize: 15,
    color: '#999',
    fontWeight: '500',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 10,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  cardHeader: {
    marginBottom: 16,
  },
  cardInfo: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#333',
    flex: 1,
    marginRight: 10,
  },
  cardMeta: {
    fontSize: 13,
    color: '#777',
    fontWeight: '500',
    marginBottom: 4,
  },
  cardDate: {
    fontSize: 13,
    color: '#444',
    fontWeight: '600',
  },
  actionContainer: {
    gap: 10,
    marginTop: 4,
  },
  topActionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f5f5',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#333',
  },
  btnIconSmall: {
    width: 14,
    height: 14,
    tintColor: '#333',
  },
  actionBtn: {
    backgroundColor: '#745296',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  actionBtnPast: {
    backgroundColor: '#43a047',
  },
  actionBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
});
