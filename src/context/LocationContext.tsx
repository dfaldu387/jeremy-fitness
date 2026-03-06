import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { Platform, PermissionsAndroid } from 'react-native';
import Geolocation from '@react-native-community/geolocation';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';

// Configure to use Google Play Services (Fused Location) on Android
Geolocation.setRNConfiguration({
    skipPermissionRequests: false,
    authorizationLevel: 'whenInUse',
    locationProvider: 'playServices',
});

interface LocationCoords {
    latitude: number;
    longitude: number;
}

interface LocationContextType {
    currentLocation: LocationCoords | null;
    permissionGranted: boolean;
    isReady: boolean;
    refreshLocation: () => void;
}

const LocationContext = createContext<LocationContextType>({
    currentLocation: null,
    permissionGranted: false,
    isReady: false,
    refreshLocation: () => {},
});

export const useLocationContext = () => useContext(LocationContext);

export const LocationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [currentLocation, setCurrentLocation] = useState<LocationCoords | null>(null);
    const [permissionGranted, setPermissionGranted] = useState(false);
    const [isReady, setIsReady] = useState(false);
    const watchIdRef = useRef<number | null>(null);
    const hasFixRef = useRef(false);

    const applyFix = useCallback((latitude: number, longitude: number, source: string) => {
        setCurrentLocation({ latitude, longitude });
        setPermissionGranted(true);
        if (!hasFixRef.current) {
            hasFixRef.current = true;
            setIsReady(true);
            console.log(`[LocationCtx] FIRST FIX (${source}): ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
        }
    }, []);

    const fetchLocation = useCallback(() => {
        // getCurrentPosition with low accuracy for speed
        Geolocation.getCurrentPosition(
            (pos) => applyFix(pos.coords.latitude, pos.coords.longitude, 'Fused'),
            (err) => {
                console.warn('[LocationCtx] getCurrentPosition error:', err?.message || err);
                // Retry once with high accuracy if low accuracy fails
                Geolocation.getCurrentPosition(
                    (pos2) => applyFix(pos2.coords.latitude, pos2.coords.longitude, 'Retry'),
                    (err2) => console.warn('[LocationCtx] Retry also failed:', err2?.message || err2),
                    { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
                );
            },
            { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
        );

        // Start watching for continuous updates
        if (watchIdRef.current === null) {
            watchIdRef.current = Geolocation.watchPosition(
                (pos) => applyFix(pos.coords.latitude, pos.coords.longitude, 'Watch'),
                () => {},
                { enableHighAccuracy: false, distanceFilter: 50 },
            );
        }
    }, [applyFix]);

    const requestAndFetch = useCallback(async () => {
        try {
            // Android: use PermissionsAndroid for reliable fresh-install handling
            if (Platform.OS === 'android') {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
                    {
                        title: 'Location Permission',
                        message: 'This app needs access to your location to track your workout.',
                        buttonPositive: 'Allow',
                        buttonNegative: 'Deny',
                    },
                );
                if (granted === PermissionsAndroid.RESULTS.GRANTED) {
                    setPermissionGranted(true);
                    fetchLocation();
                } else {
                    console.warn('[LocationCtx] Android permission denied');
                    setIsReady(true); // Mark ready even without permission so UI doesn't hang
                }
                return;
            }

            // iOS: use react-native-permissions
            const permission = PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;
            let result = await check(permission);
            if (result === RESULTS.DENIED) {
                result = await request(permission);
            }
            if (result === RESULTS.GRANTED) {
                setPermissionGranted(true);
                fetchLocation();
            } else {
                console.warn('[LocationCtx] iOS permission not granted:', result);
                setIsReady(true);
            }
        } catch (err) {
            console.warn('[LocationCtx] Permission error:', err);
            setIsReady(true);
        }
    }, [fetchLocation]);

    useEffect(() => {
        requestAndFetch();

        return () => {
            if (watchIdRef.current !== null) {
                Geolocation.clearWatch(watchIdRef.current);
                watchIdRef.current = null;
            }
        };
    }, [requestAndFetch]);

    const refreshLocation = useCallback(() => {
        Geolocation.getCurrentPosition(
            (pos) => applyFix(pos.coords.latitude, pos.coords.longitude, 'Refresh'),
            (err) => console.warn('[LocationCtx] Refresh failed:', err?.message || err),
            { enableHighAccuracy: false, timeout: 5000, maximumAge: 30000 },
        );
    }, [applyFix]);

    return (
        <LocationContext.Provider value={{ currentLocation, permissionGranted, isReady, refreshLocation }}>
            {children}
        </LocationContext.Provider>
    );
};
