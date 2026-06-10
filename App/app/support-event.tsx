import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Platform,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

import { useAppState } from '../store/app-state';

export default function SupportEvent() {
  const { selectedEventId, events, fundEvent } = useAppState();
  const event = events.find(e => e.id === selectedEventId);
  const [amount, setAmount] = useState('');
  const [selectedChip, setSelectedChip] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const CHIPS = ['50$', '100$', '250$', 'Other'];

  const handleChipPress = (chip: string) => {
    setSelectedChip(chip);
    if (chip !== 'Other') {
      setAmount(chip.replace('$', ''));
    } else {
      setAmount('');
    }
  };

  const handleConfirm = async () => {
    if (!event || !amount || isNaN(Number(amount)) || isSubmitting) return;
    try {
      setIsSubmitting(true);
      await fundEvent(event.id, Number(amount));
      router.push({
        pathname: '/thank-you-support',
        params: { contribution: amount }
      });
    } catch {
      // Handled globally
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!event) return null;

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <LinearGradient colors={['#f0ebf5', '#e3ecf9']} style={styles.gradient}>
        <SafeAreaView style={styles.safeArea} edges={['top']}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <Image source={require('../assets/images/arrow-back.png')} style={{ width: 24, height: 24, tintColor: '#745296' }} resizeMode="contain" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Support this Event</Text>
            <View style={{ width: 24 }} />
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.amountCard}>
              <Text style={styles.label}>Enter Contribution Amount</Text>
              <View style={styles.inputWrapper}>
                <Text style={styles.currencySymbol}>$</Text>
                <TextInput
                  style={styles.amountInput}
                  keyboardType="numeric"
                  placeholder="0.00"
                  value={amount}
                  onChangeText={setAmount}
                  placeholderTextColor="#bbb"
                />
              </View>

              <View style={styles.chipsRow}>
                {CHIPS.map((chip) => (
                  <TouchableOpacity
                    key={chip}
                    style={[styles.chip, selectedChip === chip && styles.activeChip]}
                    onPress={() => handleChipPress(chip)}
                  >
                    <Text style={[styles.chipText, selectedChip === chip && styles.activeChipText]}>{chip}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.infoSection}>
              <Text style={styles.infoTitle}>About Sponsorship</Text>
              <Text style={styles.infoText}>
                Your support helps us make the {event.title} a reality. Contributions go directly towards venue costs, equipment, and providing a better experience for IAU students.
              </Text>
              <Text style={styles.infoText}>
                As a sponsor, you'll receive a formal receipt and your organization will be recognized during the event.
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.confirmBtn, isSubmitting && { opacity: 0.7 }]}
              onPress={handleConfirm}
              disabled={isSubmitting}
            >
              <Text style={styles.confirmBtnText}>
                {isSubmitting ? 'Processing...' : 'Confirm Contribution'}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0ebf5' },
  gradient: { flex: 1 },
  safeArea: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 10,
    paddingBottom: 15,
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#333' },
  scrollContent: { paddingHorizontal: 24, paddingTop: 30 },
  amountCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    marginBottom: 32,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12 },
      android: { elevation: 6 },
    }),
  },
  label: { fontSize: 14, color: '#666', fontWeight: '600', marginBottom: 20 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: '#745296',
    paddingBottom: 8,
    marginBottom: 24,
  },
  currencySymbol: { fontSize: 32, fontWeight: '700', color: '#333', marginRight: 8 },
  amountInput: { flex: 1, fontSize: 32, fontWeight: '700', color: '#333' },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#F2F2F7',
    minWidth: 70,
    alignItems: 'center',
  },
  activeChip: { backgroundColor: '#745296' },
  chipText: { fontSize: 14, fontWeight: '600', color: '#666' },
  activeChipText: { color: '#fff' },
  infoSection: { marginBottom: 40 },
  infoTitle: { fontSize: 18, fontWeight: '700', color: '#333', marginBottom: 12 },
  infoText: { fontSize: 14, color: '#555', lineHeight: 22, marginBottom: 16 },
  confirmBtn: {
    height: 54,
    backgroundColor: '#745296',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  confirmBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
