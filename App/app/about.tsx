import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';

export default function AboutUs() {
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
              source={require('../assets/images/menu/about.png')}
              style={{ width: 20, height: 20 }}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.pageTitle}>About Us</Text>
        </View>

        <View style={styles.divider} />

        {/* About Content */}
        <View style={styles.contentContainer}>
          <Text style={styles.description}>
            Lorem ipsum dolor sit amet consectetur adipiscing elit Ut et massa mi. Aliquam in hendrerit urna. Pellentesque sit amet sapien fringilla, mattis ligula consectetur, ultrices mauris. Maecenas vitae mattis tellus. Nullam quis imperdiet augue. Vestibulum auctor ornare leo, non suscipit magna interdum eu. Curabitur pellentesque nibh nibh, at maximus ante fermentum sit amet. Pellentesque commodo lacus at sodales sodales.
          </Text>

          {/* Social Icons Section */}
          <View style={styles.socialFrame}>
            <TouchableOpacity style={styles.socialIcon}>
              <Image
                source={require('../assets/images/menu/x.png')}
                style={{ width: 25, height: 25 }}
                resizeMode="contain"
              />
            </TouchableOpacity>

            <TouchableOpacity style={styles.socialIcon}>
              <Image
                source={require('../assets/images/menu/mail.png')}
                style={{ width: 30, height: 30 }}
                resizeMode="contain"
              />
            </TouchableOpacity>

            <TouchableOpacity style={styles.socialIcon}>
              <Image
                source={require('../assets/images/menu/instagram.png')}
                style={{ width: 30, height: 30 }}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>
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
  contentContainer: {
    paddingHorizontal: 47,
  },
  description: {
    fontSize: 14,
    fontWeight: '500',
    color: '#000000',
    lineHeight: 22,
    marginBottom: 40,
  },
  socialFrame: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 31,
    marginTop: 10,
  },
  socialIcon: {
    alignItems: 'center',
    justifyContent: 'center',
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
