import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';

import { getOrganizerById, Event } from '../store/data';
import { useAppState } from '../store/app-state';
import { getUserRole } from '../store/global-state';
import BottomTabNav from '../components/BottomTabNav';

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  Approved: { bg: '#e8f5e9', text: '#2e7d32' },
  Pending: { bg: '#fff3e0', text: '#e65100' },
  Rejected: { bg: '#ffebee', text: '#c62828' },
};

export default function OrganizerDashboard() {
  const [activeTab, setActiveTab] = useState<'My Events' | 'Updates'>('My Events');
  const { 
    selectedOrganizerId, 
    setSelectedEvent, 
    updates, 
    deleteUpdate, 
    setSelectedUpdate, 
    events, 
    deleteEvent, 
    setIsEditMode 
  } = useAppState();

  const role = getUserRole();

  // Route protection: only internal organizers can access this screen
  useEffect(() => {
    if (role && role !== 'ORGANIZER') {
      router.replace('/home');
    }
  }, [role]);

  const organizer = getOrganizerById(selectedOrganizerId);
  const myEvents = (events || []).filter(e => e.organizerId === selectedOrganizerId);
  const myUpdates = (updates || []).filter(u => u.organizerId === selectedOrganizerId);

  const handleViewPress = (id: string) => {
    setSelectedEvent(id);
    router.push('/event-detail');
  };

  if (!organizer) {
    return (
      <View style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <Text>Organizer not found</Text>
        </SafeAreaView>
      </View>
    );
  }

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
            <TouchableOpacity
              onPress={() => router.push('/menu')}
              style={styles.menuBtn}
            >
              <Image
                source={require('../assets/images/menu.png')}
                style={{ width: 28, height: 28 }}
                resizeMode="contain"
              />
            </TouchableOpacity>
            <View style={styles.headerTitleContainer}>
              <Text style={styles.welcomeText}>Welcome back,</Text>
              <Text style={styles.orgName}>{organizer.name}</Text>
            </View>
            <View style={{ width: 40 }} />
          </View>

          <View style={styles.divider} />

          <View style={styles.tabsContainer}>
            {(['My Events', 'Updates'] as const).map((tab) => (
              <TouchableOpacity
                key={tab}
                onPress={() => setActiveTab(tab)}
                style={styles.tabItem}
              >
                <Text style={[
                  styles.tabText,
                  activeTab === tab ? styles.activeTabText : styles.inactiveTabText,
                ]}>
                  {tab}
                </Text>
                {activeTab === tab && <View style={styles.activeIndicator} />}
              </TouchableOpacity>
            ))}
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {activeTab === 'My Events' && (
              <>
                <TouchableOpacity
                  style={styles.createEventBtn}
                  onPress={() => {
                    setIsEditMode(false);
                    setSelectedEvent('');
                    router.push('/create-event');
                  }}
                >
                  <Text style={styles.createEventText}>+ Create New Event</Text>
                </TouchableOpacity>

                {myEvents.length === 0 && (
                  <Text style={styles.emptyText}>No events created yet</Text>
                )}

                {myEvents.map((event) => {
                  const statusStyle = STATUS_COLORS[event.approvalStatus] ?? STATUS_COLORS['Pending'];
                  return (
                    <View key={event.id} style={styles.eventCard}>
                      <View style={styles.cardHeader}>
                        <View style={styles.cardInfo}>
                          <Text style={styles.cardTitle}>{event.title}</Text>
                          <Text style={styles.cardMeta}>Category: {event.category}</Text>
                          <Text style={styles.cardMeta}>Date: {event.date}</Text>
                          {event.approvalStatus === 'Approved' && (
                            <Text style={styles.cardMeta}>Attendees: {event.registered}</Text>
                          )}
                        </View>
                        <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
                          <Text style={[styles.statusText, { color: statusStyle.text }]}>
                            {event.approvalStatus}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.cardActions}>
                        <TouchableOpacity
                          style={styles.editBtn}
                          onPress={() => {
                            setSelectedEvent(event.id);
                            setIsEditMode(true);
                            router.push('/create-event');
                          }}
                        >
                          <Text style={styles.editBtnText}>Edit</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.viewBtn}
                          onPress={() => handleViewPress(event.id)}
                        >
                          <Text style={styles.viewBtnText}>View</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[styles.editBtn, { borderColor: '#F44336' }]}
                          onPress={() => {
                            Alert.alert(
                              'Delete Event',
                              'Are you sure you want to delete this event? This action cannot be undone.',
                              [
                                { text: 'Cancel', style: 'cancel' },
                                { 
                                  text: 'Delete', 
                                  style: 'destructive', 
                                  onPress: () => deleteEvent(event.id) 
                                }
                              ]
                            );
                          }}
                        >
                          <Text style={[styles.editBtnText, { color: '#F44336' }]}>Delete</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })}
              </>
            )}

            {activeTab === 'Updates' && (
              <>
                <TouchableOpacity
                  style={styles.createEventBtn}
                  onPress={() => {
                    setSelectedUpdate('');
                    router.push('/organizer-updates');
                  }}
                >
                  <Text style={styles.createEventText}>+ Post Update</Text>
                </TouchableOpacity>

                {myUpdates.length === 0 && (
                  <Text style={styles.emptyText}>No updates posted yet</Text>
                )}

                {myUpdates.map((update) => (
                  <View key={update.id} style={styles.updateCard}>
                    <View style={styles.updateHeader}>
                      <View style={styles.updateAvatarGroup}>
                        <View style={styles.updateAvatar} />
                        <Text style={styles.updateAuthor}>{update.organizerName}</Text>
                      </View>
                      <Text style={styles.updateDate}>{update.date}</Text>
                    </View>
                    <Text style={styles.updateContent}>{update.content}</Text>
                    <View style={styles.updateActions}>
                      <TouchableOpacity
                        style={styles.updateEditBtn}
                        onPress={() => {
                          setSelectedUpdate(update.id);
                          router.push('/organizer-updates');
                        }}
                      >
                        <Text style={styles.updateEditBtnText}>Edit</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.updateDeleteBtn}
                        onPress={() => {
                          Alert.alert(
                            'Delete Update',
                            'Are you sure you want to delete this update?',
                            [
                              { text: 'Cancel', style: 'cancel' },
                              { 
                                text: 'Delete', 
                                style: 'destructive', 
                                onPress: () => deleteUpdate(update.id) 
                              }
                            ]
                          );
                        }}
                      >
                        <Text style={styles.updateDeleteBtnText}>Delete</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </>
            )}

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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 15,
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  welcomeText: {
    fontSize: 14,
    color: '#888',
    fontWeight: '500',
    textAlign: 'center',
  },
  orgName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#333',
    textAlign: 'center',
  },
  menuBtn: {
    padding: 4,
  },
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    width: '100%',
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingTop: 16,
    marginBottom: 4,
    gap: 24,
  },
  tabItem: {
    alignItems: 'center',
    paddingBottom: 8,
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
  },
  activeTabText: {
    color: '#745296',
  },
  inactiveTabText: {
    color: '#bbb',
  },
  activeIndicator: {
    height: 2.5,
    backgroundColor: '#745296',
    borderRadius: 2,
    width: '100%',
    marginTop: 4,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 120,
  },
  createEventBtn: {
    backgroundColor: '#745296',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#745296',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  createEventText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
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
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  cardActions: {
    flexDirection: 'row',
    gap: 10,
  },
  editBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: '#745296',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  editBtnText: {
    color: '#745296',
    fontSize: 13,
    fontWeight: '700',
  },
  viewBtn: {
    flex: 1,
    backgroundColor: '#745296',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  viewBtnText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  updateCard: {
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
  updateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  updateAvatarGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  updateAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E5E5EA',
  },
  updateAuthor: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
  },
  updateDate: {
    fontSize: 12,
    color: '#999',
    fontWeight: '500',
  },
  updateContent: {
    fontSize: 13,
    color: '#555',
    lineHeight: 20,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginTop: 20,
  },
  updateActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 14,
  },
  updateEditBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: '#745296',
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: 'center',
  },
  updateEditBtnText: {
    color: '#745296',
    fontSize: 13,
    fontWeight: '700',
  },
  updateDeleteBtn: {
    flex: 1,
    backgroundColor: '#ffebee',
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: 'center',
  },
  updateDeleteBtnText: {
    color: '#c62828',
    fontSize: 13,
    fontWeight: '700',
  },
});


