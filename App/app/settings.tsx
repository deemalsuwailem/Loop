import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  ScrollView,
  Switch,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

export default function Settings() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      {/* Close Button */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.closeBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Image
            source={require('../assets/images/menu/x-2.png')}
            style={{ width: 24, height: 24 }}
            resizeMode="contain"
          />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Page Title */}
        <View style={styles.titleSection}>
          <View style={styles.iconWrapper}>
            <View style={styles.iconBg} />
            <Image
              source={require('../assets/images/menu/setting.png')}
              style={{ width: 20, height: 20 }}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.pageTitle}>Settings</Text>
        </View>

        <View style={styles.divider} />

        {/* Settings Items */}
        <View style={styles.itemsContainer}>

          {/* Language */}
          <View style={styles.settingRow}>
            <View style={styles.leftPart}>
              <Image
                source={require('../assets/images/menu/language.png')}
                style={{ width: 24, height: 24 }}
                resizeMode="contain"
              />
              <Text style={styles.settingLabel}>Language</Text>
            </View>
            <TouchableOpacity style={styles.langBtn}>
              <Text style={styles.langText}>EN</Text>
              <Ionicons name="chevron-down" size={14} color="#333" />
            </TouchableOpacity>
          </View>

          {/* Notification */}
          <View style={styles.settingRow}>
            <View style={styles.leftPart}>
              <Image
                source={require('../assets/images/menu/notification.png')}
                style={{ width: 24, height: 24 }}
                resizeMode="contain"
              />
              <Text style={styles.settingLabel}>Notification</Text>
            </View>
            <Switch
              trackColor={{ false: '#D1D1D6', true: '#745296' }}
              thumbColor={Platform.OS === 'ios' ? undefined : '#FFFFFF'}
              ios_backgroundColor="#D1D1D6"
              onValueChange={() => setNotificationsEnabled(previousState => !previousState)}
              value={notificationsEnabled}
            />
          </View>

          {/* Theme */}
          <View style={styles.settingRow}>
            <View style={styles.leftPart}>
              <Image
                source={require('../assets/images/menu/theme.png')}
                style={{ width: 24, height: 24 }}
                resizeMode="contain"
              />
              <Text style={styles.settingLabel}>Theme</Text>
            </View>
            <TouchableOpacity
              style={[styles.themeToggle, isDarkMode ? styles.themeToggleDark : styles.themeToggleLight]}
              onPress={() => setIsDarkMode(!isDarkMode)}
            >
              <View style={[styles.themeKnob, isDarkMode ? styles.knobRight : styles.knobLeft]} />
              <Ionicons
                name={isDarkMode ? "moon" : "sunny"}
                size={12}
                color={isDarkMode ? "#fff" : "#745296"}
                style={isDarkMode ? styles.moonIcon : styles.sunIcon}
              />
            </TouchableOpacity>
          </View>

          {/* Privacy */}
          <TouchableOpacity style={styles.settingRow}>
            <View style={styles.leftPart}>
              <Image
                source={require('../assets/images/menu/privacy.png')}
                style={{ width: 24, height: 24 }}
                resizeMode="contain"
              />
              <Text style={styles.settingLabel}>Privacy</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#C7C7CC" />
          </TouchableOpacity>

          {/* Delete Account */}
          <TouchableOpacity style={styles.settingRow}>
            <View style={styles.leftPart}>
              <Image
                source={require('../assets/images/menu/delete.png')}
                style={{ width: 24, height: 24 }}
                resizeMode="contain"
              />
              <Text style={[styles.settingLabel, { color: '#FF3B30' }]}>Delete Account</Text>
            </View>
          </TouchableOpacity>

        </View>

        {/* Version */}
        <Text style={styles.versionText}>Loop v.1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 20,
    marginBottom: 20,
  },
  closeBtn: {
    width: 40,
    height: 40,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  titleSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 48,
    marginBottom: 25,
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  iconBg: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: '#F2F2F7',
    borderRadius: 20,
  },
  pageTitle: {
    fontSize: 18,
    fontWeight: '500',
    color: '#333',
    marginLeft: 13,
  },
  divider: {
    height: 1,
    backgroundColor: '#F2F2F7',
    marginHorizontal: 16,
    marginBottom: 38,
  },
  itemsContainer: {
    paddingHorizontal: 58,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 40,
    height: 30,
  },
  leftPart: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginLeft: 6,
  },
  langBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F2F7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 100,
    gap: 4,
  },
  langText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  themeToggle: {
    width: 40,
    height: 22,
    borderRadius: 11,
    padding: 2,
    position: 'relative',
    justifyContent: 'center',
  },
  themeToggleLight: {
    backgroundColor: '#E5E5EA',
  },
  themeToggleDark: {
    backgroundColor: '#745296',
  },
  themeKnob: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  knobLeft: {
    alignSelf: 'flex-start',
  },
  knobRight: {
    alignSelf: 'flex-end',
  },
  sunIcon: {
    position: 'absolute',
    right: 6,
  },
  moonIcon: {
    position: 'absolute',
    left: 6,
  },
  versionText: {
    textAlign: 'center',
    color: '#CCCCCC',
    fontSize: 14,
    fontWeight: '500',
    marginTop: 'auto',
    paddingTop: 100,
  },
});
