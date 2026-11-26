import React, { createContext, useContext, useEffect, useState } from "react";

export interface UserLocation {
  name: string;
  district: string;
  latitude: number;
  longitude: number;
  isGps?: boolean;
}

export const POPULAR_TOWNS: UserLocation[] = [
  { name: "Abhanpur", district: "Raipur", latitude: 21.052, longitude: 81.748 },
  { name: "Kurud", district: "Dhamtari", latitude: 20.833, longitude: 81.72 },
  { name: "Dhamtari", district: "Dhamtari", latitude: 20.709, longitude: 81.55 },
  { name: "Nagri", district: "Dhamtari", latitude: 20.344, longitude: 81.956 },
  { name: "Arang", district: "Raipur", latitude: 21.1965, longitude: 81.97 },
  { name: "Rajim", district: "Gariaband", latitude: 20.965, longitude: 81.88 },
  { name: "Raipur", district: "Raipur", latitude: 21.256, longitude: 81.629 },
  { name: "Tilda", district: "Raipur", latitude: 21.556, longitude: 81.792 },
  { name: "Mahasamund", district: "Mahasamund", latitude: 21.11, longitude: 82.097 },
  { name: "Bilaspur", district: "Bilaspur", latitude: 22.081, longitude: 82.14 },
  { name: "Takhatpur", district: "Bilaspur", latitude: 22.129, longitude: 81.869 },
  { name: "Masturi", district: "Bilaspur", latitude: 21.99, longitude: 82.258 },
  { name: "Patan", district: "Durg", latitude: 21.037, longitude: 81.533 },
  { name: "Bhatapara", district: "Baloda Bazar", latitude: 21.735, longitude: 81.946 },
];

export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;
  return Math.round(d * 10) / 10;
}

interface LocationContextType {
  location: UserLocation;
  setLocation: (loc: UserLocation) => void;
  getDistanceTo: (lat: number, lon: number) => number;
  requestGpsLocation: () => Promise<boolean>;
  isLocating: boolean;
}

const defaultLocation: UserLocation = POPULAR_TOWNS[0]; // Abhanpur

const LocationContext = createContext<LocationContextType>({
  location: defaultLocation,
  setLocation: () => {},
  getDistanceTo: () => 0,
  requestGpsLocation: async () => false,
  isLocating: false,
});

export const LocationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [location, setLocationState] = useState<UserLocation>(defaultLocation);
  const [isLocating, setIsLocating] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("ss_location");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && typeof parsed.latitude === "number") {
            setLocationState(parsed);
          }
        }
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const setLocation = (loc: UserLocation) => {
    setLocationState(loc);
    if (typeof window !== "undefined") {
      localStorage.setItem("ss_location", JSON.stringify(loc));
    }
  };

  const getDistanceTo = (lat: number, lon: number): number => {
    return calculateDistanceKm(
      location.latitude,
      location.longitude,
      lat,
      lon
    );
  };

  const requestGpsLocation = async (): Promise<boolean> => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      return false;
    }
    setIsLocating(true);
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          // Find closest known town name or use generic name
          let closest = POPULAR_TOWNS[0];
          let minD = 99999;
          for (const town of POPULAR_TOWNS) {
            const d = calculateDistanceKm(
              latitude,
              longitude,
              town.latitude,
              town.longitude
            );
            if (d < minD) {
              minD = d;
              closest = town;
            }
          }
          const userGpsLoc: UserLocation = {
            name: minD < 10 ? closest.name : "My Location",
            district: closest.district,
            latitude,
            longitude,
            isGps: true,
          };
          setLocation(userGpsLoc);
          setIsLocating(false);
          resolve(true);
        },
        (error) => {
          console.warn("GPS error:", error);
          setIsLocating(false);
          resolve(false);
        },
        { timeout: 10000, enableHighAccuracy: true }
      );
    });
  };

  return (
    <LocationContext.Provider
      value={{
        location,
        setLocation,
        getDistanceTo,
        requestGpsLocation,
        isLocating,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = () => useContext(LocationContext);
