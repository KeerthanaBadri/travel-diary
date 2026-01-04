import { FontAwesome } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';

export default function TabLayout() {
  return (
    <Tabs>
      <Tabs.Screen
        name="index" // This is your app/index.tsx file (Trip History)
        options={{
          title: 'Trip History',
          tabBarIcon: ({ color }) => <FontAwesome size={28} name="history" color={color} />,
        }}
      />
      <Tabs.Screen
        name="tracker" // This is your app/tracker.tsx file
        options={{
          title: 'Tracker',
          tabBarIcon: ({ color }) => <FontAwesome size={28} name="map-marker" color={color} />,
        }}
      />
      
      {/* ADD THIS SCREEN: This tells the navigator about the trips folder */}
      {/* but hides it from the bottom tab bar. This is the key fix. */}
      <Tabs.Screen
        name="trips"
        options={{
          href: null, // This line hides the tab from the tab bar
        }}
      />
    </Tabs>
  );
}