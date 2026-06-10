import React, { useRef, useState, useEffect } from 'react';
import { useLocalSearchParams } from 'expo-router';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  TouchableOpacity,
  Modal,
  TouchableWithoutFeedback,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { MapPin, Calendar, Clock, Navigation, X } from 'lucide-react-native';

import BottomTabNav from '../components/BottomTabNav';
import { BUILDINGS } from '../store/data';
import { useAppState } from '../store/app-state';
import * as GlobalState from '../store/global-state';

const INITIAL_REGION = {
  latitude: 26.3945,
  longitude: 50.1925,
  latitudeDelta: 0.012,
  longitudeDelta: 0.012,
};

export default function MapScreen() {
  const { building } = useLocalSearchParams<{ building?: string }>();
  const { events, selectedOrganizerId } = useAppState();
  const mapRef = useRef<MapView>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedCoords, setSelectedCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [selectedBuilding, setSelectedBuilding] = useState<string>('');

  useEffect(() => {
    if (building) {
      const coords = getBuildingCoords(building);
      setSelectedCoords(coords);
      setSelectedBuilding(building);
      setModalVisible(true);
      
      const timer = setTimeout(() => {
        centerOnLocation(coords.latitude, coords.longitude);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [building]);

  const getBuildingCoords = (buildingName: string) => {
    if (buildingName.includes('A11') || buildingName.includes('CCSIT')) return BUILDINGS[0].coordinates;
    if (buildingName.includes('Engineering') || buildingName.includes('B3')) return BUILDINGS[1].coordinates;
    if (buildingName.includes('Auditorium') || buildingName.includes('Building C')) return BUILDINGS[2].coordinates;
    if (buildingName.includes('Business')) return BUILDINGS[4].coordinates;
    return BUILDINGS[0].coordinates;
  };

  const centerOnLocation = (latitude: number, longitude: number) => {
    mapRef.current?.animateToRegion(
      {
        latitude,
        longitude,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      },
      1000
    );
  };

  const openNavigation = (app: 'google' | 'apple' | 'waze') => {
    if (!selectedCoords) return;
    
    const { latitude, longitude } = selectedCoords;
    let url = '';

    switch (app) {
      case 'google':
        url = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
        break;
      case 'apple':
        url = `http://maps.apple.com/?daddr=${latitude},${longitude}`;
        break;
      case 'waze':
        url = `https://waze.com/ul?ll=${latitude},${longitude}&navigate=yes`;
        break;
    }

    Linking.openURL(url).catch(err => {});
    setModalVisible(false);
  };

  const role = GlobalState.getUserRole();
  let mapEvents = events.filter(e => e.approvalStatus === 'Approved');
  
  if (role === 'ORGANIZER' || role === 'EXTERNAL_ORGANIZER') {
    mapEvents = events.filter(e => e.organizerId === selectedOrganizerId);
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <LinearGradient colors={['#f0ebf5', '#e3ecf9']} style={styles.gradient}>
        <SafeAreaView style={styles.safeArea} edges={['top']}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Campus Map</Text>
          </View>
          <View style={styles.divider} />

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <View style={styles.mapCard}>
              <MapView
                ref={mapRef}
                style={styles.map}
                provider={PROVIDER_GOOGLE}
                initialRegion={INITIAL_REGION}
              >
                {mapEvents.map((event, index) => {
                  const coords = getBuildingCoords(event.building || event.location);
                  return (
                    <Marker
                      key={`event-${event.id}-${index}`}
                      coordinate={coords}
                      title={event.title}
                      description={`${event.date} at ${event.time}`}
                      pinColor="#745296"
                    />
                  );
                })}
              </MapView>
            </View>

            <Text style={styles.sectionTitle}>Upcoming Events</Text>

            {mapEvents.map((event) => (
              <View key={event.id} style={styles.eventCard}>
                <View style={styles.eventInfo}>
                  <Text style={styles.eventTitle}>{event.title}</Text>
                  
                  <View style={styles.eventDetailRow}>
                    <MapPin size={14} color="#745296" />
                    <Text style={styles.eventDetailText}>{event.building || event.location}</Text>
                  </View>
                  
                  <View style={styles.eventDetailRow}>
                    <Calendar size={14} color="#745296" />
                    <Text style={styles.eventDetailText}>{event.date}</Text>
                  </View>
                  
                  <View style={styles.eventDetailRow}>
                    <Clock size={14} color="#745296" />
                    <Text style={styles.eventDetailText}>{event.time}</Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.directionsBtn}
                  onPress={() => {
                    const coords = getBuildingCoords(event.building || event.location);
                    setSelectedCoords(coords);
                    setSelectedBuilding(event.building || event.location);
                    setModalVisible(true);
                    centerOnLocation(coords.latitude, coords.longitude);
                  }}
                >
                  <Navigation size={18} color="#fff" />
                  <Text style={styles.directionsBtnText}>Directions</Text>
                </TouchableOpacity>
              </View>
            ))}

            <View style={{ height: 100 }} />
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>

      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Choose Navigation App</Text>
                  <TouchableOpacity onPress={() => setModalVisible(false)}>
                    <X size={24} color="#333" />
                  </TouchableOpacity>
                </View>
                <Text style={styles.modalSubtitle}>Navigating to {selectedBuilding}</Text>

                <TouchableOpacity 
                  style={styles.navOption} 
                  onPress={() => openNavigation('google')}
                >
                  <View style={[styles.navIconContainer, { backgroundColor: '#4285F4' }]}>
                    <Text style={styles.navIconText}>G</Text>
                  </View>
                  <Text style={styles.navOptionText}>Google Maps</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.navOption} 
                  onPress={() => openNavigation('apple')}
                >
                  <View style={[styles.navIconContainer, { backgroundColor: '#000' }]}>
                    <Text style={styles.navIconText}>A</Text>
                  </View>
                  <Text style={styles.navOptionText}>Apple Maps</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.navOption} 
                  onPress={() => openNavigation('waze')}
                >
                  <View style={[styles.navIconContainer, { backgroundColor: '#33CCFF' }]}>
                    <Text style={styles.navIconText}>W</Text>
                  </View>
                  <Text style={styles.navOptionText}>Waze</Text>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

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
    paddingBottom: 15,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#333',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(116,82,150,0.15)',
    marginHorizontal: 24,
    marginBottom: 16,
  },
  scrollContent: {
    paddingHorizontal: 24,
  },
  mapCard: {
    height: 350,
    borderRadius: 24,
    overflow: 'hidden',
    marginBottom: 24,
    backgroundColor: '#fff',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#333',
    marginBottom: 16,
  },
  eventCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  eventInfo: {
    flex: 1,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 8,
  },
  eventDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  eventDetailText: {
    fontSize: 13,
    color: '#666',
    marginLeft: 6,
    fontWeight: '500',
  },
  directionsBtn: {
    backgroundColor: '#745296',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    marginLeft: 10,
  },
  directionsBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 24,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#333',
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 24,
    fontWeight: '500',
  },
  navOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  navIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  navIconText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
  },
  navOptionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
});
