import { FontAwesome } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';

export default function TabLayout() {
  return (
    <Tabs>
      <Tabs.Screen
        name="index" // Corresponds to (tabs)/index.tsx
        options={{
          title: 'Trip History',
          headerTitle: 'Trip History',
          tabBarIcon: ({ color }) => <FontAwesome size={28} name="history" color={color} />,
        }}
      />
      <Tabs.Screen
        name="tracker" // Corresponds to (tabs)/tracker.tsx
        options={{
          title: 'Tracker',
          headerTitle: 'Live Tracker',
          tabBarIcon: ({ color }) => <FontAwesome size={28} name="map-marker" color={color} />,
        }}
      />
    </Tabs>
  );
}