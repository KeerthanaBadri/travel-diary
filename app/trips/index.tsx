import { useRouter } from "expo-router";
import React from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

// Step 1: Import the store and the Coords type
import type { Coords } from "@/store/tripstore";
import { useTripStore } from "@/store/tripstore";

// --- Helper Functions (Good to move to a utils/ file later) ---
const getDistance = (a: Coords, b: Coords) => {
    const R = 6371e3; // metres
    const toRad = (x: number) => (x * Math.PI) / 180;
    const φ1 = toRad(a.latitude);
    const φ2 = toRad(b.latitude);
    const Δφ = toRad(b.latitude - a.latitude);
    const Δλ = toRad(b.longitude - a.longitude);
    const calc = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(calc), Math.sqrt(1 - calc));
    return R * c; // in metres
};

const getTotalDistance = (coords: Coords[]) => {
    let dist = 0;
    for (let i = 1; i < coords.length; i++) dist += getDistance(coords[i - 1], coords[i]);
    return dist;
};

const getDuration = (coords: Coords[]) => {
    if (coords.length < 2) return 0;
    return (coords[coords.length - 1].timestamp - coords[0].timestamp) / 60000; // in minutes
};
// --- End Helper Functions ---

export default function TripHistoryScreen() {
    const router = useRouter();

    // Step 2: Get the real trips data from the Zustand store
    const trips = useTripStore((state) => state.trips);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Trip History</Text>
            {/* Step 3: Add a message for when there are no trips yet */}
            {trips.length === 0 ? (
                <Text style={styles.emptyText}>You haven't recorded any trips yet. Go to the Tracker tab to start!</Text>
            ) : (
                <FlatList
                    data={trips}
                    keyExtractor={(_, i) => i.toString()}
                    renderItem={({ item, index }) => {
                        const distanceKm = (getTotalDistance(item) / 1000).toFixed(2);
                        const duration = getDuration(item).toFixed(1);
                        return (
                            <Pressable
                                style={styles.tripCard}
                                onPress={() =>
                                    router.push({
                                        pathname: "/trips/[id]",
                                        params: { id: index.toString() },
                                    })
                                }
                            >
                                <Text style={styles.tripTitle}>Trip recorded on {new Date(item[0].timestamp).toLocaleDateString()}</Text>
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
    title: { fontSize: 22, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
    tripCard: {
        backgroundColor: "#f5f5f5",
        padding: 15,
        borderRadius: 10,
        marginBottom: 10,
        elevation: 2,
    },
    tripTitle: { fontSize: 16, fontWeight: "600", marginBottom: 5 },
    emptyText: { textAlign: 'center', marginTop: 50, fontSize: 16, color: 'gray' },
});