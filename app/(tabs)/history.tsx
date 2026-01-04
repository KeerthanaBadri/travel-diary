import type { Coords } from "@/store/tripstore";
import { useTripStore } from "@/store/tripstore";
import { useRouter } from "expo-router";
import React from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

// --- Helper Functions ---
const getDistance = (a: Coords, b: Coords) => {
    const R = 6371e3;
    const toRad = (x: number) => (x * Math.PI) / 180;
    const φ1 = toRad(a.latitude);
    const φ2 = toRad(b.latitude);
    const Δφ = toRad(b.latitude - a.latitude);
    const Δλ = toRad(b.longitude - a.longitude);
    const calc = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(calc), Math.sqrt(1 - calc));
    return R * c;
};
const getTotalDistance = (coords: Coords[]) => {
    let dist = 0;
    for (let i = 1; i < coords.length; i++) dist += getDistance(coords[i - 1], coords[i]);
    return dist;
};
const getDuration = (coords: Coords[]) => {
    if (coords.length < 2) return 0;
    return (coords[coords.length - 1].timestamp - coords[0].timestamp) / 60000;
};
const getAverageSpeed = (coords: Coords[]) => {
    const distance = getTotalDistance(coords);
    const duration = (coords[coords.length - 1].timestamp - coords[0].timestamp) / 1000;
    if (duration === 0) return 0;
    return (distance / duration) * 3.6;
};
const guessMode = (coords: Coords[]) => {
    const avgSpeed = getAverageSpeed(coords);
    if (avgSpeed < 1) return "Stationary 🚶‍♂️";
    if (avgSpeed < 8) return "Walk 🚶‍♀️";
    if (avgSpeed < 25) return "Cycle 🚲";
    if (avgSpeed < 100) return "Vehicle 🚗";
    return "Plane ✈️";
};
// --- End Helper Functions ---

export default function TripHistoryScreen() {
    const router = useRouter();
    const trips = useTripStore((state) => state.trips);

    return (
        <View style={styles.container}>
            {trips.length === 0 ? (
                <Text style={styles.emptyText}>No trips recorded yet. Use the Tracker tab to start!</Text>
            ) : (
                <FlatList
                    data={trips}
                    keyExtractor={(_, i) => i.toString()}
                    renderItem={({ item, index }) => {
                        const distanceKm = (getTotalDistance(item) / 1000).toFixed(2);
                        const duration = getDuration(item).toFixed(1);
                        const mode = guessMode(item);
                        return (
                            <Pressable
                                style={styles.tripCard}
                                onPress={() =>{
                                    console.log('Navigating to trip with index:', index);
                                    router.push({
                                        pathname: "/trips/[id]", // CORRECT URL path
                                        params: { id: index },
                                    })
                                }}
                            >
                                <Text style={styles.tripTitle}>{mode}</Text>
                                <Text>Distance: {distanceKm} km</Text>
                                <Text>Duration: {duration} min</Text>
                            </Pressable>
                        );
                    }}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: '#fff' },
    tripCard: {
        backgroundColor: "#f5f5f5",
        padding: 15,
        borderRadius: 10,
        marginBottom: 10,
        elevation: 2,
    },
    tripTitle: { fontSize: 18, fontWeight: "600", marginBottom: 5 },
    emptyText: { textAlign: 'center', marginTop: 50, fontSize: 16, color: 'gray' },
});