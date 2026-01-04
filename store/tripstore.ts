import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

// Centralized type definition for a coordinate point.
export type Coords = {
  latitude: number;
  longitude: number;
  timestamp: number;
};

// Defines the structure of our store's state and its actions.
interface TripState {
  trips: Coords[][];
  addTrip: (newTrip: Coords[]) => void;
}

// Create the Zustand store.
export const useTripStore = create(
  // The 'persist' middleware wraps our store's definition.
  persist<TripState>(
    // The first argument is a function that defines the store's state and actions.
    (set) => ({
      // Initial state: an empty array to hold our trips.
      trips: [],
      
      // Action: a function to add a new trip to the state.
      // It takes the current state and returns the new state immutably.
      addTrip: (newTrip) =>
        set((state) => ({ trips: [...state.trips, newTrip] })),
    }),
    
    // The second argument is the configuration object for the persistence middleware.
    {
      name: "trip-storage", // A unique name for the item in AsyncStorage.
      storage: createJSONStorage(() => AsyncStorage), // Specifies that we want to use AsyncStorage.
    }
  )
);