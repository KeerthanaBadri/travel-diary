import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import { Dimensions, StyleSheet, Text, View } from "react-native";
import MapView, { Marker, Polyline, Region } from "react-native-maps";

// THE FIX IS HERE: The path needs to go up three levels now: ../../../
import { useTripStore } from "@/store/tripstore";

export default function TripDetailScreen() {
  // We get the 'id' from the URL segment, not params
  const { id } = useLocalSearchParams<{ id: string }>(); 
  const router = useRouter();

  const trips = useTripStore((state) => state.trips);
  
  const tripIndex = Number(id);
  const trip = trips[tripIndex]; 

  if (!trip || trip.length === 0) {
    return (
      <View style={styles.container}>
        <Text>Trip not found. Please go back.</Text>
      </View>
    );
  }

  const getMapRegion = (): Region => {
    const latitudes = trip.map(p => p.latitude);
    const longitudes = trip.map(p => p.longitude);

    const minLat = Math.min(...latitudes);
    const maxLat = Math.max(...latitudes);
    const minLng = Math.min(...longitudes);
    const maxLng = Math.max(...longitudes);

    const midLat = (minLat + maxLat) / 2;
    const midLng = (minLng + maxLng) / 2;

    const deltaLat = (maxLat - minLat) * 1.2;
    const deltaLng = (maxLng - minLng) * 1.2;

    return {
      latitude: midLat,
      longitude: midLng,
      latitudeDelta: Math.max(0.01, deltaLat),
      longitudeDelta: Math.max(0.01, deltaLng),
    };
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={getMapRegion()}
      >
        <Polyline coordinates={trip} strokeWidth={4} strokeColor="#2f80ed" />
        <Marker coordinate={trip[0]} title="Start" pinColor="green" />
        <Marker coordinate={trip[trip.length - 1]} title="End" pinColor="red" />
      </MapView>
      <View style={styles.detailsContainer}>
         <Text style={styles.title}>Trip Details</Text>
         <Text style={styles.detailText}>Points Captured: {trip.length}</Text>
         <Text style={styles.detailText}>Started at: {new Date(trip[0].timestamp).toLocaleTimeString()}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { 
    height: Dimensions.get('window').height * 0.6,
  },
  detailsContainer: {
    flex: 1,
    padding: 20,
  },
  title: { 
    fontSize: 22, 
    fontWeight: "bold", 
    textAlign: "center", 
    marginBottom: 15 
  },
  detailText: {
    fontSize: 16,
    marginBottom: 5,
  }
});