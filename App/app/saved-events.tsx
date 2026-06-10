import React, { useState, useEffect } from 'react';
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
import { useAppState, Event } from '../store/app-state';

export default function SavedEvents() {
  const { savedEventIds, toggleSaved, setSelectedEvent, events, refreshEvents } = useAppState();
  
  const savedEvents = savedEventIds
    .map((id) => events.find(e => e.id === id))
    .filter(Boolean) as Event[];

  useEffect(() => {
    refreshEvents();
  }, [refreshEvents]);

  const handleEventPress = (id: string) => {
    setSelectedEvent(id);
    router.push('/event-detail');
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <LinearGradient
        colors={['#f0ebf5', '#e3ecf9']}
        style={styles.gradient}
      >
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
              <Text style={styles.headerTitleCenter}>Saved Events</Text>
              <View style={styles.menuBtn} />
            </View>
          </View>

          <View style={styles.divider} />

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {savedEvents.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No saved events yet</Text>
              </View>
            )}

            {savedEvents.map((event) => {
              return (
                <View key={event.id} style={styles.card}>
                  <View style={styles.cardHeader}>
                    <View style={styles.cardInfo}>
                      <Text style={styles.cardTitle}>{event.title}</Text>
                      <Text style={styles.cardCategory}>{event.category} · {event.organizer}</Text>
                      <Text style={styles.cardDate}>📅 {event.date}</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.bookmarkBtn}
                      onPress={() => toggleSaved(event.id)}
                    >
                      <Image
                        source={require('../assets/images/saved-filled.png')}
                        style={{ width: 22, height: 22 }}
                        resizeMode="contain"
                      />
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity
                    style={styles.moreInfoBtn}
                    onPress={() => handleEventPress(event.id)}
                  >
                    <Text style={styles.moreInfoText}>View Details</Text>
                    <Image
                      source={require('../assets/images/arrow-right.png')}
                      style={{ width: 14, height: 14, tintColor: '#fff' }}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>
                </View>
              );
            })}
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
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    width: '100%',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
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
  cardCategory: {
    fontSize: 12,
    color: '#999',
    fontWeight: '500',
    marginBottom: 4,
  },
  cardDate: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  bookmarkBtn: {
    padding: 4,
  },
  moreInfoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#745296',
    borderRadius: 10,
    paddingVertical: 12,
    gap: 8,
    marginTop: 8,
  },
  moreInfoText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    fontWeight: '500',
  },
});
