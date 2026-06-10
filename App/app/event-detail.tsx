import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  Dimensions,
  Modal,
  Image,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

import BottomTabNav from '../components/BottomTabNav';
import { getUserRole } from '../store/global-state';
import { useAppState } from '../store/app-state';
import { API_HOST } from '../services/api';

const { width } = Dimensions.get('window');

const getImageUrl = (url?: string) => {
  if (!url) return '';
  // Replace localhost with the real host on all platforms —
  // physical devices cannot reach the dev machine via "localhost"
  if (url.includes('localhost')) {
    return url.replace('localhost', API_HOST);
  }
  return url;
};

export default function EventDetail() {
  const [isModalVisible, setIsModalVisible] = React.useState(false);
  const [isRejectModalVisible, setIsRejectModalVisible] = React.useState(false);
  const [isApproveModalVisible, setIsApproveModalVisible] = React.useState(false);
  const [rejectionReason, setRejectionReason] = React.useState('');

  const [isRegistering, setIsRegistering] = React.useState(false);

  const userRole = getUserRole();
  const isExternalOrganizer = userRole === 'EXTERNAL_ORGANIZER';
  const isAdmin = userRole === 'ADMIN';
  const isInternalOrganizer = userRole === 'ORGANIZER';

  const { events, updateEventStatus, selectedEventId, refreshEvents, registerForEvent, isEventRegistered } = useAppState();

  useEffect(() => {
    refreshEvents();
  }, [refreshEvents]);

  const event = events.find(e => e.id === selectedEventId) || events[0];

  const handleConfirmRegister = async () => {
    if (isRegistering) return;
    try {
      setIsRegistering(true);
      await registerForEvent(event.id);
      setIsModalVisible(false);
      router.push('/registration-success');
    } catch {
      // Handled globally
    } finally {
      setIsRegistering(false);
    }
  };


  const fundingGoal = event.fundingGoal || 0;
  const fundingReceived = event.fundingReceived || 0;
  const fundingProgress = fundingGoal > 0 ? fundingReceived / fundingGoal : 0;
  const progressPercent = Math.min(Math.max(fundingProgress * 100, 0), 100);

  const isSoldOut = event.capacity > 0 && event.registered >= event.capacity;

  const handleApprove = () => {
    updateEventStatus(event.id, 'Approved');
    setIsApproveModalVisible(true);
  };

  const handleConfirmReject = () => {
    updateEventStatus(event.id, 'Rejected', rejectionReason);
    setIsRejectModalVisible(false);
    router.back();
  };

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
            <Text style={styles.headerTitle}>Event Details</Text>
            <View style={{ width: 24 }} />
          </View>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            <View style={styles.imageCard}>
              {event.imageUrl ? (
                <Image
                  source={{ uri: getImageUrl(event.imageUrl) }}
                  style={{ width: '100%', height: '100%' }}
                  resizeMode="cover"
                />
              ) : (
                <LinearGradient
                  colors={['#745296', '#527196']}
                  style={styles.imageGradient}
                >
                  <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800' }}>{event.title}</Text>
                </LinearGradient>
              )}
            </View>

            <View style={styles.titleSection}>
              <Text style={styles.eventTitle}>{event.title}</Text>
              <Text style={styles.organizerText}>Organizer By: {event.organizer}</Text>
            </View>

            <View style={styles.tagsContainer}>
              {event.tags.map((tag, idx) => (
                <View key={idx} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
              <View style={styles.tag}><Text style={styles.tagText}>{event.category}</Text></View>
            </View>

            <View style={styles.infoCardsRow}>
              <View style={styles.infoCard}>
                <Image
                  source={require('../assets/images/events/events.png')}
                  style={{ width: 16, height: 16 }}
                  resizeMode="contain"
                />
                <Text style={styles.infoCardText}>{`${event.date}\n${event.time}`}</Text>
              </View>
              <View style={styles.infoCard}>
                <Image
                  source={require('../assets/images/events/location-on.png')}
                  style={{ width: 16, height: 16 }}
                  resizeMode="contain"
                />
                <Text style={styles.infoCardText}>{event.location || event.building}</Text>
              </View>
              <View style={styles.infoCard}>
                <Image
                  source={require('../assets/images/events/groups.png')}
                  style={{ width: 16, height: 16 }}
                  resizeMode="contain"
                />
                <Text style={styles.infoCardText}>{`${event.registered}/${event.capacity}\nSeats`}</Text>
              </View>
            </View>


            {isExternalOrganizer && fundingGoal > 0 && (
              <View style={styles.fundingSection}>
                <Text style={styles.fundingTitle}>Funding Status</Text>
                <View style={styles.progressContainer}>
                  <View style={[styles.progressBar, { width: `${Math.round(progressPercent)}%`, minWidth: progressPercent > 0 ? 5 : 0 }]} />
                </View>
                <View style={styles.fundingDetails}>
                  <Text style={styles.fundingAmount}>
                    ${fundingReceived.toLocaleString()}
                    <Text style={styles.fundingGoalText}> raised of ${fundingGoal.toLocaleString()}</Text>
                  </Text>
                  <Text style={styles.fundingPercentage}>{Math.round(progressPercent)}%</Text>
                </View>
              </View>
            )}

            <View style={styles.aboutSection}>
              <Text style={styles.aboutTitle}>About</Text>
              <Text style={styles.aboutText}>{event.description}</Text>
            </View>

            <View style={styles.actionsContainer}>
              {isAdmin ? (
                event.approvalStatus === 'Pending' ? (
                  <View style={styles.adminActions}>
                    <TouchableOpacity style={styles.rejectBtn} onPress={() => setIsRejectModalVisible(true)}>
                      <Text style={styles.rejectBtnText}>Reject</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.approveBtn} onPress={handleApprove}>
                      <Text style={styles.approveBtnText}>Approve</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={styles.statusBadgeLarge}>
                    <Text style={styles.statusTextLarge}>Status: {event.approvalStatus}</Text>
                  </View>
                )
              ) : (
                !isInternalOrganizer ? (
                  isExternalOrganizer ? (
                    <TouchableOpacity
                      style={styles.registerBtn}
                      onPress={() => router.push('/support-event')}
                    >
                      <Text style={styles.registerBtnText}>Support this Event</Text>
                    </TouchableOpacity>
                  ) : (
                    isEventRegistered(event.id) ? (
                      <View style={[styles.registerBtn, styles.registeredBtn]}>
                        <Text style={styles.registerBtnText}>✓ Registered</Text>
                      </View>
                    ) : isSoldOut ? (
                      <View style={[styles.registerBtn, styles.soldOutBtn]}>
                        <Text style={styles.registerBtnText}>Sold Out</Text>
                      </View>
                    ) : (
                      <TouchableOpacity
                        style={styles.registerBtn}
                        onPress={() => setIsModalVisible(true)}
                      >
                        <Text style={styles.registerBtnText}>Register Now</Text>
                      </TouchableOpacity>
                    )
                  )
                ) : null
              )}

              <View style={styles.secondaryActions}>
                <TouchableOpacity
                  style={styles.actionItem}
                  onPress={() => router.push('/add-to-calendar')}
                >
                  <Image
                    source={require('../assets/images/events/calender.png')}
                    style={{ width: 35, height: 35 }}
                    resizeMode="contain"
                  />
                  <Text style={styles.actionText}>Add to Calendar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionItem}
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
                  <Image
                    source={require('../assets/images/events/navigation.png')}
                    style={{ width: 35, height: 35 }}
                    resizeMode="contain"
                  />
                  <Text style={styles.actionText}>Navigate</Text>
                </TouchableOpacity>
              </View>
            </View>
            <View style={{ height: 100 }} />
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>


      <Modal visible={isApproveModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.successIcon}>
              <Text style={{ fontSize: 40 }}>✅</Text>
            </View>
            <Text style={styles.modalTitle}>Event Approved</Text>
            <Text style={styles.modalMessage}>The event has been successfully approved and is now live for students.</Text>
            <TouchableOpacity
              style={styles.confirmBtn}
              onPress={() => {
                setIsApproveModalVisible(false);
                router.back();
              }}
            >
              <Text style={styles.confirmBtnText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>


      <Modal visible={isRejectModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={[styles.modalTitle, { marginTop: 0 }]}>Reject Event</Text>
            <Text style={styles.modalMessage}>Please provide a reason for rejecting this event. This will be shared with the organizer.</Text>
            <TextInput
              style={styles.reasonInput}
              placeholder="Enter reason..."
              multiline
              value={rejectionReason}
              onChangeText={setRejectionReason}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setIsRejectModalVisible(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirmReject}>
                <Text style={styles.confirmBtnText}>Reject</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <View style={{ position: 'absolute' }}>
        <Modal
          animationType="fade"
          transparent={true}
          visible={isModalVisible}
          onRequestClose={() => setIsModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Confirm Registration</Text>
              <Text style={styles.modalMessage}>
                You're one step away! Confirm your registration for the {event.title}.
              </Text>

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => setIsModalVisible(false)}
                >
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.confirmBtn, isRegistering && { opacity: 0.7 }]}
                  onPress={handleConfirmRegister}
                  disabled={isRegistering}
                >
                  <Text style={styles.confirmBtnText}>
                    {isRegistering ? 'Registering...' : 'Confirm'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>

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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 10,
    paddingBottom: 15,
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  scrollContent: {
    paddingTop: 20,
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  imageCard: {
    width: '100%',
    height: 145,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 24,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  imageGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleSection: {
    marginBottom: 14,
  },
  eventTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
    letterSpacing: 0.1,
    marginBottom: 6,
  },
  organizerText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#555',
    letterSpacing: 0.1,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  tag: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#d0d0d0',
  },
  tagText: {
    fontSize: 14,
    color: '#333',
  },
  infoCardsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    gap: 8,
  },
  infoCard: {
    flex: 1,
    height: 76,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#d0d0d0',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  infoCardText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#000',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 16,
  },
  fundingSection: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#eee',
  },
  fundingTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
  },
  progressContainer: {
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    marginBottom: 10,
    overflow: 'hidden',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#745296',
  },
  fundingDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fundingAmount: {
    fontSize: 13,
    fontWeight: '700',
    color: '#333',
  },
  fundingGoalText: {
    fontWeight: '400',
    color: '#888',
  },
  fundingPercentage: {
    fontSize: 14,
    fontWeight: '800',
    color: '#745296',
  },
  aboutSection: {
    marginBottom: 32,
  },
  aboutTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    letterSpacing: 0.1,
    marginBottom: 12,
  },
  aboutText: {
    fontSize: 14,
    fontWeight: '400',
    color: '#555',
    letterSpacing: 0.1,
    lineHeight: 20,
  },
  actionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    gap: 15,
  },
  registerBtn: {
    width: '55%',
    height: 50,
    backgroundColor: '#745296',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  registeredBtn: {
    backgroundColor: '#34C759', // Sleek, iOS system green
  },
  soldOutBtn: {
    backgroundColor: '#8E8E93', // Muted, sleek iOS standard neutral gray
  },
  registerBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  secondaryActions: {
    flexDirection: 'row',
    gap: 15,
  },
  adminActions: {
    flexDirection: 'row',
    width: '100%',
    gap: 15,
  },
  approveBtn: {
    flex: 1,
    height: 50,
    backgroundColor: '#2e7d32',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  approveBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  rejectBtn: {
    flex: 1,
    height: 50,
    backgroundColor: '#d32f2f',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rejectBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  statusBadgeLarge: {
    width: '100%',
    height: 50,
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  statusTextLarge: {
    fontSize: 16,
    fontWeight: '700',
    color: '#666',
  },
  actionItem: {
    alignItems: 'center',
    width: 60,
  },
  actionText: {
    fontSize: 10,
    fontWeight: '500',
    color: '#745296',
    textAlign: 'center',
    marginTop: 4,
  },
  reasonInput: {
    width: '100%',
    height: 100,
    backgroundColor: '#F9F9F9',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    padding: 12,
    marginTop: 10,
    marginBottom: 20,
    textAlignVertical: 'top',
    fontSize: 14,
    color: '#333',
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: 300,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 20,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000000',
    marginTop: 20,
    marginBottom: 28,
    textAlign: 'center',
  },
  modalMessage: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666666',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 44,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 20,
  },
  cancelBtn: {
    width: 110,
    height: 50,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#745296',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    color: '#333333',
    fontSize: 16,
    fontWeight: '500',
  },
  confirmBtn: {
    width: 110,
    height: 50,
    backgroundColor: '#745296',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
  },
});
