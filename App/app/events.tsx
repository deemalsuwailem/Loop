import React, { useState, useMemo, useEffect } from 'react';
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
import { router, useLocalSearchParams } from 'expo-router';
import { X, Calendar, Tag, Info, ChevronRight, Plus, Bookmark } from 'lucide-react-native';

import BottomTabNav from '../components/BottomTabNav';
import { EVENTS, Event } from '../store/data';
import { useAppState } from '../store/app-state';
import { getUserRole } from '../store/global-state';

const DEMO_NOW = new Date();

const STATUS_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  Approved: { bg: '#e8f5e9', text: '#2e7d32', dot: '#4CAF50' },
  Pending: { bg: '#fff3e0', text: '#e65100', dot: '#FF9800' },
  Rejected: { bg: '#ffebee', text: '#c62828', dot: '#F44336' },
};

const FILTERS = ['Approved', 'Pending', 'Rejected'] as const;
type OrgFilter = typeof FILTERS[number];

export default function EventsDiscovery() {
  const userRole = getUserRole();
  const isInternalOrganizer = userRole === 'ORGANIZER';
  const isExternalOrganizer = userRole === 'EXTERNAL_ORGANIZER';
  const isAnyOrganizer = isInternalOrganizer || isExternalOrganizer;
  const isAdmin = userRole === 'ADMIN';


  const { category } = useLocalSearchParams<{ category?: string }>();

  const [viewMode, setViewMode] = useState<'Discovery' | 'Management'>(isInternalOrganizer ? 'Management' : 'Discovery');


  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState(category || 'All Categories');
  const [selectedDate, setSelectedDate] = useState<Date>(DEMO_NOW);
  

  const [orgActiveFilter, setOrgActiveFilter] = useState<OrgFilter>('Pending');
  const [rejectionModalVisible, setRejectionModalVisible] = useState(false);
  const [selectedEventForReason, setSelectedEventForReason] = useState<Event | null>(null);

  const { events, setSelectedEvent, isEventSaved, toggleSaved, isEventRegistered, selectedOrganizerId, setIsEditMode, refreshEvents } = useAppState();

  useEffect(() => {
    refreshEvents();
  }, [refreshEvents]);

  useEffect(() => {
    if (category) {
      setSelectedCategory(category);
    }
  }, [category]);

  const discoverableEvents = useMemo(() => {
    if (isAdmin) return events || [];
    return (events || []).filter(e => e.approvalStatus === 'Approved');
  }, [events, isAdmin]);

  const myEvents = useMemo(() => (events || []).filter(e => e.organizerId === selectedOrganizerId), [events, selectedOrganizerId]);

  const categories = useMemo(() => {
    const cats = new Set((events || []).map(e => e.category));
    return ['All Categories', ...Array.from(cats)];
  }, [events]);

  const weekDays = useMemo(() => {
    const days = [];
    const startOfWeek = new Date(DEMO_NOW);
    startOfWeek.setDate(DEMO_NOW.getDate() - DEMO_NOW.getDay());

    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + i);
      days.push(day);
    }
    return days;
  }, []);

  const formatDate = (date: Date) => {
    const isToday = date.toDateString() === DEMO_NOW.toDateString();
    if (isToday) return 'Today';
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  };

  const filteredDiscoveryEvents = discoverableEvents.filter(event => {
    const matchesCategory = selectedCategory === 'All Categories' || event.category === selectedCategory;
    if (isAdmin) return matchesCategory;

    // Use local time suffix to prevent timezone/UTC offset shifts
    const dateString = event.dateRaw ? (event.dateRaw.includes('T') ? event.dateRaw : event.dateRaw + 'T00:00:00') : '';
    const eventDate = new Date(dateString);

    const yyyy = selectedDate.getFullYear();
    const mm = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const dd = String(selectedDate.getDate()).padStart(2, '0');
    const selectedDateStr = `${yyyy}-${mm}-${dd}`;

    const dateMatches = event.dateRaw === selectedDateStr;
    const matchesTime = activeFilter === 'Upcoming' ? eventDate >= DEMO_NOW : dateMatches;
    return matchesTime && matchesCategory;
  });

  const filteredOrgEvents = myEvents.filter((e) => e.approvalStatus === orgActiveFilter);

  const handleEventPress = (event: Event) => {
    setSelectedEvent(event.id);
    router.push('/event-detail');
  };

  const showRejectionReason = (event: Event) => {
    setSelectedEventForReason(event);
    setRejectionModalVisible(true);
  };

  const renderDiscoveryView = () => (
    <>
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
          <Text style={styles.headerTitleCenter}>Discovery</Text>
          {isInternalOrganizer && (
            <TouchableOpacity
              onPress={() => setViewMode('Management')}
              style={styles.modeSwitchBtn}
            >
              <Calendar size={20} color="#745296" />
            </TouchableOpacity>
          )}
          {!isInternalOrganizer && <View style={{ width: 40 }} />}
        </View>

        {!isAdmin && (
          <View style={styles.filterRow}>
            {['All', 'Upcoming'].map((f) => (
              <TouchableOpacity
                key={f}
                style={[styles.filterChip, activeFilter === f && styles.filterChipActive]}
                onPress={() => setActiveFilter(f)}
              >
                <Text style={[styles.filterText, activeFilter === f && styles.filterTextActive]}>{f}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {!isAdmin && (
          <View style={styles.categoryStrip}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.categoryChip, selectedCategory === cat && styles.categoryChipActive]}
                  onPress={() => setSelectedCategory(cat)}
                >
                  <Text style={[styles.categoryText, selectedCategory === cat && styles.categoryTextActive]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {!isAdmin && (
          <View style={styles.calendarStrip}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {weekDays.map((day, idx) => {
                const isSelected = day.toDateString() === selectedDate.toDateString();
                const isToday = day.toDateString() === DEMO_NOW.toDateString();
                return (
                  <TouchableOpacity
                    key={idx}
                    style={[styles.dayChip, isSelected && styles.dayChipActive]}
                    onPress={() => setSelectedDate(day)}
                  >
                    <Text style={[styles.dayLabel, isSelected && styles.dayLabelActive]}>
                      {formatDate(day)}
                    </Text>
                    <Text style={[styles.dateLabel, isSelected && styles.dateLabelActive]}>
                      {day.getDate()}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}
      </View>

      <View style={styles.divider} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {filteredDiscoveryEvents.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No events scheduled for this day</Text>
          </View>
        ) : (
          filteredDiscoveryEvents.map((event) => {
            const isSaved = isEventSaved(event.id);
            return (
              <View key={event.id} style={styles.eventCard}>
                <View style={styles.eventCardBody}>
                  <View style={styles.eventInfo}>
                    <Text style={styles.eventTitle}>{event.title}</Text>
                    <Text style={styles.eventMeta}>{event.organizer} • {event.category}</Text>
                    <View style={styles.timeRow}>
                      <Text style={styles.timeText}>{event.time}</Text>
                      <Text style={styles.locationText}>{event.location}</Text>
                    </View>
                  </View>
                  {isAdmin ? (
                    <View style={[styles.statusBadgeSmall, { backgroundColor: (STATUS_COLORS[event.approvalStatus] || STATUS_COLORS.Pending).bg }]}>
                      <Text style={[styles.statusTextSmall, { color: (STATUS_COLORS[event.approvalStatus] || STATUS_COLORS.Pending).text }]}>
                        {event.approvalStatus}
                      </Text>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={styles.saveBtn}
                      onPress={() => toggleSaved(event.id)}
                    >
                      <Bookmark 
                        size={22} 
                        color={isSaved ? "#745296" : "#888"} 
                        fill={isSaved ? "#745296" : "transparent"} 
                      />
                    </TouchableOpacity>
                  )}
                </View>
                <View style={styles.eventFooter}>
                  <TouchableOpacity
                    style={styles.moreInfoBtn}
                    onPress={() => handleEventPress(event)}
                  >
                    <Text style={styles.moreInfoBtnText}>
                      {isAdmin && event.approvalStatus === 'Pending' ? 'Review Event' : 'More Information'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </>
  );

  const renderManagementView = () => (
    <>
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
          <Text style={styles.headerTitleCenter}>Management</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {isInternalOrganizer ? (
              <TouchableOpacity 
                style={styles.addBtnSmall}
                onPress={() => {
                  setIsEditMode(false);
                  setSelectedEvent('');
                  router.push('/create-event');
                }}
              >
                <Plus size={20} color="#fff" />
              </TouchableOpacity>
            ) : (
              <View style={{ width: 40 }} />
            )}
          </View>
        </View>

        <View style={styles.filterRowOrg}>
          {FILTERS.map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.filterChipOrg, orgActiveFilter === f && styles.filterChipActiveOrg]}
              onPress={() => setOrgActiveFilter(f)}
            >
              <Text style={[styles.filterTextOrg, orgActiveFilter === f && styles.filterTextActiveOrg]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.divider} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {filteredOrgEvents.length === 0 && (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No {orgActiveFilter.toLowerCase()} events</Text>
          </View>
        )}

        {filteredOrgEvents.map((event) => {
          const statusStyle = STATUS_COLORS[event.approvalStatus] || STATUS_COLORS.Pending;
          return (
            <View key={event.id} style={styles.eventCardOrg}>
              <View style={styles.cardHeaderOrg}>
                <Text style={styles.cardTitleOrg}>{event.title}</Text>
                <View style={styles.cardDetailsOrg}>
                  <View style={styles.detailItemOrg}>
                    <Calendar size={14} color="#888" />
                    <Text style={styles.detailTextOrg}>{event.date}</Text>
                  </View>
                  <View style={styles.detailItemOrg}>
                    <Tag size={14} color="#888" />
                    <Text style={styles.detailTextOrg}>{event.category}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.cardFooterOrg}>
                <View style={[styles.statusContainerOrg, { backgroundColor: statusStyle.bg }]}>
                  <View style={[styles.statusDotOrg, { backgroundColor: statusStyle.dot }]} />
                  <Text style={[styles.statusTextOrg, { color: statusStyle.text }]}>
                    {event.approvalStatus}
                  </Text>
                </View>

                {event.approvalStatus === 'Rejected' ? (
                  <TouchableOpacity
                    style={styles.reasonBtnOrg}
                    onPress={() => showRejectionReason(event)}
                  >
                    <Text style={styles.reasonBtnTextOrg}>Reason</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={styles.viewBtnOrg}
                    onPress={() => handleEventPress(event)}
                  >
                    <Text style={styles.viewBtnTextOrg}>View</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>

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
                <View style={styles.modalHeaderModal}>
                  <Text style={styles.modalTitleModal}>Reason for Rejection</Text>
                  <TouchableOpacity onPress={() => setRejectionModalVisible(false)}>
                    <X size={24} color="#333" />
                  </TouchableOpacity>
                </View>
                
                <View style={styles.reasonContainerModal}>
                  <Text style={styles.reasonDescriptionModal}>
                    {selectedEventForReason?.rejectionReason || 'No specific reason provided by the administrator.'}
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.okBtnModal}
                  onPress={() => setRejectionModalVisible(false)}
                >
                  <Text style={styles.okBtnTextModal}>Ok</Text>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <LinearGradient colors={['#f0ebf5', '#e3ecf9']} style={styles.gradient}>
        <SafeAreaView style={styles.safeArea} edges={['top']}>
          {viewMode === 'Management' ? renderManagementView() : renderDiscoveryView()}
        </SafeAreaView>
      </LinearGradient>
      <BottomTabNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  gradient: { flex: 1 },
  safeArea: { flex: 1 },
  header: { paddingBottom: 10 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    height: 50,
  },
  menuBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  menuIcon: { width: 24, height: 24, tintColor: '#333' },
  headerTitleCenter: { fontSize: 18, fontWeight: '800', color: '#333' },
  modeSwitchBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff', borderRadius: 10 },
  addBtnSmall: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#745296', alignItems: 'center', justifyContent: 'center' },
  filterRow: { flexDirection: 'row', paddingHorizontal: 20, marginVertical: 15, gap: 10 },
  filterChip: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1, borderColor: '#eee' },
  filterChipActive: { backgroundColor: '#745296', borderColor: '#745296' },
  filterText: { fontSize: 14, fontWeight: '600', color: '#666' },
  filterTextActive: { color: '#fff' },
  categoryStrip: { paddingLeft: 20, marginBottom: 15 },
  categoryChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, backgroundColor: '#fff', marginRight: 10, borderWidth: 1, borderColor: '#eee' },
  categoryChipActive: { backgroundColor: '#f0ebf5', borderColor: '#745296' },
  categoryText: { fontSize: 13, fontWeight: '600', color: '#666' },
  categoryTextActive: { color: '#745296' },
  calendarStrip: { paddingLeft: 20, paddingBottom: 10 },
  dayChip: { width: 60, height: 75, borderRadius: 15, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', marginRight: 10, borderWidth: 1, borderColor: '#eee' },
  dayChipActive: { backgroundColor: '#745296', borderColor: '#745296' },
  dayLabel: { fontSize: 12, color: '#999', marginBottom: 5 },
  dayLabelActive: { color: '#fff', opacity: 0.8 },
  dateLabel: { fontSize: 18, fontWeight: '800', color: '#333' },
  dateLabelActive: { color: '#fff' },
  divider: { height: 1, backgroundColor: '#eee', marginHorizontal: 20 },
  scrollContent: { padding: 20, paddingBottom: 100 },
  eventCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    marginBottom: 16,
    padding: 16,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8 },
      android: { elevation: 3 },
    }),
  },
  eventCardBody: { flexDirection: 'row', justifyContent: 'space-between' },
  eventInfo: { flex: 1 },
  eventTitle: { fontSize: 17, fontWeight: '700', color: '#333', marginBottom: 4 },
  eventMeta: { fontSize: 13, color: '#888', marginBottom: 10 },
  timeRow: { flexDirection: 'row', gap: 15 },
  timeText: { fontSize: 13, color: '#745296', fontWeight: '600' },
  locationText: { fontSize: 13, color: '#666' },
  saveBtn: { padding: 5 },
  eventFooter: { marginTop: 15, paddingTop: 15, borderTopWidth: 1, borderTopColor: '#f0f0f0' },
  moreInfoBtn: { backgroundColor: '#f8f9fb', paddingVertical: 10, borderRadius: 12, alignItems: 'center' },
  moreInfoBtnText: { color: '#745296', fontSize: 14, fontWeight: '700' },
  statusBadgeSmall: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  statusTextSmall: {
    fontSize: 12,
    fontWeight: '700',
  },
  emptyContainer: { alignItems: 'center', marginTop: 40 },
  emptyText: { fontSize: 15, color: '#999' },

  // Management Styles
  filterRowOrg: { flexDirection: 'row', paddingHorizontal: 20, marginTop: 15, gap: 8 },
  filterChipOrg: { flex: 1, paddingVertical: 10, borderRadius: 12, backgroundColor: '#fff', alignItems: 'center', borderWidth: 1, borderColor: '#eee' },
  filterChipActiveOrg: { backgroundColor: '#f0ebf5', borderColor: '#745296' },
  filterTextOrg: { fontSize: 13, fontWeight: '600', color: '#666' },
  filterTextActiveOrg: { color: '#745296' },
  eventCardOrg: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#eee' },
  cardHeaderOrg: { marginBottom: 15 },
  cardTitleOrg: { fontSize: 16, fontWeight: '700', color: '#333', marginBottom: 8 },
  cardDetailsOrg: { flexDirection: 'row', gap: 15 },
  detailItemOrg: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  detailTextOrg: { fontSize: 12, color: '#888' },
  cardFooterOrg: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 15, borderTopWidth: 1, borderTopColor: '#f0f0f0' },
  statusContainerOrg: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, gap: 6 },
  statusDotOrg: { width: 8, height: 8, borderRadius: 4 },
  statusTextOrg: { fontSize: 12, fontWeight: '700' },
  viewBtnOrg: { backgroundColor: '#745296', paddingHorizontal: 20, paddingVertical: 8, borderRadius: 10 },
  viewBtnTextOrg: { color: '#fff', fontSize: 13, fontWeight: '700' },
  reasonBtnOrg: { backgroundColor: '#ffebee', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 10 },
  reasonBtnTextOrg: { color: '#c62828', fontSize: 13, fontWeight: '700' },

  // Modal Styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', borderRadius: 24, padding: 24 },
  modalHeaderModal: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitleModal: { fontSize: 20, fontWeight: '800', color: '#333' },
  reasonContainerModal: { backgroundColor: '#f9f9f9', padding: 16, borderRadius: 16, marginBottom: 24 },
  reasonDescriptionModal: { fontSize: 14, color: '#555', lineHeight: 22 },
  okBtnModal: { backgroundColor: '#745296', paddingVertical: 14, borderRadius: 16, alignItems: 'center' },
  okBtnTextModal: { color: '#fff', fontSize: 15, fontWeight: '800' },
});
