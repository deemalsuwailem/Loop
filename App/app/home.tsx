import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';

import BottomTabNav from '../components/BottomTabNav';
import { useAppState } from '../store/app-state';
import { getDisplayName } from '../store/global-state';
import { API_HOST } from '../services/api';
import { useState, useEffect } from 'react';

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

const CATEGORIES = [
  { label: 'Computer', icon: require('../assets/images/home1.png'), color: '#745296' },
  { label: 'Engineering', icon: require('../assets/images/home2.png'), color: '#527196' },
  { label: 'Business', icon: require('../assets/images/home3.png'), color: '#965252' },
  { label: 'Science', icon: require('../assets/images/home4.png'), color: '#529671' },
  { label: 'Art', icon: require('../assets/images/home5.png'), color: '#968552' },
  { label: 'Health', icon: require('../assets/images/home6.png'), color: '#96527b' },
];

export default function Home() {
  const { events, refreshEvents, setSelectedEvent } = useAppState();
  const [whatsNewIndex, setWhatsNewIndex] = useState(0);

  useEffect(() => {
    refreshEvents();
  }, []);

  const displayName = getDisplayName() || 'Student';

  // 1. What's New: approved events sorted by newest created (id descending)
  const approvedEvents = events.filter(e => e.approvalStatus === 'Approved');
  const whatsNewEvents = [...approvedEvents]
    .sort((a, b) => b.id.localeCompare(a.id))
    .slice(0, 5);

  const activeWhatsNewEvent = whatsNewEvents[whatsNewIndex];

  // 2. Recommended: next 3 approved events chronologically (excluding active carousel event to prevent duplicates)
  const todayStr = new Date().toISOString().split('T')[0];
  const upcomingApproved = approvedEvents
    .filter(e => e.dateRaw >= todayStr && (!activeWhatsNewEvent || e.id !== activeWhatsNewEvent.id))
    .sort((a, b) => a.dateRaw.localeCompare(b.dateRaw));

  const pastApproved = approvedEvents.filter(e => e.dateRaw < todayStr && (!activeWhatsNewEvent || e.id !== activeWhatsNewEvent.id));
  const recommendedEvents = [...upcomingApproved, ...pastApproved].slice(0, 3);

  const handlePrev = () => {
    if (whatsNewEvents.length === 0) return;
    setWhatsNewIndex((prev) => (prev === 0 ? whatsNewEvents.length - 1 : prev - 1));
  };

  const handleNext = () => {
    if (whatsNewEvents.length === 0) return;
    setWhatsNewIndex((prev) => (prev === whatsNewEvents.length - 1 ? 0 : prev + 1));
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <LinearGradient colors={['#f0ebf5', '#e3ecf9']} style={styles.gradient}>
        <SafeAreaView style={styles.safeArea} edges={['top']}>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

            <View style={styles.header}>
              <View style={styles.topBar}>
                <TouchableOpacity
                  onPress={() => router.push('/menu')}
                  style={styles.iconBtn}
                >
                  <Image
                    source={require('../assets/images/menu.png')}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
                <TouchableOpacity style={styles.iconBtn}>
                  <Image
                    source={require('../assets/images/search.png')}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              </View>
              <View style={styles.greeting}>
                <Text style={styles.welcomeText}>Welcome</Text>
                <Text style={styles.nameText}>{displayName.toUpperCase()}</Text>
              </View>
              <View style={styles.divider} />
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>What's New?</Text>
              {whatsNewEvents.length === 0 ? (
                <View style={[styles.mainCard, { padding: 24, backgroundColor: '#fff', alignItems: 'center' }]}>
                  <Text style={{ color: '#888', fontWeight: '600' }}>No new approved events yet</Text>
                </View>
              ) : (
                <View style={styles.carouselContainer}>
                  {whatsNewEvents.length > 1 && (
                    <TouchableOpacity style={[styles.navArrow, styles.leftArrow]} onPress={handlePrev}>
                      <Image
                        source={require('../assets/images/arrow-left.png')}
                        resizeMode="contain"
                      />
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={() => {
                      setSelectedEvent(activeWhatsNewEvent.id);
                      router.push('/event-detail');
                    }}
                    style={styles.mainCard}
                  >
                    <View style={styles.cardImagePlaceholder}>
                      {activeWhatsNewEvent.imageUrl ? (
                        <Image
                          source={{ uri: getImageUrl(activeWhatsNewEvent.imageUrl) }}
                          style={styles.fill}
                          resizeMode="cover"
                        />
                      ) : (
                        <LinearGradient
                          colors={['#745296', '#9a7abf']}
                          style={styles.cardGradient}
                        >
                          <Text style={styles.placeholderLetter}>{activeWhatsNewEvent.category.charAt(0)}</Text>
                        </LinearGradient>
                      )}
                    </View>
                    <View style={styles.cardInfo}>
                      <Text style={styles.cardTitle}>{activeWhatsNewEvent.title}</Text>
                      <Text style={styles.cardLocation}>📍 {activeWhatsNewEvent.building || activeWhatsNewEvent.location}</Text>
                    </View>
                  </TouchableOpacity>

                  {whatsNewEvents.length > 1 && (
                    <TouchableOpacity style={[styles.navArrow, styles.rightArrow]} onPress={handleNext}>
                      <Image
                        source={require('../assets/images/arrow-right.png')}
                        resizeMode="contain"
                      />
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Recommended for You</Text>
              {recommendedEvents.length === 0 ? (
                <View style={[styles.smallCard, { padding: 16, width: '100%', justifyContent: 'center' }]}>
                  <Text style={{ color: '#888', fontWeight: '600' }}>No recommended events yet</Text>
                </View>
              ) : (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.horizontalScroll}
                >
                  {recommendedEvents.map((item) => (
                    <TouchableOpacity
                      key={item.id}
                      style={styles.smallCard}
                      onPress={() => {
                        setSelectedEvent(item.id);
                        router.push('/event-detail');
                      }}
                    >
                      <View style={styles.smallCardImg}>
                        {item.imageUrl ? (
                          <Image
                            source={{ uri: getImageUrl(item.imageUrl) }}
                            style={styles.fill}
                            resizeMode="cover"
                          />
                        ) : (
                          <LinearGradient
                            colors={['#e3ecf9', '#cfd9e8']}
                            style={styles.fill}
                          />
                        )}
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.smallCardTitle} numberOfLines={1}>{item.title}</Text>
                        <Text style={[styles.smallCardTitle, { fontSize: 11, color: '#666', marginTop: 2, fontWeight: '500', marginLeft: 12 }]} numberOfLines={1}>
                          {item.date} · {item.time}
                        </Text>
                      </View>
                      <Image
                        source={require('../assets/images/arrow.png')}
                        style={styles.smallCardArrow}
                        resizeMode="contain"
                      />
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
            </View>

            <View style={[styles.section, { marginTop: 12, marginBottom: 100 }]}>
              <Text style={styles.sectionTitle}>Explore Categories</Text>
              <View style={styles.categoriesGrid}>
                {CATEGORIES.map((cat, idx) => (
                  <TouchableOpacity
                    key={idx}
                    style={styles.categoryItem}
                    onPress={() => {
                      router.push({
                        pathname: '/events',
                        params: { category: cat.label }
                      });
                    }}
                  >
                    <View style={styles.categoryIconWrapper}>
                      <View style={[styles.iconBg, { backgroundColor: cat.color + '20' }]} />
                      <Image
                        source={cat.icon}
                        style={{ width: 40, height: 40 }}
                        resizeMode="contain"
                      />
                    </View>
                    <Text style={styles.categoryLabel}>{cat.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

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
  scrollContent: {
    paddingBottom: 20,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 10,
    marginBottom: 20,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  iconBtn: {
    padding: 4,
  },
  greeting: {
    marginBottom: 16,
  },
  welcomeText: {
    fontSize: 16,
    color: '#848484',
    fontWeight: '500',
  },
  nameText: {
    fontSize: 32,
    color: '#333',
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 10,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(116,82,150,0.15)',
    width: '100%',
  },
  section: {
    paddingHorizontal: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginBottom: 16,
  },
  carouselContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  navArrow: {
    position: 'absolute',
    zIndex: 10,
    top: '40%',
    padding: 10,
  },
  leftArrow: {
    left: -30,
  },
  rightArrow: {
    right: -30,
  },
  mainCard: {
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.08,
        shadowRadius: 20,
      },
      android: {
      },
    }),
  },
  cardImagePlaceholder: {
    height: 160,
    backgroundColor: '#745296',
    borderRadius: 12,
    overflow: 'hidden',
  },
  cardGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderLetter: {
    color: '#fff',
    fontSize: 48,
    fontWeight: '800',
  },
  cardInfo: {
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333333',
    lineHeight: 20,
    letterSpacing: 0.1,
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardLocation: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666666',
    lineHeight: 20,
    letterSpacing: 0.1,
  },
  horizontalScroll: {
    paddingRight: 24,
    paddingVertical: 2,
    paddingLeft: 4,
  },
  smallCard: {
    width: 275,
    backgroundColor: '#fff',
    borderRadius: 20,
    marginRight: 16,
    padding: 8,
    flexDirection: 'row',
    alignItems: 'center',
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
    marginVertical: 4,
  },
  smallCardImg: {
    width: 60,
    height: 60,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#e3ecf9',
  },
  fill: {
    flex: 1,
  },
  smallCardBottom: {
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  smallCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333',
    marginLeft: 12,
    marginRight: 16,
  },
  smallCardArrow: {
    width: 20,
    height: 20,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  categoryItem: {
    width: '30%',
    alignItems: 'center',
    marginBottom: 20,
  },
  categoryIconWrapper: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    position: 'relative',
  },
  iconBg: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 20,
  },
  categoryLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    textAlign: 'center',
  },
});
