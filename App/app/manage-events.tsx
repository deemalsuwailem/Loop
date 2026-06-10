import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Image,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { X, Calendar, Tag, Info, ChevronRight } from 'lucide-react-native';

import { Event } from '../store/data';
import { useAppState } from '../store/app-state';

const STATUS_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  Approved: { bg: '#e8f5e9', text: '#2e7d32', dot: '#4CAF50' },
  Pending: { bg: '#fff3e0', text: '#e65100', dot: '#FF9800' },
  Rejected: { bg: '#ffebee', text: '#c62828', dot: '#F44336' },
};

const FILTERS = ['Approved', 'Pending', 'Rejected'] as const;
type Filter = typeof FILTERS[number];

export default function ManageEvents() {
  const [activeFilter, setActiveFilter] = useState<Filter>('Pending');
  const [rejectionModalVisible, setRejectionModalVisible] = useState(false);
  const [selectedEventForReason, setSelectedEventForReason] = useState<Event | null>(null);
  
  const { selectedOrganizerId, setSelectedEvent, events } = useAppState();

  const myEvents = events.filter(e => e.organizerId === selectedOrganizerId);

  const filtered = myEvents.filter((e) => e.approvalStatus === activeFilter);

  const showRejectionReason = (event: Event) => {
    setSelectedEventForReason(event);
    setRejectionModalVisible(true);
  };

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
              onPress={() => router.back()}
              style={styles.backBtn}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <X size={24} color="#333" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Manage Events</Text>
            <View style={{ width: 24 }} />
          </View>

          <View style={styles.divider} />

          <View style={styles.filterRowContainer}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
            >
              {FILTERS.map((filter) => (
                <TouchableOpacity
                  key={filter}
                  style={[
                    styles.filterChip,
                    activeFilter === filter && styles.filterChipActive,
                  ]}
                  onPress={() => setActiveFilter(filter)}
                >
                  <Text style={[
                    styles.filterText,
                    activeFilter === filter && styles.filterTextActive,
                  ]}>
                    {filter}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {filtered.length === 0 && (
              <View style={styles.emptyContainer}>
                <Info size={48} color="#ccc" strokeWidth={1.5} />
                <Text style={styles.emptyText}>No {activeFilter.toLowerCase()} events found</Text>
              </View>
            )}

            {filtered.map((event) => {
              const statusStyle = STATUS_COLORS[event.approvalStatus];
              return (
                <View key={event.id} style={styles.card}>
                  <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>{event.title}</Text>
                    <View style={styles.cardDetails}>
                      <View style={styles.detailItem}>
                        <Calendar size={14} color="#888" />
                        <Text style={styles.detailText}>{event.date}</Text>
                      </View>
                      <View style={styles.detailItem}>
                        <Tag size={14} color="#888" />
                        <Text style={styles.detailText}>{event.category}</Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.cardFooter}>
                    <View style={[styles.statusContainer, { backgroundColor: statusStyle.bg }]}>
                      <View style={[styles.statusDot, { backgroundColor: statusStyle.dot }]} />
                      <Text style={[styles.statusText, { color: statusStyle.text }]}>
                        {event.approvalStatus}
                      </Text>
                    </View>

                    {event.approvalStatus === 'Rejected' ? (
                      <TouchableOpacity
                        style={styles.reasonBtn}
                        onPress={() => showRejectionReason(event)}
                      >
                        <Text style={styles.reasonBtnText}>Reason</Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity
                        style={styles.viewBtn}
                        onPress={() => {
                          setSelectedEvent(event.id);
                          router.push('/event-detail');
                        }}
                      >
                        <Text style={styles.viewBtnText}>View Event</Text>
                        <ChevronRight size={16} color="#fff" />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              );
            })}
            <View style={{ height: 100 }} />
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>

      {/* Rejection Reason Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={rejectionModalVisible}
        onRequestClose={() => setRejectionModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setRejectionModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Reason for Rejection</Text>
                  <TouchableOpacity onPress={() => setRejectionModalVisible(false)}>
                    <X size={24} color="#333" />
                  </TouchableOpacity>
                </View>
                
                <View style={styles.reasonContainer}>
                  <Text style={styles.reasonDescription}>
                    {selectedEventForReason?.rejectionReason || 'No specific reason provided by the administrator.'}
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.okBtn}
                  onPress={() => setRejectionModalVisible(false)}
                >
                  <Text style={styles.okBtnText}>Ok</Text>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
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
    paddingHorizontal: 24,
    paddingTop: 10,
    paddingBottom: 15,
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#333',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(0,0,0,0.05)',
    width: '100%',
  },
  filterRowContainer: {
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  filterRow: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    gap: 12,
  },
  filterChip: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderRadius: 25,
    borderWidth: 1.5,
    borderColor: '#eee',
    marginRight: 8,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 4,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  filterChipActive: {
    backgroundColor: '#745296',
    borderColor: '#745296',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#888',
  },
  filterTextActive: {
    color: '#fff',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.06,
        shadowRadius: 16,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  cardHeader: {
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#333',
    marginBottom: 10,
  },
  cardDetails: {
    flexDirection: 'row',
    gap: 16,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailText: {
    fontSize: 13,
    color: '#777',
    fontWeight: '600',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f5f5f5',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  viewBtn: {
    backgroundColor: '#745296',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
    gap: 6,
  },
  viewBtnText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  reasonBtn: {
    backgroundColor: '#ffebee',
    borderWidth: 1,
    borderColor: '#ef9a9a',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
  },
  reasonBtnText: {
    color: '#c62828',
    fontSize: 13,
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
    opacity: 0.6,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    fontWeight: '600',
    marginTop: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 30,
    padding: 24,
    width: '100%',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#333',
  },
  reasonContainer: {
    backgroundColor: '#f9f9f9',
    borderRadius: 16,
    padding: 18,
    marginBottom: 24,
    borderLeftWidth: 4,
    borderLeftColor: '#F44336',
  },
  reasonDescription: {
    fontSize: 15,
    color: '#444',
    lineHeight: 24,
    fontWeight: '500',
  },
  okBtn: {
    backgroundColor: '#745296',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  okBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
