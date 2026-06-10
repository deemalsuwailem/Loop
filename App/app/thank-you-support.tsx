import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

import { useAppState } from '../store/app-state';

export default function ThankYouSupport() {
  const { selectedEventId, events } = useAppState();
  const { contribution } = useLocalSearchParams();
  const event = events.find(e => e.id === selectedEventId);

  if (!event) return null;

  const currentReceived = event.fundingReceived || 0;
  const goal = event.fundingGoal || 1000;
  const percent = Math.round((currentReceived / goal) * 100);

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <LinearGradient colors={['#f0ebf5', '#e3ecf9']} style={styles.gradient}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.content}>
            <View style={styles.successIconContainer}>
              <View style={styles.successCircle}>
                <Text style={{ fontSize: 48 }}>✅</Text>
              </View>
            </View>

            <Text style={styles.thankYouTitle}>Thank You!</Text>
            <Text style={styles.thankYouSubTitle}>Thank you for your support!</Text>

            <View style={styles.detailsCard}>
              <View style={styles.row}>
                <Text style={styles.label}>Contribution:</Text>
                <Text style={styles.value}>${contribution}</Text>
              </View>

              <View style={styles.divider} />

              <View style={styles.fundingStatus}>
                <View style={styles.fundingHeader}>
                  <Text style={styles.fundingLabel}>Event Funding Status</Text>
                  <Text style={styles.percentText}>{percent}% reached</Text>
                </View>
                <View style={styles.progressBarContainer}>
                  <View style={[styles.progressBarFill, { width: `${Math.min(100, percent)}%` }]} />
                </View>
                <Text style={styles.fundingMeta}>${currentReceived} raised of ${goal} goal</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.receiptBtn} onPress={() => {}}>
              <Image 
                source={require('../assets/images/menu/logout.png')} // Reusing an icon for placeholder
                style={styles.receiptIcon} 
                resizeMode="contain" 
              />
              <Text style={styles.receiptBtnText}>Download Receipt</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.homeBtn} onPress={() => router.replace('/home')}>
              <Text style={styles.homeBtnText}>Back to Home</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0ebf5' },
  gradient: { flex: 1 },
  safeArea: { flex: 1 },
  content: { flex: 1, paddingHorizontal: 32, alignItems: 'center', justifyContent: 'center' },
  successIconContainer: { marginBottom: 24 },
  successCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12 },
      android: { elevation: 8 },
    }),
  },
  thankYouTitle: { fontSize: 32, fontWeight: '800', color: '#333', marginBottom: 8 },
  thankYouSubTitle: { fontSize: 18, fontWeight: '600', color: '#745296', marginBottom: 40, textAlign: 'center' },
  detailsCard: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    marginBottom: 40,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 15 },
      android: { elevation: 4 },
    }),
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  label: { fontSize: 16, color: '#666', fontWeight: '500' },
  value: { fontSize: 24, fontWeight: '800', color: '#333' },
  divider: { height: 1, backgroundColor: '#F2F2F7', marginVertical: 16 },
  fundingStatus: { marginTop: 8 },
  fundingHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  fundingLabel: { fontSize: 14, fontWeight: '700', color: '#333' },
  percentText: { fontSize: 14, fontWeight: '700', color: '#745296' },
  progressBarContainer: { height: 10, backgroundColor: '#F2F2F7', borderRadius: 5, overflow: 'hidden', marginBottom: 8 },
  progressBarFill: { height: '100%', backgroundColor: '#745296', borderRadius: 5 },
  fundingMeta: { fontSize: 12, color: '#888', fontWeight: '500' },
  receiptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#745296',
    borderRadius: 14,
    paddingHorizontal: 24,
    paddingVertical: 14,
    marginBottom: 16,
    width: '100%',
    justifyContent: 'center',
  },
  receiptIcon: { width: 20, height: 20, marginRight: 10, tintColor: '#745296' },
  receiptBtnText: { color: '#745296', fontSize: 16, fontWeight: '700' },
  homeBtn: {
    width: '100%',
    height: 54,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#745296',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  homeBtnText: { color: '#745296', fontSize: 16, fontWeight: '700' },
});
