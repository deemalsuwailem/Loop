import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Platform } from 'react-native';
import { router, usePathname } from 'expo-router';
import { SvgXml } from 'react-native-svg';

import { getUserRole } from '../store/global-state';

const HOME_SVG = (color: string) => `
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M9 22V12H15V22M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;

const CALENDAR_SVG = (color: string) => `
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M16 2V6M8 2V6M3 10H21M5 4H19C20.1046 4 21 4.89543 21 6V20C21 21.1046 20.1046 22 19 22H5C3.89543 22 3 21.1046 3 20V6C3 4.89543 3.89543 4 5 4Z" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;

const MAP_SVG = (color: string) => `
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<g clip-path="url(#clip0_5180_292)">
<path d="M21 10C21 17 12 23 12 23C12 23 3 17 3 10C3 7.61305 3.94821 5.32387 5.63604 3.63604C7.32387 1.94821 9.61305 1 12 1C14.3869 1 16.6761 1.94821 18.364 3.63604C20.0518 5.32387 21 7.61305 21 10Z" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M12 13C13.6569 13 15 11.6569 15 10C15 8.34315 13.6569 7 12 7C10.3431 7 9 8.34315 9 10C9 11.6569 10.3431 13 12 13Z" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
</g>
<defs>
<clipPath id="clip0_5180_292">
<rect width="24" height="24" fill="white"/>
</clipPath>
</defs>
</svg>
`;

const BELL_SVG = (color: string) => `
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M13.73 21C13.5542 21.3031 13.3018 21.5547 12.9982 21.7295C12.6946 21.9044 12.3504 21.9965 12 21.9965C11.6496 21.9965 11.3054 21.9044 11.0018 21.7295C10.6982 21.5547 10.4458 21.3031 10.27 21M18 8C18 6.4087 17.3679 4.88258 16.2426 3.75736C15.1174 2.63214 13.5913 2 12 2C10.4087 2 8.88258 2.63214 7.75736 3.75736C6.63214 4.88258 6 6.4087 6 8C6 15 3 17 3 17H21C21 17 18 15 18 8Z" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;

export default function BottomTabNav() {
  const pathname = usePathname();
  const role = getUserRole();
  
  let homeRoute = '/home';
  if (role === 'ORGANIZER' || role === 'EXTERNAL_ORGANIZER') {
    homeRoute = '/organizer-dashboard';
  } else if (role === 'ADMIN') {
    homeRoute = '/admin-dashboard';
  }

  const navItems = [
    { label: 'Home', svg: HOME_SVG, route: homeRoute },
    { label: 'Events', svg: CALENDAR_SVG, route: '/events' },
    { label: 'Map', svg: MAP_SVG, route: '/map' },
    { label: 'Notifications', svg: BELL_SVG, route: '/notifications' },
  ];

  const ACTIVE_COLOR = '#745296';
  const INACTIVE_COLOR = '#8E8E93';

  return (
    <View style={styles.bottomNav}>
      {navItems.map((item, idx) => {
        let isActive = pathname === item.route;
        if (item.label === 'Events' && (pathname === '/events' || pathname === '/event-detail' || pathname === '/registration-success')) {
          isActive = true;
        }
        if (item.label === 'Home' && (pathname === '/home' || pathname === '/' || pathname === '/organizer-dashboard')) {
          isActive = true;
        }

        const color = isActive ? ACTIVE_COLOR : INACTIVE_COLOR;

        return (
          <TouchableOpacity 
            key={idx} 
            style={styles.navItem} 
            onPress={() => {
              if (isActive) return;
              if (item.route) {
                router.replace(item.route as any);
              }
            }}
          >
            <SvgXml xml={item.svg(color)} width="24" height="24" />
            <Text style={[styles.navText, isActive && styles.activeNavText]}>{item.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 85,
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: 25,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  navItem: {
    alignItems: 'center',
    paddingTop: 10,
  },
  navText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#848484',
    marginTop: 4,
  },
  activeNavText: {
    color: '#745296',
  },
});
