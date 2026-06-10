import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const CATEGORIES = [
  'Business & Management',
  'Technology & IT',
  'Creative Arts & Design',
  'Health & Wellness',
  'Language & Communication',
  'Finance & Accounting',
  'Engineering & Tech',
  'Science & Research',
  'Education & Teaching',
  'Marketing & Sales',
  'Legal & Social Services',
];

export default function Category() {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const toggleCategory = (category: string) => {
    if (selectedCategories.includes(category)) {
      setSelectedCategories(selectedCategories.filter((c) => c !== category));
    } else if (selectedCategories.length < 5) {
      setSelectedCategories([...selectedCategories, category]);
    }
  };

  const isContinueEnabled = selectedCategories.length > 0;

  return (
    <LinearGradient colors={['#f0ebf5', '#e3ecf9']} style={styles.gradient}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <StatusBar style="dark" />

        {/* Header Navigation */}
        <View style={styles.navBar}>
          <TouchableOpacity
            onPress={() => router.push('/signin')}
            style={styles.backRow}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="arrow-back" size={24} color="#745296" />
            <Text style={styles.backText}>Back to Login</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Logo Card */}
          <View style={styles.logoCard}>
            <Image
              source={require('../assets/images/loop_logo_2.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>

          {/* Titles */}
          <Text style={styles.heading}>Customize your experience</Text>
          <Text style={styles.subHeading}>Choose up to 5 categories</Text>

          {/* Categories Grid — wrapping rows with manual margin */}
          <View style={styles.chipsContainer}>
            {CATEGORIES.map((category) => {
              const isSelected = selectedCategories.includes(category);
              return (
                <TouchableOpacity
                  key={category}
                  onPress={() => toggleCategory(category)}
                  activeOpacity={0.7}
                  style={[
                    styles.chip,
                    isSelected ? styles.chipSelected : styles.chipUnselected,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      isSelected ? styles.chipTextSelected : styles.chipTextUnselected,
                    ]}
                  >
                    {category}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.countText}>Selected: {selectedCategories.length}/5</Text>

            <TouchableOpacity
              onPress={() => router.push('/home')}
              disabled={!isContinueEnabled}
              activeOpacity={0.8}
              style={[
                styles.continueBtn,
                isContinueEnabled ? styles.continueBtnActive : styles.continueBtnDisabled,
              ]}
            >
              <Text
                style={[
                  styles.continueBtnText,
                  isContinueEnabled
                    ? styles.continueBtnTextActive
                    : styles.continueBtnTextDisabled,
                ]}
              >
                Continue
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  navBar: {
    paddingHorizontal: 32,
    paddingTop: 16,
    paddingBottom: 8,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backText: {
    color: '#745296',
    fontSize: 15,
    fontWeight: '500',
    marginLeft: 8,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 48,
  },
  logoCard: {
    width: 277,
    height: 119,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    marginBottom: 24,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  logoImage: {
    width: '80%',
    height: '60%',
  },
  heading: {
    color: '#333333',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
    letterSpacing: -0.3,
    paddingHorizontal: 24,
  },
  subHeading: {
    color: 'rgba(132,132,132,0.85)',
    fontSize: 15,
    fontStyle: 'italic',
    marginBottom: 24,
    textAlign: 'center',
  },
  // Use flexWrap with manual margin on chips instead of `gap`
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    // Compensate for chip's marginHorizontal
    marginHorizontal: -6,
  },
  chip: {
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    // Manual gap using margins (compatible with all RN versions)
    marginHorizontal: 5,
    marginVertical: 5,
  },
  chipSelected: {
    backgroundColor: '#745296',
    borderColor: '#745296',
  },
  chipUnselected: {
    backgroundColor: '#ffffff',
    borderColor: '#d0d0d0',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500',
  },
  chipTextSelected: {
    color: '#ffffff',
  },
  chipTextUnselected: {
    color: '#333333',
  },
  footer: {
    marginTop: 28,
    width: '100%',
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  countText: {
    color: 'rgba(132,132,132,0.85)',
    fontSize: 14,
    fontStyle: 'italic',
    marginBottom: 16,
  },
  continueBtn: {
    width: '100%',
    height: 54,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueBtnActive: {
    backgroundColor: '#745296',
    ...Platform.select({
      ios: {
        shadowColor: '#745296',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  continueBtnDisabled: {
    backgroundColor: '#d0d0d0',
  },
  continueBtnText: {
    fontSize: 16,
    fontWeight: '700',
  },
  continueBtnTextActive: {
    color: '#ffffff',
  },
  continueBtnTextDisabled: {
    color: '#aaaaaa',
  },
});
