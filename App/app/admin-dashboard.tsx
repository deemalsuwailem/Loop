import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';

import BottomTabNav from '../components/BottomTabNav';
import { useAppState } from '../store/app-state';

export default function AdminDashboard() {
  const { events, updateEventStatus, setSelectedEvent, adminStats, refreshAdminStats, refreshEvents } = useAppState();

  useEffect(() => {
    refreshAdminStats();
    refreshEvents();
  }, []);

  const pendingEvents  = events.filter(e => e.approvalStatus === 'Pending');

  const STATS = [
    { label: 'Pending Events',    value: String(adminStats?.pendingEvents    ?? pendingEvents.length), color: '#e65100', bg: '#fff3e0' },
    { label: 'Total Events',      value: String(adminStats?.totalEvents      ?? events.length),        color: '#2e7d32', bg: '#e8f5e9' },
    { label: 'Total Organizers',  value: String(adminStats?.totalOrganizers  ?? '—'),                  color: '#1565c0', bg: '#e3f2fd' },
    { label: 'Total Users',       value: String(adminStats?.totalUsers       ?? '—'),                  color: '#6a1b9a', bg: '#f3e5f5' },
  ];

  const handleApprove = (id: string) => { updateEventStatus(id, 'Approved'); };
  const handleReject  = (id: string) => { updateEventStatus(id, 'Rejected'); };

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
              <Text style={styles.headerTitleCenter}>Admin Dashboard</Text>
              <View style={styles.menuBtn} />
            </View>
          </View>

          <View style={styles.divider} />

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <View style={styles.statsGrid}>
              {STATS.map((stat) => (
                <View
                  key={stat.label}
                  style={[styles.statCard, { backgroundColor: stat.bg }]}
                >
                  <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                </View>
              ))}
            </View>

            <Text style={styles.sectionTitle}>Pending Reviews</Text>

            {pendingEvents.length === 0 && (
              <Text style={styles.emptyText}>No pending reviews</Text>
            )}

            {pendingEvents.map((event) => (
              <View key={event.id} style={styles.eventCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.cardInfo}>
                    <Text style={styles.cardTitle}>{event.title}</Text>
                    <Text style={styles.cardMeta}>Organizer: {event.organizer}</Text>
                    <Text style={styles.cardMeta}>Category: {event.category}</Text>
                    <Text style={styles.cardMeta}>Date: {event.date}</Text>
                  </View>
                  <View style={styles.pendingBadge}>
                    <Text style={styles.pendingText}>Pending</Text>
                  </View>
                </View>

                  <TouchableOpacity
                    style={styles.reviewBtn}
                    onPress={() => {
                      setSelectedEvent(event.id);
                      router.push('/event-detail');
                    }}
                  >
                    <Text style={styles.reviewBtnText}>Review</Text>
                  </TouchableOpacity>
              </View>
            ))}

            <View style={{ height: 40 }} />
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
    paddingTop: 10,
    paddingBottom: 15,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitleCenter: {
    fontSize: 20,
    fontWeight: '800',
    color: '#333',
    textAlign: 'center',
  },
  menuBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  menuIcon: {
    width: 28,
    height: 28,
  },
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    width: '100%',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 120,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 28,
  },
  statCard: {
    width: '47%',
    borderRadius: 16,
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  statValue: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: 14,
  },
  eventCard: {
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
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  cardInfo: {
    flex: 1,
    marginRight: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  cardMeta: {
    fontSize: 12,
    color: '#888',
    fontWeight: '500',
    marginBottom: 2,
  },
  pendingBadge: {
    backgroundColor: '#fff3e0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  pendingText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#e65100',
  },
  cardActions: {
    flexDirection: 'row',
    gap: 10,
  },
  reviewBtn: {
    backgroundColor: '#745296',
    borderRadius: 12,
    paddingVertical: 12,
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
  reviewBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginTop: 20,
  },
});
