import { useTripStore } from "@/store/tripstore";
import * as Location from "expo-location";
import React, { useEffect, useState } from "react";
import { Alert, Platform, StyleSheet, Text, View } from "react-native";
import MapView, { Marker, Polyline } from "react-native-maps";
import SimpleButton from "../components/ui/button";
import type { Coords } from "../store/tripstore";

// Define the shape of the map region object
type Region = {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
};

export default function TrackerScreen() {
  const [tracking, setTracking] = useState(false);
  const [subscription, setSubscription] = useState<Location.LocationSubscription | null>(null);
  const [locations, setLocations] = useState<Coords[]>([]);
  
  // FIX IS HERE: We explicitly tell useState the type for initialRegion.
  const [initialRegion, setInitialRegion] = useState<Region | null>(null);

  const addTrip = useTripStore((state) => state.addTrip);
  const trips = useTripStore((state) => state.trips);

  useEffect(() => {
    (async () => {
      console.log("Requesting location permissions...");
      let { status } = await Location.requestForegroundPermissionsAsync();
      console.log("Permission status:", status);

      if (status !== "granted") {
        Alert.alert("Permission Denied", "Location access is required to track trips!");
        return;
      }

      console.log("Permissions granted. Getting current position...");
      let currentPosition = await Location.getCurrentPositionAsync({});
      setInitialRegion({ // This will now work without an error
        latitude: currentPosition.coords.latitude,
        longitude: currentPosition.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
      console.log("Map centered on initial position.");
    })();
  }, []);

  const toggleTracking = async () => {
    console.log("Button pressed. Current tracking state:", tracking);

    if (tracking) {
      subscription?.remove();
      setSubscription(null);
      setTracking(false);
      if (locations.length > 1) {
        addTrip(locations);
      }
      setLocations([]);
    } else {
      setTracking(true);
      console.log("Starting location tracking watcher...");
      const sub = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 2000,
          distanceInterval: 10,
        },
        (loc) => {
          const newPoint: Coords = {
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
            timestamp: loc.timestamp,
          };
          console.log("📍 New location point:", newPoint);
          setLocations((prev) => [...prev, newPoint]);
        }
      );
      setSubscription(sub);
      console.log("Location watcher started.");
    }
  };

  if (!initialRegion) {
    return (
      <View style={styles.container}>
        <Text>Getting your location...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SimpleButton
        title={tracking ? "Stop & Save Trip" : "Start Tracking"}
        onPress={toggleTracking}
        style={styles.button}
      />
      {Platform.OS !== "web" && (
        <MapView style={styles.map} region={initialRegion}>
          {trips.map((trip, idx) => (
            <Polyline key={idx} coordinates={trip} strokeWidth={3} strokeColor="rgba(128,0,128,0.5)" />
          ))}
          {locations.length > 1 && (
            <Polyline coordinates={locations} strokeWidth={4} strokeColor="#2f80ed" />
          )}
          {locations.length > 0 && (
            <Marker coordinate={locations[locations.length - 1]} title="Current Position" />
          )}
        </MapView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  button: {
    position: 'absolute',
    top: 20,
    left: 20,
    right: 20,
    zIndex: 1,
    margin: 0,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
});