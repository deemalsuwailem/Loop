import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  ScrollView,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router, usePathname } from 'expo-router';
import { getUserRole, getIsExternalUser, getDisplayName, getIsAnyOrganizer, setUserRole, setUserEmail, setDisplayName, getProfileData } from '../store/global-state';
import { clearToken } from '../services/api';
import { useAppState } from '../store/app-state';

export default function Menu() {
  const role = getUserRole();
  const isAnyOrganizer = getIsAnyOrganizer();
  const { refreshUserData } = useAppState();
  const pathname = usePathname();

  const [localDisplayName, setLocalDisplayName] = useState(getDisplayName() || 'Jane Doe');
  const [localAvatarUri, setLocalAvatarUri] = useState<string | null>(null);

  useEffect(() => {
    const loadLatestData = async () => {
      // 1. Load immediately from local global-state cache (instant response)
      const profile = getProfileData();
      setLocalDisplayName(profile.displayName || getDisplayName() || 'Jane Doe');
      
      const avatar = profile.profileImage ? profile.profileImage : null;
      setLocalAvatarUri(avatar);

      try {
        // 2. Query MongoDB backend to verify and update freshest states
        await refreshUserData();
        const updatedProfile = getProfileData();
        setLocalDisplayName(updatedProfile.displayName || getDisplayName() || 'Jane Doe');
        
        const updatedAvatar = updatedProfile.profileImage ? updatedProfile.profileImage : null;
        setLocalAvatarUri(updatedAvatar);
      } catch {}
    };
    loadLatestData();
  }, [pathname]);

  const allItems = [
    { label: 'My Account', icon: require('../assets/images/menu/user.png') },
    { label: 'Registered Events', icon: require('../assets/images/menu/registered-events.png') },
    { label: 'Saved Events', icon: require('../assets/images/menu/saved.png') },
    { label: 'Settings', icon: require('../assets/images/menu/setting.png') },
    { label: 'About Loop', icon: require('../assets/images/menu/info.png') },
    { label: 'Log Out', icon: require('../assets/images/menu/logout.png') },
  ];

  const menuItems = allItems.filter(item => {
    if ((isAnyOrganizer || role === 'ADMIN') && (item.label === 'Registered Events' || item.label === 'Saved Events')) {
      return false;
    }
    return true;
  });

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
        {/* User Profile */}
        <View style={styles.profileSection}>
          <View style={styles.avatarWrapper}>
            {localAvatarUri ? (
              <Image
                source={{ uri: localAvatarUri }}
                style={{ width: 40, height: 40, borderRadius: 20 }}
                resizeMode="cover"
              />
            ) : (
              <>
                <View style={styles.avatarBg} />
                <Image
                  source={require('../assets/images/menu/user.png')}
                  style={{ width: 20, height: 20 }}
                  resizeMode="contain"
                />
              </>
            )}
          </View>
          <Text style={styles.userName}>{localDisplayName}</Text>
        </View>

        <View style={styles.divider} />

        {/* Menu Items */}
        <View style={styles.menuItemsContainer}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.menuItem}
              onPress={() => {
                if (item.label === 'Settings') {
                  router.push('/settings');
                } else if (item.label === 'About Loop') {
                  router.push('/about');
                } else if (item.label === 'My Account') {
                  if (getIsExternalUser()) {
                    router.push('/organizer-profile');
                  } else {
                    router.push('/profile');
                  }
                } else if (item.label === 'Registered Events') {
                  router.push('/registered-events');
                } else if (item.label === 'Saved Events') {
                  router.push('/saved-events');
                } else if (item.label === 'Log Out') {
                  clearToken();
                  setUserRole(null);
                  setUserEmail('');
                  setDisplayName('');
                  router.replace('/signin');
                }
              }}
            >
              <View style={styles.menuIconRow}>
                <Image
                  source={item.icon}
                  style={{ width: 22, height: 22 }}
                  resizeMode="contain"
                />
                <Text style={[styles.menuLabel]}>
                  {item.label}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.bottomDivider} />

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.ratingBtn}>
            <Text style={styles.ratingBtnText}>Rate your experience</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.shareBtn}>
            <Text style={styles.shareBtnText}>Share App</Text>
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
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 48,
    marginBottom: 25,
  },
  avatarWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatarBg: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: '#F2F2F7',
    borderRadius: 20,
  },
  userName: {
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
  menuItemsContainer: {
    paddingHorizontal: 53,
  },
  menuItem: {
    marginBottom: 40,
  },
  menuIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginLeft: 16,
  },
  bottomDivider: {
    height: 1,
    backgroundColor: '#F2F2F7',
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 40,
  },
  actionsContainer: {
    paddingHorizontal: 30,
    gap: 12,
  },
  ratingBtn: {
    height: 50,
    backgroundColor: '#745296',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#745296',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  ratingBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
  },
  shareBtn: {
    height: 50,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#745296',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareBtnText: {
    color: '#745296',
    fontSize: 16,
    fontWeight: '500',
  },
  versionText: {
    textAlign: 'center',
    color: '#CCCCCC',
    fontSize: 14,
    fontWeight: '500',
    marginTop: 60,
  },
});
