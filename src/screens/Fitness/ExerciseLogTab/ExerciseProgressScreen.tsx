import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    StatusBar,
    Dimensions,
    Platform,
    ScrollView,
    Switch,
    Alert,
    ActivityIndicator,
    Modal,
    FlatList,
} from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcons, AppText, AppView } from '@components/shared';
import { Colors, Fonts } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import { useNavigation, useRoute } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import MapView, { Polyline, PROVIDER_GOOGLE, Marker, Circle } from 'react-native-maps';
import { OutdoorRun, OutdoorCycle, Walkingpeopel, Logo, MenuCoaching, SmartScale, PaceSvg, GPSActive, Durationclock, PowerSvg, ZoneSvg, AutoPuseSvg, WorkoutRightSvg } from '@svgs/index';
import MentalHealthHeaderBar from '@components/custom/MentalHealthHeaderBar';
import Geolocation from '@react-native-community/geolocation';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import {
    computeRoute,
    computeRouteWithWaypoints,
    getTravelModeForExercise,
    LatLng,
    RouteInfo,
} from '@services/GoogleRoutesAPI';
import {
    icDeviceManager,
    ICWeightData,
    ICDevice,
    ICScanDeviceInfo,
    BleState,
    ConnectionState,
} from '@services/ICDeviceManagerService';
import {
    useWorkoutSessionManager,
    useCreateExercise,
    useUpdateExercise,
    useDeleteExerciseHistory,
} from '@customHooks';
import { useHealthKit } from '@context/HealthKitContext';
import { useHealthConnect } from '@context/HealthConnectContext';
import { useGoogleFit } from '@context/GoogleFitContext';
import { useLocationContext } from '@context/LocationContext';
import { BLEHeartRateService, BLEDevice } from '@services/BLEHeartRateService';
import { SensorService } from '@services/SensorService';
import HeartRateCamera from '@components/custom/HeartRateCamera';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Dark map style for the route map
const darkMapStyle = [
    { elementType: 'geometry', stylers: [{ color: '#1d2c3a' }] },
    { elementType: 'labels.text.fill', stylers: [{ color: '#8ec3b9' }] },
    { elementType: 'labels.text.stroke', stylers: [{ color: '#1a3646' }] },
    { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#304a5c' }] },
    { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#1d2c3a' }] },
    { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#17263c' }] },
    { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#2c5545' }] },
];

// Light map style
const lightMapStyle = [
    { elementType: 'geometry', stylers: [{ color: '#f5f5f5' }] },
    { elementType: 'labels.text.fill', stylers: [{ color: '#616161' }] },
    { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
    { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#c9c9c9' }] },
    { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#c8e6c9' }] },
];

interface RouteParams {
    exerciseName?: string;
    exerciseType?: string;
    exerciseTime?: string;
    gradientColors?: string[];
    destinationLat?: number;
    destinationLng?: number;
    sessionId?: number;
    isResuming?: boolean;
}

// Gradient Card Component - Uses absolute positioning for iOS compatibility
const GradientCard = ({
    colors,
    children,
    style,
    contentStyle,
    start = { x: 0, y: 0 },
    end = { x: 1, y: 1 },
}: {
    colors: string[];
    children: React.ReactNode;
    style?: any;
    contentStyle?: any;
    start?: { x: number; y: number };
    end?: { x: number; y: number };
}) => (
    <View style={[styles.gradientCardWrapper, style]}>
        <LinearGradient
            colors={colors}
            start={start}
            end={end}
            style={StyleSheet.absoluteFillObject}
        />
        <View style={contentStyle}>
            {children}
        </View>
    </View>
);

export default function ExerciseProgressScreen() {
    const { theme, mode } = useTheme();
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<any>();
    const route = useRoute();
    const params = route.params as RouteParams || {};

    const exerciseName = params.exerciseName || 'Outdoor Run';
    const exerciseType = params.exerciseType || 'outdoor_run';
    const exerciseTime = params.exerciseTime || 'Today, 7:45 AM';
    const gradientColors = params.gradientColors || ['#10B981', '#0D9488'];

    // ─── Backend Exercise History API Hooks ───
    const { createExercise: apiCreateExercise, loading: createExerciseLoading } = useCreateExercise();
    const { updateExercise: apiUpdateExercise } = useUpdateExercise();
    const { deleteExerciseHistory: apiDeleteExercise } = useDeleteExerciseHistory();
    const [serverSessionId, setServerSessionId] = useState<number | null>(params.sessionId || null);
    const syncIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // Check if data source is enabled in Fitness Settings
    const { isEnabled: healthKitEnabled } = useHealthKit();
    const { isEnabled: healthConnectEnabled } = useHealthConnect();
    const { isEnabled: googleFitEnabled } = useGoogleFit();

    const [autoPauseEnabled, setAutoPauseEnabled] = useState(true);
    const [audioCuesEnabled, setAudioCuesEnabled] = useState(true);

    // Smart Scale state
    const [scaleConnected, setScaleConnected] = useState(false);
    const [isScanning, setIsScanning] = useState(false);
    const [scaleData, setScaleData] = useState<ICWeightData | null>(null);
    const [bleState, setBleState] = useState<BleState>('unknown');
    const [scannedDevices, setScannedDevices] = useState<ICScanDeviceInfo[]>([]);
    const [connectedDevice, setConnectedDevice] = useState<ICDevice | null>(null);

    // Heart Rate source state
    const [hrSourceModalVisible, setHrSourceModalVisible] = useState(false);
    const [hrSource, setHrSource] = useState<'none' | 'camera' | 'ble'>('none');
    const [showHeartRateCamera, setShowHeartRateCamera] = useState(false);
    const [bleScanModalVisible, setBleScanModalVisible] = useState(false);
    const [bleScanningHR, setBleScanningHR] = useState(false);
    const [bleHRDevices, setBleHRDevices] = useState<BLEDevice[]>([]);
    const [bleHRConnected, setBleHRConnected] = useState(false);
    const [bleHRDeviceName, setBleHRDeviceName] = useState<string | null>(null);

    // Workout session manager - provides real-time SDK data
    const {
        metrics: workoutMetrics,
        startWorkout,
        pauseWorkout: hookPauseWorkout,
        resumeWorkout,
        finishWorkout: hookFinishWorkout,
        formatDuration: hookFormatDuration,
        isActive: workoutIsActive,
        isPaused: workoutIsPaused,
        status: workoutStatus,
        getMetricsSnapshot,
        hrZoneDurations,
    } = useWorkoutSessionManager();

    // Helper to format pace (seconds/km → "M:SS")
    const formatPace = (paceInSeconds: number): string => {
        if (paceInSeconds <= 0) return '--';
        const minutes = Math.floor(paceInSeconds / 60);
        const seconds = paceInSeconds % 60;
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    // Helper to get zone name
    const getZoneName = (zone: number): string => {
        switch (zone) {
            case 1: return 'Recovery';
            case 2: return 'Aerobic';
            case 3: return 'Tempo';
            case 4: return 'Threshold';
            case 5: return 'Max';
            default: return '--';
        }
    };

    // Use power from workout manager (derived from health platform data), or estimate locally
    const estimatedPower = workoutMetrics.power > 0
        ? workoutMetrics.power
        : workoutMetrics.pace > 0 && workoutMetrics.pace < 3600
            ? Math.round(70 * (1000 / workoutMetrics.pace) * 0.98)
            : workoutMetrics.distance > 0 && workoutMetrics.duration > 0
                ? Math.round(70 * (workoutMetrics.distance / workoutMetrics.duration) * 0.98)
                : 0;

    // ─── Pre-cached location from global context (fetched on app startup) ───
    const { currentLocation: cachedLocation, permissionGranted: cachedPermission, isReady: locationReady, refreshLocation: refreshCtxLocation } = useLocationContext();

    // Location tracking state — initialize from cached location if available
    const [currentLocation, setCurrentLocation] = useState<LatLng | null>(cachedLocation);
    const [locationHistory, setLocationHistory] = useState<LatLng[]>(cachedLocation ? [cachedLocation] : []);
    const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);
    const [isLoadingRoute, setIsLoadingRoute] = useState(false);
    const [locationPermissionGranted, setLocationPermissionGranted] = useState(cachedPermission);
    const [locationName, setLocationName] = useState(cachedLocation ? 'Current Location' : 'Fetching location...');

    // Map ref and data
    const mapRef = useRef<MapView>(null);
    const mapReadyRef = useRef<boolean>(false);
    const hasInitialLocationRef = useRef<boolean>(cachedLocation !== null);
    const watchIdRef = useRef<number | null>(null);

    // Get route coordinates - use computed route if available, otherwise use location history (no fake defaults)
    const routeCoordinates = routeInfo?.coordinates || (locationHistory.length > 1 ? locationHistory : []);

    // Use cached location for instant map display, fallback to India center
    const initialRegion = cachedLocation
        ? {
            latitude: cachedLocation.latitude,
            longitude: cachedLocation.longitude,
            latitudeDelta: 0.008,
            longitudeDelta: 0.008,
        }
        : {
            latitude: 20.5937,
            longitude: 78.9629,
            latitudeDelta: 8,
            longitudeDelta: 8,
        };

    // ─── Helper: set first location fix (whoever calls first wins) ───
    const applyLocationFix = useCallback((latitude: number, longitude: number, source: string) => {
        const loc = { latitude, longitude };
        setCurrentLocation(loc);
        setLocationName('Current Location');
        setLocationPermissionGranted(true);

        if (!hasInitialLocationRef.current) {
            hasInitialLocationRef.current = true;
            setLocationHistory([loc]);
            console.log(`[Location] FIRST FIX (${source}): ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
            mapRef.current?.animateToRegion({
                latitude,
                longitude,
                latitudeDelta: 0.008,
                longitudeDelta: 0.008,
            }, 300);
        } else {
            // Subsequent updates — add to history for route trail
            setLocationHistory(prev => {
                const last = prev[prev.length - 1];
                if (last) {
                    const dLat = Math.abs(latitude - last.latitude);
                    const dLon = Math.abs(longitude - last.longitude);
                    if (dLat < 0.0001 && dLon < 0.0001) return prev;
                }
                return [...prev, loc];
            });
        }
    }, []);

    // ─── SOURCE 1: MapView's onUserLocationChange (Google Fused Location) ───
    const handleUserLocationChange = useCallback((event: any) => {
        try {
            const coord = event?.nativeEvent?.coordinate;
            if (!coord || !coord.latitude || !coord.longitude) return;
            applyLocationFix(coord.latitude, coord.longitude, 'Fused');
        } catch (e) {
            console.warn('[Location] onUserLocationChange error:', e);
        }
    }, [applyLocationFix]);

    // ─── SOURCE 2: Called when MapView finishes rendering ───
    const handleMapReady = useCallback(() => {
        console.log('[Location] Map ready');
        mapReadyRef.current = true;
    }, []);

    // ─── SOURCE 3: Geolocation watchPosition (continuous tracking for route trail) ───
    const startLocationTracking = useCallback(() => {
        if (Platform.OS === 'ios') {
            Geolocation.requestAuthorization(
                () => {},
                () => {},
            );
        }

        watchIdRef.current = Geolocation.watchPosition(
            (position) => {
                applyLocationFix(position.coords.latitude, position.coords.longitude, 'Watch');
            },
            (error) => {
                console.warn(`[Location] Watch error: code=${error.code}, msg=${error.message}`);
            },
            {
                enableHighAccuracy: false,
                distanceFilter: 10,
            },
        );
    }, [applyLocationFix]);

    // Compute route to destination using Google Routes API
    const computeRouteToDestination = useCallback(async (destination: LatLng) => {
        if (!currentLocation) return;

        setIsLoadingRoute(true);
        try {
            const travelMode = getTravelModeForExercise(exerciseName);
            const result = await computeRoute(currentLocation, destination, travelMode);

            if (result) {
                setRouteInfo(result);
                // Fit map to show entire route
                if (mapRef.current && result.coordinates.length > 0) {
                    mapRef.current.fitToCoordinates(result.coordinates, {
                        edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
                        animated: true,
                    });
                }
            }
        } catch (error) {
            console.error('Error computing route:', error);
        } finally {
            setIsLoadingRoute(false);
        }
    }, [currentLocation, exerciseName]);

    // Initialize location tracking on mount
    useEffect(() => {
        const initializeLocation = async () => {
            try {
                // If permission already granted from LocationContext, skip check
                let granted = cachedPermission;
                if (!granted) {
                    const permission = Platform.OS === 'ios'
                        ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
                        : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;
                    let result = await check(permission);
                    if (result === RESULTS.DENIED) {
                        result = await request(permission);
                    }
                    granted = result === RESULTS.GRANTED;
                }

                if (granted) {
                    setLocationPermissionGranted(true);

                    // Start continuous watch for route tracking
                    startLocationTracking();

                    // If no cached location from context, try single getCurrentPosition
                    if (!cachedLocation) {
                        Geolocation.getCurrentPosition(
                            (pos) => applyLocationFix(pos.coords.latitude, pos.coords.longitude, 'Init'),
                            (err) => console.warn('[Location] Init fetch failed:', err.message),
                            { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
                        );
                    }
                } else {
                    console.warn('[Location] Permission not granted');
                    setLocationName('Location permission denied');
                }
            } catch (error) {
                console.error('[Location] Permission error:', error);
            }
        };

        initializeLocation();

        return () => {
            if (watchIdRef.current !== null) {
                Geolocation.clearWatch(watchIdRef.current);
            }
        };
    }, [startLocationTracking, applyLocationFix, cachedLocation, cachedPermission]);

    // Compute route if destination is provided in params
    useEffect(() => {
        if (params.destinationLat && params.destinationLng && currentLocation) {
            computeRouteToDestination({
                latitude: params.destinationLat,
                longitude: params.destinationLng,
            });
        }
    }, [params.destinationLat, params.destinationLng, currentLocation, computeRouteToDestination]);

    // Initialize Smart Scale SDK
    useEffect(() => {
        if (!icDeviceManager.isAvailable()) {
            console.log('ICDeviceManager is not available on this platform');
            return;
        }

        const initializeScale = async () => {
            try {
                const result = await icDeviceManager.initialize();
                console.log('Smart Scale SDK initialized:', result);
            } catch (error) {
                console.error('Failed to initialize Smart Scale SDK:', error);
            }
        };

        // Set up event listeners
        const bleStateSubscription = icDeviceManager.onBleState(({ state }) => {
            setBleState(state);
        });

        const deviceFoundSubscription = icDeviceManager.onDeviceFound((device) => {
            setScannedDevices(prev => {
                const exists = prev.some(d => d.macAddress === device.macAddress);
                if (!exists) {
                    return [...prev, device];
                }
                return prev;
            });
        });

        const connectionSubscription = icDeviceManager.onDeviceConnectionChanged(({ device, state }) => {
            if (state === 'connected') {
                setScaleConnected(true);
                setConnectedDevice(device);
            } else if (state === 'disconnected') {
                setScaleConnected(false);
                setConnectedDevice(null);
            }
        });

        const weightDataSubscription = icDeviceManager.onReceiveWeightData(({ data }) => {
            if (data.isStabilized) {
                setScaleData(data);
            }
        });

        initializeScale();

        return () => {
            bleStateSubscription.remove();
            deviceFoundSubscription.remove();
            connectionSubscription.remove();
            weightDataSubscription.remove();
        };
    }, []);

    // BLE Heart Rate subscriptions
    useEffect(() => {
        const deviceSub = BLEHeartRateService.onDeviceFound((device) => {
            setBleHRDevices(prev => {
                const exists = prev.some(d => d.id === device.id);
                if (!exists) return [...prev, device];
                return prev;
            });
        });

        const connSub = BLEHeartRateService.onConnectionChange((connected) => {
            setBleHRConnected(connected);
            if (connected) {
                setBleHRDeviceName(BLEHeartRateService.getConnectedDeviceName());
                setHrSource('ble');
                setBleScanModalVisible(false);
                SensorService.startBLEHeartRate();
            } else {
                setBleHRDeviceName(null);
                if (hrSource === 'ble') setHrSource('none');
                SensorService.stopBLEHeartRate();
            }
        });

        return () => {
            deviceSub();
            connSub();
        };
    }, [hrSource]);

    // Auto-connect or detect already-connected BLE HR device on screen mount
    useEffect(() => {
        const initBLE = async () => {
            // Case 1: Device already connected (e.g. paired from Fitness Settings)
            if (BLEHeartRateService.isConnected()) {
                const deviceName = BLEHeartRateService.getConnectedDeviceName();
                console.log(`[ExerciseProgress] BLE HR already connected: ${deviceName}`);
                setBleHRConnected(true);
                setBleHRDeviceName(deviceName);
                setHrSource('ble');
                SensorService.startBLEHeartRate();
                return;
            }

            // Case 2: Saved device exists but not connected — auto-connect
            const savedDevice = BLEHeartRateService.getSavedDevice();
            if (savedDevice) {
                console.log(`[ExerciseProgress] Auto-connecting BLE HR: ${savedDevice.name}`);
                const connected = await BLEHeartRateService.autoConnect();
                if (connected) {
                    setBleHRConnected(true);
                    setBleHRDeviceName(savedDevice.name);
                    setHrSource('ble');
                    SensorService.startBLEHeartRate();
                }
            }
        };
        initBLE();
    }, []);

    // ─── Backend API: Create exercise record on mount ───
    useEffect(() => {
        if (params.isResuming && params.sessionId) {
            // Resuming existing exercise - no need to create new
            setServerSessionId(params.sessionId);
            console.log(`[API] Resuming exercise: ${params.sessionId}`);
            return;
        }

        // Create new exercise record on backend with status: 'active'
        apiCreateExercise({
            exercise_type: exerciseType,
            exercise_name: exerciseName,
            duration_minutes: 1,
            exercise_date: new Date().toISOString(),
            status: 'active',
        })
            .then((exercise: any) => {
                setServerSessionId(exercise.id);
                console.log(`[API] Exercise created: ${exercise.id}`);
            })
            .catch((err: any) => {
                console.warn('[API] Failed to create exercise:', err?.message);
            });
    }, []);

    // ─── Backend API: Periodic sync every 5 seconds ───
    useEffect(() => {
        if (!serverSessionId) return;

        syncIntervalRef.current = setInterval(() => {
            if (workoutStatus === 'idle') return;

            const durationMin = workoutMetrics.duration > 0 ? Math.ceil(workoutMetrics.duration / 60) : 1;
            const metrics: Record<string, any> = {
                duration_minutes: durationMin,
                distance_km: workoutMetrics.distance > 0 ? parseFloat((workoutMetrics.distance / 1000).toFixed(3)) : undefined,
                calories: workoutMetrics.calories > 0 ? workoutMetrics.calories : undefined,
                steps: workoutMetrics.steps > 0 ? workoutMetrics.steps : undefined,
                avg_heart_rate: workoutMetrics.heartRate > 0 ? workoutMetrics.heartRate : undefined,
                pace_per_km: workoutMetrics.avgPace > 0 ? `${Math.floor(workoutMetrics.avgPace / 60)}:${String(workoutMetrics.avgPace % 60).padStart(2, '0')}` : undefined,
                avg_cadence: workoutMetrics.cadence > 0 ? workoutMetrics.cadence : undefined,
                avg_power: estimatedPower > 0 ? estimatedPower : undefined,
            };

            // Add route coordinates if available
            if (locationHistory.length > 0) {
                metrics.route_coordinates = JSON.stringify(locationHistory);
            }

            // Remove undefined values
            Object.keys(metrics).forEach(key => metrics[key] === undefined && delete metrics[key]);

            apiUpdateExercise(serverSessionId, metrics).catch((err: any) => {
                console.warn('[API] Sync failed:', err?.message);
            });
        }, 5000);

        return () => {
            if (syncIntervalRef.current) {
                clearInterval(syncIntervalRef.current);
            }
        };
    }, [serverSessionId, workoutStatus, workoutMetrics, currentLocation, locationHistory, autoPauseEnabled, audioCuesEnabled, estimatedPower, locationName]);

    // Smart Scale functions
    const handleScanScale = async () => {
        if (!icDeviceManager.isAvailable()) {
            Alert.alert('Not Available', 'Smart Scale is only available on iOS');
            return;
        }

        try {
            setIsScanning(true);
            setScannedDevices([]);
            await icDeviceManager.startScan();

            // Stop scanning after 10 seconds
            setTimeout(async () => {
                await icDeviceManager.stopScan();
                setIsScanning(false);
            }, 10000);
        } catch (error) {
            console.error('Failed to scan for scales:', error);
            setIsScanning(false);
        }
    };

    const handleConnectScale = async (macAddress: string) => {
        try {
            await icDeviceManager.connectDevice(macAddress);
        } catch (error) {
            console.error('Failed to connect to scale:', error);
            Alert.alert('Connection Failed', 'Could not connect to the scale');
        }
    };

    // HR source handlers
    const handleHRCardPress = () => {
        setHrSourceModalVisible(true);
    };

    const handleSelectCameraPPG = () => {
        setHrSourceModalVisible(false);
        setHrSource('camera');
        setShowHeartRateCamera(true);
    };

    const handleSelectBLE = () => {
        setHrSourceModalVisible(false);
        setBleHRDevices([]);
        setBleScanModalVisible(true);
        setBleScanningHR(true);
        BLEHeartRateService.startScan();
        setTimeout(() => setBleScanningHR(false), 15000);
    };

    const handleConnectBLEDevice = async (deviceId: string) => {
        setBleScanningHR(false);
        BLEHeartRateService.stopScan();
        await BLEHeartRateService.connectToDevice(deviceId);
    };

    const handleDisconnectBLE = async () => {
        await BLEHeartRateService.disconnect();
        await BLEHeartRateService.clearSavedDevice();
        SensorService.stopBLEHeartRate();
        setBleHRConnected(false);
        setBleHRDeviceName(null);
        setHrSource('none');
    };

    const handleCloseCamera = () => {
        setShowHeartRateCamera(false);
        if (hrSource === 'camera') setHrSource('none');
    };

    // Theme-aware colors
    const cardGradient = mode === 'light'
        ? ['#F1F5F9', '#E2E8F0']
        : ['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)'];
    const cardBorderColor = mode === 'light' ? 'rgba(0, 0, 0, 0.08)' : 'rgba(55, 65, 81, 0.50)';
    const textColor = mode === 'light' ? '#1F2937' : Colors.white;
    const subtextColor = mode === 'light' ? '#6B7280' : '#9CA3AF';
    const exerciseTimeColor = mode === 'light' ? '#000000' : '#9CA3AF';
    const statCardBg = mode === 'light' ? 'rgba(241, 245, 249, 0.90)' : 'rgba(17, 24, 39, 0.60)';
    const zoneBarBg = mode === 'light' ? '#E2E8F0' : '#374151';
    const zoneBarActiveBg = mode === 'light' ? '#F1F5F9' : '#1F2937';
    const intervalButtonGradient = mode === 'light'
        ? ['#E2E8F0', '#CBD5E1']
        : ['#374151', '#1F2937'];
    const switchTrackFalse = mode === 'light' ? '#CBD5E1' : '#374151';
     const Darkcolorset = mode === 'light' ? Colors.black : Colors.white;

    // Compute live HR zone data from tracked durations
    const totalZoneTime = hrZoneDurations.reduce((sum: number, d: number) => sum + d, 0) || 1;
    const formatZoneTime = (seconds: number): string => {
        if (seconds < 60) return `${Math.round(seconds)}s`;
        const mins = Math.floor(seconds / 60);
        const secs = Math.round(seconds % 60);
        return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
    };

    const heartRateZones = [
        { zone: 1, gradientColors: ['#60A5FA', '#3B82F6'], progress: hrZoneDurations[0] / totalZoneTime, time: formatZoneTime(hrZoneDurations[0]), isActive: workoutMetrics.heartRateZone === 1 },
        { zone: 2, gradientColors: ['#4ADE80', '#22C55E'], progress: hrZoneDurations[1] / totalZoneTime, time: formatZoneTime(hrZoneDurations[1]), isActive: workoutMetrics.heartRateZone === 2 },
        { zone: 3, gradientColors: ['#F6BB3E', '#FFB10E'], progress: hrZoneDurations[2] / totalZoneTime, time: formatZoneTime(hrZoneDurations[2]), isActive: workoutMetrics.heartRateZone === 3 },
        { zone: 4, gradientColors: ['#F97316', '#EA580C'], progress: hrZoneDurations[3] / totalZoneTime, time: formatZoneTime(hrZoneDurations[3]), isActive: workoutMetrics.heartRateZone === 4 },
        { zone: 5, gradientColors: ['#C084FC', '#A855F7'], progress: hrZoneDurations[4] / totalZoneTime, time: formatZoneTime(hrZoneDurations[4]), isActive: workoutMetrics.heartRateZone === 5 },
    ];

    const handleGoBack = () => {
        navigation.goBack();
    };

    const handlePressLogo = () => {
        navigation.reset({
            index: 0,
            routes: [{ name: 'Main' }],
        });
    };

    const handlePause = () => {
        if (workoutStatus === 'idle') {
            // Check if a data source is enabled in Fitness Settings (platform-aware)
            const hasDataSource = Platform.OS === 'ios'
                ? healthKitEnabled
                : (healthConnectEnabled || googleFitEnabled);
            if (!hasDataSource) {
                const sourceName = Platform.OS === 'ios' ? 'HealthKit' : 'Health Connect or Google Fit';
                Alert.alert(
                    'Data Source Required',
                    `Please enable ${sourceName} in Fitness Settings to track your workout data.`,
                    [{ text: 'OK' }]
                );
                return;
            }
            // First press: start the workout (local SDK)
            startWorkout(exerciseName);
        } else if (workoutIsPaused) {
            resumeWorkout();
            // Also resume on backend
            if (serverSessionId) {
                apiUpdateExercise(serverSessionId, { status: 'active' }).catch((err: any) => {
                    console.warn('[API] Resume failed:', err?.message);
                });
            }
        } else {
            hookPauseWorkout();
            // Also pause on backend
            if (serverSessionId) {
                apiUpdateExercise(serverSessionId, { status: 'paused' }).catch((err: any) => {
                    console.warn('[API] Pause failed:', err?.message);
                });
            }
        }
    };

    const handleFinish = async () => {
        // Stop sync interval
        if (syncIntervalRef.current) {
            clearInterval(syncIntervalRef.current);
        }

        // CRITICAL: Capture metrics snapshot BEFORE finishWorkout resets them
        const snapshot = getMetricsSnapshot();

        // Finish local SDK workout (this resets metrics after 100ms)
        await hookFinishWorkout();

        // Build final data from snapshot (not from workoutMetrics which is now reset)
        const durationMin = snapshot.duration > 0 ? Math.ceil(snapshot.duration / 60) : 1;
        const distanceKm = snapshot.distance > 0 ? parseFloat((snapshot.distance / 1000).toFixed(3)) : 0;
        const paceStr = snapshot.avgPace > 0
            ? `${Math.floor(snapshot.avgPace / 60)}:${String(snapshot.avgPace % 60).padStart(2, '0')}`
            : undefined;

        // Compute training load: duration(min) x avg_hr_intensity
        const userMaxHR = 220 - 30;
        const trainingLoad = snapshot.avgHeartRate > 0
            ? Math.round(durationMin * (snapshot.avgHeartRate / userMaxHR) * 100)
            : Math.round(durationMin * 50); // fallback

        // Build HR zones data for API
        const ZONE_RANGES = [
            { min: 0, max: Math.round(userMaxHR * 0.5), label: 'Easy' },
            { min: Math.round(userMaxHR * 0.5), max: Math.round(userMaxHR * 0.6), label: 'Aerobic' },
            { min: Math.round(userMaxHR * 0.6), max: Math.round(userMaxHR * 0.7), label: 'Tempo' },
            { min: Math.round(userMaxHR * 0.7), max: Math.round(userMaxHR * 0.8), label: 'Threshold' },
            { min: Math.round(userMaxHR * 0.8), max: userMaxHR, label: 'Max' },
        ];
        const hrZones: Record<string, any> = {};
        snapshot.hrZoneDurations.forEach((dur: number, i: number) => {
            hrZones[`zone${i + 1}`] = {
                min_hr: ZONE_RANGES[i].min,
                max_hr: ZONE_RANGES[i].max,
                duration_seconds: Math.round(dur),
                label: ZONE_RANGES[i].label,
            };
        });

        const finalMetrics: Record<string, any> = {
            duration_minutes: durationMin,
            calories: snapshot.calories > 0 ? snapshot.calories : undefined,
            distance_km: distanceKm > 0 ? distanceKm : undefined,
            pace_per_km: paceStr,
            steps: snapshot.steps > 0 ? snapshot.steps : undefined,
            avg_heart_rate: snapshot.avgHeartRate > 0 ? snapshot.avgHeartRate : undefined,
            max_heart_rate: snapshot.maxHeartRate > 0 ? snapshot.maxHeartRate : undefined,
            min_heart_rate: snapshot.minHeartRate > 0 ? snapshot.minHeartRate : undefined,
            heart_rate_data: snapshot.heartRateHistory.length > 0 ? JSON.stringify(snapshot.heartRateHistory) : undefined,
            hr_zones: Object.values(hrZones).some((z: any) => z.duration_seconds > 0) ? JSON.stringify(hrZones) : undefined,
            avg_cadence: snapshot.cadence > 0 ? snapshot.cadence : undefined,
            avg_power: snapshot.power > 0 ? snapshot.power : undefined,
            elevation_gain: snapshot.elevation > 0 ? Math.round(snapshot.elevation) : undefined,
            training_load: trainingLoad,
            status: 'completed',
        };

        // Use locationHistory if available, otherwise fall back to currentLocation
        const routeData = locationHistory.length > 0
            ? locationHistory
            : (currentLocation ? [currentLocation] : []);

        if (routeData.length > 0) {
            finalMetrics.route_coordinates = JSON.stringify(routeData);
        }

        // Remove undefined values
        Object.keys(finalMetrics).forEach(key => finalMetrics[key] === undefined && delete finalMetrics[key]);

        // AWAIT API update — ensures data is saved before navigating
        console.log('[Finish] Sending coordinates:', routeData.length, 'points', routeData.length > 0 ? `First: ${routeData[0].latitude.toFixed(5)},${routeData[0].longitude.toFixed(5)}` : 'NONE');
        if (serverSessionId) {
            try {
                await apiUpdateExercise(serverSessionId, finalMetrics);
                console.log('[Finish] API update successful');
            } catch (err: any) {
                console.warn('[API] Finish update failed:', err?.message);
            }
        }

        // Navigate — CompleteScreen will fetch from API, with snapshot as fallback
        navigation.navigate('ExerciseCompleteScreen', {
            exerciseId: serverSessionId,
            exerciseName,
            exerciseType,
            exerciseTime,
            gradientColors,
            // Pass snapshot as fallback for fields API may not return
            workoutSnapshot: {
                pace_per_km: paceStr,
                avg_heart_rate: snapshot.avgHeartRate > 0 ? snapshot.avgHeartRate : undefined,
                max_heart_rate: snapshot.maxHeartRate > 0 ? snapshot.maxHeartRate : undefined,
                min_heart_rate: snapshot.minHeartRate > 0 ? snapshot.minHeartRate : undefined,
                heart_rate_data: snapshot.heartRateHistory.length > 0 ? snapshot.heartRateHistory : undefined,
                duration_minutes: durationMin,
                distance_km: distanceKm > 0 ? distanceKm : undefined,
                calories: snapshot.calories > 0 ? snapshot.calories : undefined,
                steps: snapshot.steps > 0 ? snapshot.steps : undefined,
                elevation_gain: snapshot.elevation > 0 ? Math.round(snapshot.elevation) : undefined,
                training_load: trainingLoad,
                hr_zones: Object.values(hrZones).some((z: any) => z.duration_seconds > 0) ? hrZones : undefined,
                route_coordinates: routeData.length > 0 ? routeData : undefined,
            },
        });
    };

    const handleDiscard = () => {
        Alert.alert(
            'Discard Workout',
            'Are you sure you want to discard this workout?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Discard',
                    style: 'destructive',
                    onPress: async () => {
                        // Stop sync interval
                        if (syncIntervalRef.current) {
                            clearInterval(syncIntervalRef.current);
                        }
                        // Delete exercise record from backend
                        if (serverSessionId) {
                            apiDeleteExercise(serverSessionId).catch((err: any) => {
                                console.warn('[API] Discard failed:', err?.message);
                            });
                        }
                        navigation.goBack();
                    },
                },
            ]
        );
    };

    const handleInterval = () => {
        console.log('Interval pressed');
    };

    const EXERCISE_ICON_MAP: Record<string, React.ReactNode> = {
        outdoor_run: <OutdoorRun width={20} height={20} />,
        running: <OutdoorRun width={20} height={20} />,
        outdoor_cycle: <OutdoorCycle width={20} height={20} />,
        outdoor_cycling: <OutdoorCycle width={20} height={20} />,
        cycling: <OutdoorCycle width={20} height={20} />,
        walking: <Walkingpeopel width={20} height={20} />,
        hiking: <Walkingpeopel width={20} height={20} />,
    };

    const renderExerciseIcon = () => {
        return EXERCISE_ICON_MAP[exerciseType] || <OutdoorRun width={20} height={20} />;
    };


    const handleMenuPress = () => {
    navigation.navigate('ExerciseHistoryScreen');
  };


    return (
        <AppView style={[styles.container, { backgroundColor: theme.homeBg, paddingTop: insets.top }]}>

         <MentalHealthHeaderBar onMenuPress={handleMenuPress} />
            <AppText style={[styles.pageTitle, { color: theme.text }]}>Exercise Progress</AppText>

            <ScrollView
                style={styles.content}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
            >
                {/* Exercise Info Card */}
                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => {
                        navigation.navigate('ExerciseLogScreen', { selectedExercise: exerciseName });
                    }}
                >
                    <GradientCard
                        colors={cardGradient}
                        style={[styles.exerciseCardWrapper, { borderColor: cardBorderColor }]}
                        contentStyle={styles.exerciseCardContent}
                    >
                        <View style={styles.exerciseCardLeft}>
                            <Text style={[styles.exerciseName, { color: textColor }]}>{exerciseName}</Text>
                            <Text style={[styles.exerciseTime, { color: exerciseTimeColor }]}>{exerciseTime}</Text>
                            <View style={styles.activeStatus}>
                                <View style={[styles.activeDot, { backgroundColor: workoutIsActive ? '#10B981' : workoutIsPaused ? '#EAB308' : '#9CA3AF' }]} />
                                <Text style={styles.activeText}>
                                    {workoutIsActive ? 'Active' : workoutIsPaused ? 'Paused' : 'Ready'}
                                </Text>
                            </View>
                        </View>
                        <View style={styles.exerciseIconWrapper}>
                            <LinearGradient
                                colors={['#10B981', '#34D399']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={StyleSheet.absoluteFillObject}
                            />
                            <View style={styles.exerciseIconContent}>
                                {renderExerciseIcon()}
                            </View>
                        </View>
                    </GradientCard>
                </TouchableOpacity>

                <GradientCard
                    colors={cardGradient}
                    style={[styles.controlPanelWrapper, { borderColor: cardBorderColor }]}
                    contentStyle={styles.controlPanelContent}
                >
                    <View style={styles.FlexStyles}>
                       <Durationclock />
                       <Text style={styles.DurationTextStyle}>Duration</Text>
                       <Text style={[styles.DurationTextStyleTwo,{color: Darkcolorset}]}>{workoutMetrics.duration > 0 ? hookFormatDuration(workoutMetrics.duration) : '--:--'}</Text>
                    </View>
                    <View style={styles.controlButtonsRow}>
                        {/* Pause Button */}
                        <TouchableOpacity
                            style={styles.controlButtonContainer}
                            onPress={handlePause}
                            activeOpacity={0.8}
                        >
                            <View style={styles.pauseButtonShadow}>
                                <GradientCard
                                    colors={workoutIsActive ? ['#EAB308', '#F97316'] : ['#EAB308', '#F97316']}
                                    style={styles.pauseButtonWrapper}
                                    contentStyle={styles.pauseButtonContent}
                                >
                                    {workoutIsActive ? (
                                        <View style={styles.pauseIconContainer}>
                                            <View style={styles.pauseBar} />
                                            <View style={styles.pauseBar} />
                                        </View>
                                    ) : (
                                        <AppIcons name="play" type="Feather" size={22} color={Colors.white} />
                                    )}
                                </GradientCard>
                            </View>
                            <Text style={styles.pauseButtonLabel}>
                                {workoutStatus === 'idle' ? 'Start' : workoutIsPaused ? 'Resume' : 'Pause'}
                            </Text>
                        </TouchableOpacity>

                        {/* Finish Button */}
                        <TouchableOpacity
                            style={styles.controlButtonContainer}
                            onPress={handleFinish}
                            activeOpacity={0.8}
                        >
                            <View style={styles.finishButtonShadow}>
                                <GradientCard
                                    colors={['#EF4444', '#DC2626']}
                                    style={styles.finishButtonWrapper}
                                    contentStyle={styles.finishButtonContent}
                                >
                                    <View style={styles.stopIcon} />
                                </GradientCard>
                            </View>
                            <Text style={styles.finishButtonLabel}>Finish</Text>
                        </TouchableOpacity>

                        {/* Interval/Lock Button */}
                        <TouchableOpacity
                            style={styles.controlButtonContainer}
                            onPress={handleInterval}
                            activeOpacity={0.8}
                        >
                            <GradientCard
                                colors={intervalButtonGradient}
                                style={styles.intervalButtonWrapper}
                                contentStyle={styles.intervalButtonContent}
                            >
                                <AppIcons name="lock" type="FontAwesome5" size={22} color={subtextColor} />
                            </GradientCard>
                            <Text style={[styles.intervalButtonLabel, { color: subtextColor }]}>Interval</Text>
                        </TouchableOpacity>
                    </View>
                </GradientCard>
                {/* Stats Section */}
                <GradientCard
                    colors={cardGradient}
                    style={[styles.statsContainerWrapper, { borderColor: cardBorderColor }]}
                    contentStyle={styles.statsContainerContent}
                >
                    {/* Row 1 */}
                    <View style={styles.statsRow}>
                        {/* HR Card - Tappable */}
                        <TouchableOpacity
                            style={[styles.statCard, styles.statCardHR, { backgroundColor: statCardBg }]}
                            onPress={handleHRCardPress}
                            activeOpacity={0.7}
                        >
                            <View style={styles.statCardHeader}>
                                <AppIcons name="heart" type="Entypo" size={12} color="#EF4444"  />
                                <Text style={[styles.statCardLabel, { color: subtextColor }]} numberOfLines={1}>HR</Text>
                                {hrSource !== 'none' && (
                                    <View style={styles.hrSourceBadge}>
                                        <View style={styles.hrSourceDot} />
                                    </View>
                                )}
                            </View>
                            <Text style={[styles.statCardValue, { color: textColor }]} numberOfLines={1} adjustsFontSizeToFit>{workoutMetrics.heartRate > 0 ? workoutMetrics.heartRate : '--'}</Text>
                            <Text style={[styles.statCardUnit, { color: subtextColor }]} numberOfLines={1}>
                                {hrSource === 'ble' ? 'BLE' : hrSource === 'camera' ? 'PPG' : 'bpm'}
                            </Text>
                        </TouchableOpacity>

                        {/* Zone Card */}
                        <View style={[styles.statCard, styles.statCardZone, { backgroundColor: statCardBg }]}>
                            <View style={styles.statCardHeader}>
                                <ZoneSvg />
                                <Text style={[styles.statCardLabel, { color: subtextColor }]} numberOfLines={1}>Zone</Text>
                            </View>
                            <Text style={[styles.statCardValue, { color: textColor }]} numberOfLines={1} adjustsFontSizeToFit>{workoutMetrics.heartRateZone > 0 ? workoutMetrics.heartRateZone : '--'}</Text>
                            <Text style={[styles.statCardUnit, { color: subtextColor }]} numberOfLines={1}>{getZoneName(workoutMetrics.heartRateZone)}</Text>
                        </View>

                        {/* Pace Card */}
                        <View style={[styles.statCard, styles.statCardPace, { backgroundColor: statCardBg }]}>
                            <View style={styles.statCardHeader}>
                                <PaceSvg />
                                <Text style={[styles.statCardLabel, { color: subtextColor }]} numberOfLines={1}>Pace</Text>
                            </View>
                            <Text style={[styles.statCardValue, { color: textColor }]} numberOfLines={1} adjustsFontSizeToFit>{formatPace(workoutMetrics.pace)}</Text>
                            <Text style={[styles.statCardUnit, { color: subtextColor }]} numberOfLines={1}>min/km</Text>
                        </View>
                    </View>

                    {/* Row 2 */}
                    <View style={styles.statsRow}>
                        {/* Cadence Card */}
                        <View style={[styles.statCard, styles.statCardCadence, { backgroundColor: statCardBg }]}>
                            <View style={styles.statCardHeader}>
                                <AppIcons name="sync" type="FontAwesome5" size={12} color="#A855F7" />
                                <Text style={[styles.statCardLabel, { color: subtextColor }]} numberOfLines={1}>Cadence</Text>
                            </View>
                            <Text style={[styles.statCardValue, { color: textColor }]} numberOfLines={1} adjustsFontSizeToFit>{workoutMetrics.cadence > 0 ? workoutMetrics.cadence : '--'}</Text>
                            <Text style={[styles.statCardUnit, { color: subtextColor }]} numberOfLines={1}>spm</Text>
                        </View>

                        {/* Power Card */}
                        <View style={[styles.statCard, styles.statCardPower, { backgroundColor: statCardBg }]}>
                            <View style={styles.statCardHeader}>
                                <PowerSvg />
                                <Text style={[styles.statCardLabel, { color: subtextColor }]} numberOfLines={1}>Power</Text>
                            </View>
                            <Text style={[styles.statCardValue, { color: textColor }]} numberOfLines={1} adjustsFontSizeToFit>{estimatedPower > 0 ? estimatedPower : '--'}</Text>
                            <Text style={[styles.statCardUnit, { color: subtextColor }]} numberOfLines={1}>watts</Text>
                        </View>

                        {/* Elevation Card */}
                        <View style={[styles.statCard, styles.statCardElevation, { backgroundColor: statCardBg }]}>
                            <View style={styles.statCardHeader}>
                                <AppIcons name="mountain" type="FontAwesome5" size={12} color="#14B8A6" solid />
                                <Text style={[styles.statCardLabel, { color: subtextColor }]} numberOfLines={1}>Elevation</Text>
                            </View>
                            <Text style={[styles.statCardValue, { color: textColor }]} numberOfLines={1} adjustsFontSizeToFit>{workoutMetrics.elevation > 0 ? Math.round(workoutMetrics.elevation) : (workoutStatus !== 'idle' ? '0' : '--')}</Text>
                            <Text style={[styles.statCardUnit, { color: subtextColor }]} numberOfLines={1}>meters</Text>
                        </View>
                    </View>
                </GradientCard>

                {/* Smart Scale Section When I tap on Scan from Smart Scale C:\FitnessApp\src\screens\Fitness\ExerciseLogTab\ExerciseProgressScreen.tsx I'm     getting error in alert that Not Available Smart Scale is only available on iOS  */}
                {/* <GradientCard
                    colors={cardGradient}
                    style={[styles.statsContainerWrapper, { borderColor: cardBorderColor }]}
                    contentStyle={styles.statsContainerContent}
                >
                    <View style={styles.scaleHeader}>
                        <View style={styles.scaleHeaderLeft}>
                            <SmartScale width={20} height={20} />
                            <Text style={[styles.scaleHeaderTitle, { color: textColor }]}>Smart Scaless</Text>
                        </View>
                        <TouchableOpacity
                            onPress={handleScanScale}
                            disabled={isScanning}
                            style={[styles.scanButton, isScanning && styles.scanButtonDisabled]}
                        >
                            
                            {isScanning ? (
                                <ActivityIndicator size="small" color="#10B981" />
                            ) : (
                                <Text style={styles.scanButtonText}>
                                    {scaleConnected ? 'Connected' : 'Scan'}
                                </Text>
                            )}
                        </TouchableOpacity>
                    </View>

                    <View style={styles.statsRow}>
                        <View style={[styles.statCard, styles.statCardWeight, { backgroundColor: statCardBg }]}>
                            <View style={styles.statCardHeader}>
                                <AppIcons name="weight" type="FontAwesome5" size={12} color="#8B5CF6" />
                                <Text style={[styles.statCardLabel, { color: subtextColor }]} numberOfLines={1}>Weight</Text>
                            </View>
                            <Text style={[styles.statCardValue, { color: textColor }]} numberOfLines={1} adjustsFontSizeToFit>
                                {scaleData?.weight_kg?.toFixed(1) || '--'}
                            </Text>
                            <Text style={[styles.statCardUnit, { color: subtextColor }]} numberOfLines={1}>kg</Text>
                        </View>

                        <View style={[styles.statCard, styles.statCardBMI, { backgroundColor: statCardBg }]}>
                            <View style={styles.statCardHeader}>
                                <AppIcons name="chart-line" type="FontAwesome5" size={12} color="#3B82F6" />
                                <Text style={[styles.statCardLabel, { color: subtextColor }]} numberOfLines={1}>BMI</Text>
                            </View>
                            <Text style={[styles.statCardValue, { color: textColor }]} numberOfLines={1} adjustsFontSizeToFit>
                                {scaleData?.bmi?.toFixed(1) || '--'}
                            </Text>
                            <Text style={[styles.statCardUnit, { color: subtextColor }]} numberOfLines={1}>index</Text>
                        </View>

                        <View style={[styles.statCard, styles.statCardFat, { backgroundColor: statCardBg }]}>
                            <View style={styles.statCardHeader}>
                                <AppIcons name="fire" type="FontAwesome5" size={12} color="#F59E0B" />
                                <Text style={[styles.statCardLabel, { color: subtextColor }]} numberOfLines={1}>Body Fat</Text>
                            </View>
                            <Text style={[styles.statCardValue, { color: textColor }]} numberOfLines={1} adjustsFontSizeToFit>
                                {scaleData?.bodyFatPercent?.toFixed(1) || '--'}
                            </Text>
                            <Text style={[styles.statCardUnit, { color: subtextColor }]} numberOfLines={1}>%</Text>
                        </View>
                    </View>

                    <View style={styles.statsRow}>
                        <View style={[styles.statCard, styles.statCardMuscle, { backgroundColor: statCardBg }]}>
                            <View style={styles.statCardHeader}>
                                <AppIcons name="dumbbell" type="FontAwesome5" size={12} color="#EC4899" />
                                <Text style={[styles.statCardLabel, { color: subtextColor }]} numberOfLines={1}>Muscle</Text>
                            </View>
                            <Text style={[styles.statCardValue, { color: textColor }]} numberOfLines={1} adjustsFontSizeToFit>
                                {scaleData?.musclePercent?.toFixed(1) || '--'}
                            </Text>
                            <Text style={[styles.statCardUnit, { color: subtextColor }]} numberOfLines={1}>%</Text>
                        </View>

                        <View style={[styles.statCard, styles.statCardWater, { backgroundColor: statCardBg }]}>
                            <View style={styles.statCardHeader}>
                                <AppIcons name="tint" type="FontAwesome5" size={12} color="#06B6D4" />
                                <Text style={[styles.statCardLabel, { color: subtextColor }]} numberOfLines={1}>Water</Text>
                            </View>
                            <Text style={[styles.statCardValue, { color: textColor }]} numberOfLines={1} adjustsFontSizeToFit>
                                {scaleData?.moisturePercent?.toFixed(1) || '--'}
                            </Text>
                            <Text style={[styles.statCardUnit, { color: subtextColor }]} numberOfLines={1}>%</Text>
                        </View>

                        <View style={[styles.statCard, styles.statCardBone, { backgroundColor: statCardBg }]}>
                            <View style={styles.statCardHeader}>
                                <AppIcons name="bone" type="FontAwesome5" size={12} color="#9CA3AF" />
                                <Text style={[styles.statCardLabel, { color: subtextColor }]} numberOfLines={1}>Bone</Text>
                            </View>
                            <Text style={[styles.statCardValue, { color: textColor }]} numberOfLines={1} adjustsFontSizeToFit>
                                {scaleData?.boneMass?.toFixed(1) || '--'}
                            </Text>
                            <Text style={[styles.statCardUnit, { color: subtextColor }]} numberOfLines={1}>kg</Text>
                        </View>
                    </View>

                    <View style={styles.statsRow}>
                        <View style={[styles.statCard, styles.statCardBMR, { backgroundColor: statCardBg }]}>
                            <View style={styles.statCardHeader}>
                                <AppIcons name="heartbeat" type="FontAwesome5" size={12} color="#EF4444" />
                                <Text style={[styles.statCardLabel, { color: subtextColor }]} numberOfLines={1}>BMR</Text>
                            </View>
                            <Text style={[styles.statCardValue, { color: textColor }]} numberOfLines={1} adjustsFontSizeToFit>
                                {scaleData?.bmr || '--'}
                            </Text>
                            <Text style={[styles.statCardUnit, { color: subtextColor }]} numberOfLines={1}>kcal</Text>
                        </View>

                        <View style={[styles.statCard, styles.statCardVisceral, { backgroundColor: statCardBg }]}>
                            <View style={styles.statCardHeader}>
                                <AppIcons name="exclamation-triangle" type="FontAwesome5" size={12} color="#F97316" />
                                <Text style={[styles.statCardLabel, { color: subtextColor }]} numberOfLines={1}>Visceral</Text>
                            </View>
                            <Text style={[styles.statCardValue, { color: textColor }]} numberOfLines={1} adjustsFontSizeToFit>
                                {scaleData?.visceralFat?.toFixed(1) || '--'}
                            </Text>
                            <Text style={[styles.statCardUnit, { color: subtextColor }]} numberOfLines={1}>level</Text>
                        </View>

                        <View style={[styles.statCard, styles.statCardScore, { backgroundColor: statCardBg }]}>
                            <View style={styles.statCardHeader}>
                                <AppIcons name="star" type="FontAwesome5" size={12} color="#10B981" solid />
                                <Text style={[styles.statCardLabel, { color: subtextColor }]} numberOfLines={1}>Score</Text>
                            </View>
                            <Text style={[styles.statCardValue, { color: textColor }]} numberOfLines={1} adjustsFontSizeToFit>
                                {scaleData?.bodyScore?.toFixed(0) || '--'}
                            </Text>
                            <Text style={[styles.statCardUnit, { color: subtextColor }]} numberOfLines={1}>pts</Text>
                        </View>
                    </View>
                </GradientCard> */}

                {/* Map Section */}
                <View style={styles.mapSection}>
                    <View style={styles.mapContainer}>
                        <MapView
                            ref={mapRef}
                            style={styles.map}
                            provider={PROVIDER_GOOGLE}
                            initialRegion={initialRegion}
                            mapType="standard"
                            showsUserLocation={true}
                            showsMyLocationButton={false}
                            followsUserLocation={Platform.OS === 'ios'}
                            customMapStyle={mode === 'dark' ? darkMapStyle : lightMapStyle}
                            onMapReady={handleMapReady}
                            onUserLocationChange={handleUserLocationChange}
                        >
                            {/* Route Polyline */}
                            {routeCoordinates.length > 1 && (
                            <Polyline
                                coordinates={routeCoordinates}
                                strokeColor="#22D3EE"
                                strokeWidth={4}
                            />
                            )}

                            {/* Location History Trail */}
                            {locationHistory.length > 1 && (
                                <Polyline
                                    coordinates={locationHistory}
                                    strokeColor="#10B981"
                                    strokeWidth={5}
                                    lineDashPattern={[0]}
                                />
                            )}

                            {/* Current Location Marker */}
                            {currentLocation && (
                                <Marker
                                    coordinate={currentLocation}
                                    title="You are here"
                                    anchor={{ x: 0.5, y: 0.5 }}
                                >
                                    <View style={styles.currentLocationMarker}>
                                        <View style={styles.currentLocationMarkerInner} />
                                    </View>
                                </Marker>
                            )}

                            {/* Current Location Circle */}
                            {currentLocation && (
                                <Circle
                                    center={currentLocation}
                                    radius={30}
                                    fillColor="rgba(16, 185, 129, 0.2)"
                                    strokeColor="rgba(16, 185, 129, 0.5)"
                                    strokeWidth={2}
                                />
                            )}

                            {/* Start Point Marker */}
                            {locationHistory.length > 0 && (
                                <Marker
                                    coordinate={locationHistory[0]}
                                    title="Start"
                                    anchor={{ x: 0.5, y: 0.5 }}
                                >
                                    <View style={styles.startMarker}>
                                        <Text style={styles.startMarkerText}>S</Text>
                                    </View>
                                </Marker>
                            )}
                        </MapView>

                        {/* Loading Overlay */}
                        {isLoadingRoute && (
                            <View style={styles.loadingOverlay}>
                                <ActivityIndicator size="large" color="#22D3EE" />
                                <Text style={styles.loadingText}>Computing route...</Text>
                            </View>
                        )}

                        {/* GPS Active Badge */}
                        <View style={[
                            styles.gpsActiveBadge,
                            locationPermissionGranted && styles.gpsActiveBadgeActive
                        ]}>
                            <View style={[
                                styles.gpsActiveDot,
                                locationPermissionGranted ? styles.gpsActiveDotGreen : styles.gpsActiveDotRed
                            ]} />
                            <Text style={styles.gpsActiveText}>
                                {locationPermissionGranted ? 'GPS Active' : 'GPS Off'}
                            </Text>
                        </View>

                        {/* Current Location Label */}
                        <View style={styles.locationLabelContainer}>
                            <Text style={styles.locationLabelTitle}>Current Location</Text>
                            <Text style={styles.locationLabelName}>{locationName}</Text>
                        </View>

                        {/* My Location Button */}
                        <TouchableOpacity
                            style={styles.myLocationButton}
                            onPress={() => {
                                try {
                                    // INSTANT: use whatever location we have right now
                                    const instant = currentLocation || cachedLocation;
                                    if (instant) {
                                        setCurrentLocation(instant);
                                        setLocationPermissionGranted(true);
                                        setLocationName('Current Location');
                                        if (mapReadyRef.current && mapRef.current) {
                                            mapRef.current.animateToRegion({
                                                latitude: instant.latitude,
                                                longitude: instant.longitude,
                                                latitudeDelta: 0.008,
                                                longitudeDelta: 0.008,
                                            }, 300);
                                        }
                                        // Also trigger background refresh for fresh coords
                                        refreshCtxLocation();
                                        return;
                                    }

                                    // No cached location at all — must fetch fresh
                                    setLocationName('Fetching...');
                                    Geolocation.getCurrentPosition(
                                        (pos) => {
                                            try {
                                                const { latitude, longitude } = pos.coords;
                                                applyLocationFix(latitude, longitude, 'Manual');
                                                if (mapReadyRef.current && mapRef.current) {
                                                    mapRef.current.animateToRegion({
                                                        latitude,
                                                        longitude,
                                                        latitudeDelta: 0.008,
                                                        longitudeDelta: 0.008,
                                                    }, 300);
                                                }
                                            } catch (e) {
                                                console.warn('[Location] Manual fix error:', e);
                                            }
                                        },
                                        (err) => {
                                            console.warn('[Location] Manual fetch failed:', err?.message || err);
                                            setLocationName('Location unavailable');
                                        },
                                        { enableHighAccuracy: false, timeout: 5000, maximumAge: 60000 },
                                    );
                                } catch (e) {
                                    console.warn('[Location] Button press error:', e);
                                    setLocationName('Location unavailable');
                                }
                            }}
                        >
                            <AppIcons name="my-location" type="MaterialIcons" size={22} color="#fff" />
                        </TouchableOpacity>

                        {/* Route Info Badge */}
                        {routeInfo && (
                            <View style={styles.routeInfoBadge}>
                                <Text style={styles.routeInfoText}>
                                    {routeInfo.distanceText} • {routeInfo.durationText}
                                </Text>
                            </View>
                        )}
                    </View>
                </View>

                {/* Heart Rate Zones Card */}
                <GradientCard
                    colors={cardGradient}
                    style={[styles.hrZonesCardWrapper, { borderColor: cardBorderColor }]}
                    contentStyle={styles.hrZonesCardContent}
                >
                    {/* Header */}
                    <View style={styles.hrZonesHeader}>
                        <View style={styles.hrZonesHeaderLeft}>
                            <AppIcons name="heart" type="Entypo" size={18} color="#EF4444" />
                            <Text style={[styles.hrZonesTitle, { color: textColor }]}>Heart Rate Zones</Text>
                        </View>
                        <Text style={styles.currentZoneBadge}>{workoutMetrics.heartRateZone > 0 ? `Zone ${workoutMetrics.heartRateZone}` : '--'}</Text>
                    </View>

                    {/* Zone Bars */}
                    <View style={styles.zonesContainer}>
                        {heartRateZones.map((item) => (
                            <View key={item.zone} style={styles.zoneRow}>
                                <Text style={[
                                    styles.zoneLabel,
                                    { color: subtextColor },
                                    item.isActive && styles.zoneLabelActive
                                ]}>
                                    Zone {item.zone}
                                </Text>
                                <View style={[
                                    styles.zoneBarContainer,
                                    { backgroundColor: zoneBarBg },
                                    item.isActive && [styles.zoneBarContainerActive, { backgroundColor: zoneBarActiveBg }]
                                ]}>
                                    <LinearGradient
                                        colors={item.gradientColors}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 0 }}
                                        style={[
                                            styles.zoneBarFill,
                                            { width: `${item.progress * 100}%` },
                                        ]}
                                    />
                                </View>
                                <Text style={[
                                    styles.zoneTime,
                                    { color: subtextColor },
                                    item.isActive && styles.zoneTimeActive
                                ]}>
                                    {item.time}
                                </Text>
                            </View>
                        ))}
                    </View>

                    {/* Current HR */}
                    <View style={[styles.currentHRContainer, { borderTopColor: cardBorderColor }]}>
                        <Text style={[styles.currentHRLabel, { color: subtextColor }]}>Current HR</Text>
                        <View style={styles.currentHRValueContainer}>
                            <Text style={[styles.currentHRValue, { color: textColor }]}>{workoutMetrics.heartRate > 0 ? workoutMetrics.heartRate : '--'}</Text>
                            <Text style={[styles.currentHRUnit, { color: subtextColor }]}>bpm</Text>
                            {workoutMetrics.heartRate > 0 && <View style={styles.currentHRDot} />}
                        </View>
                    </View>
                </GradientCard>

                {/* Toggle Cards Row */}
                <View style={styles.toggleCardsRow}>
                    {/* Auto-Pause Card */}
                    <GradientCard
                        colors={cardGradient}
                        style={[styles.toggleCardWrapper, { borderColor: cardBorderColor }]}
                        contentStyle={styles.toggleCardContent}
                    >
                        <View style={styles.toggleCardHeader}>
                            <View style={styles.toggleCardIconRow}>
                                <View style={styles.pauseIconSmall}>
                                    <AutoPuseSvg />
                                </View>
                                <Text style={[styles.toggleCardTitle, { color: subtextColor }]}>Auto-Pause</Text>
                            </View>
                            <Switch
                                value={autoPauseEnabled}
                                onValueChange={setAutoPauseEnabled}
                                trackColor={{ false: switchTrackFalse, true: '#3B82F6' }}
                                thumbColor={Colors.white}
                                ios_backgroundColor={switchTrackFalse}
                                style={styles.toggleSwitch}
                            />
                        </View>
                        <Text style={[styles.toggleCardSubtitle, { color: subtextColor }]}>Enabled</Text>
                    </GradientCard>

                    {/* Audio Cues Card */}
                    <GradientCard
                        colors={cardGradient}
                        style={[styles.toggleCardWrapper, { borderColor: cardBorderColor }]}
                        contentStyle={styles.toggleCardContent}
                    >
                        <View style={styles.toggleCardHeader}>
                            <View style={styles.toggleCardIconRow}>
                                <AppIcons name="volume-up" type="FontAwesome5" size={16} color="#10B981" />
                                <Text style={[styles.toggleCardTitle, { color: subtextColor }]}>Audio Cues</Text>
                            </View>
                            <Switch
                                value={audioCuesEnabled}
                                onValueChange={setAudioCuesEnabled}
                                trackColor={{ false: switchTrackFalse, true: '#10B981' }}
                                thumbColor={Colors.white}
                                ios_backgroundColor={switchTrackFalse}
                                style={styles.toggleSwitch}
                            />
                        </View>
                        <Text style={[styles.toggleCardSubtitle, { color: subtextColor }]}>Every 1 km</Text>
                    </GradientCard>
                </View>

                {/* Workout Status Section */}
                <GradientCard
                    colors={cardGradient}
                    style={[styles.workoutStatusCardWrapper, { borderWidth: 0, borderColor: mode === 'light' ? 'rgba(16, 185, 129, 0.20)' : 'rgba(16, 185, 129, 0.30)' }]}
                    contentStyle={styles.workoutStatusCardContent}
                >
                    <View style={styles.workoutStatusContentInner}>
                         <WorkoutRightSvg />
                        <Text style={styles.workoutStatusText}>
                            Workout in progress - All systems active
                        </Text>
                    </View>
                </GradientCard>

            </ScrollView>

            {/* HR Source Picker Modal */}
            <Modal
                visible={hrSourceModalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setHrSourceModalVisible(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setHrSourceModalVisible(false)}
                >
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Heart Rate Source</Text>
                        <Text style={styles.modalSubtitle}>Choose how to measure heart rate</Text>

                        <TouchableOpacity
                            style={styles.modalOption}
                            onPress={handleSelectCameraPPG}
                        >
                            <View style={[styles.modalOptionIcon, { backgroundColor: 'rgba(239, 68, 68, 0.15)' }]}>
                                <AppIcons name="camera" type="Feather" size={20} color="#EF4444" />
                            </View>
                            <View style={styles.modalOptionText}>
                                <Text style={styles.modalOptionTitle}>Camera PPG</Text>
                                <Text style={styles.modalOptionDesc}>Use phone camera to detect pulse</Text>
                            </View>
                            <AppIcons name="chevron-right" type="Feather" size={20} color="#9CA3AF" />
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.modalOption}
                            onPress={handleSelectBLE}
                        >
                            <View style={[styles.modalOptionIcon, { backgroundColor: 'rgba(59, 130, 246, 0.15)' }]}>
                                <AppIcons name="bluetooth" type="Feather" size={20} color="#3B82F6" />
                            </View>
                            <View style={styles.modalOptionText}>
                                <Text style={styles.modalOptionTitle}>Bluetooth Device</Text>
                                <Text style={styles.modalOptionDesc}>
                                    {bleHRConnected
                                        ? `Connected: ${bleHRDeviceName}`
                                        : 'Scan for BLE heart rate monitors'}
                                </Text>
                            </View>
                            <AppIcons name="chevron-right" type="Feather" size={20} color="#9CA3AF" />
                        </TouchableOpacity>

                        {bleHRConnected && (
                            <TouchableOpacity
                                style={[styles.modalOption, { borderColor: 'rgba(239, 68, 68, 0.3)' }]}
                                onPress={handleDisconnectBLE}
                            >
                                <View style={[styles.modalOptionIcon, { backgroundColor: 'rgba(239, 68, 68, 0.15)' }]}>
                                    <AppIcons name="bluetooth-off" type="MaterialCommunityIcons" size={20} color="#EF4444" />
                                </View>
                                <View style={styles.modalOptionText}>
                                    <Text style={[styles.modalOptionTitle, { color: '#EF4444' }]}>Disconnect {bleHRDeviceName}</Text>
                                </View>
                            </TouchableOpacity>
                        )}

                        <TouchableOpacity
                            style={styles.modalCancelButton}
                            onPress={() => setHrSourceModalVisible(false)}
                        >
                            <Text style={styles.modalCancelText}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>

            {/* BLE Scan Modal */}
            <Modal
                visible={bleScanModalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => {
                    setBleScanModalVisible(false);
                    BLEHeartRateService.stopScan();
                }}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => {
                        setBleScanModalVisible(false);
                        BLEHeartRateService.stopScan();
                    }}
                >
                    <View style={styles.modalContent} onStartShouldSetResponder={() => true}>
                        <Text style={styles.modalTitle}>BLE Heart Rate Devices</Text>
                        <Text style={styles.modalSubtitle}>
                            {bleScanningHR ? 'Scanning for nearby devices...' : 'Select a device to connect'}
                        </Text>

                        {bleScanningHR && (
                            <ActivityIndicator size="small" color="#3B82F6" style={{ marginVertical: 12 }} />
                        )}

                        {bleHRDevices.length === 0 && !bleScanningHR && (
                            <Text style={styles.bleNoDevicesText}>No heart rate devices found</Text>
                        )}

                        <FlatList
                            data={bleHRDevices}
                            keyExtractor={(item) => item.id}
                            style={styles.bleDeviceList}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={styles.bleDeviceItem}
                                    onPress={() => handleConnectBLEDevice(item.id)}
                                >
                                    <View style={styles.bleDeviceIcon}>
                                        <AppIcons name="bluetooth" type="Feather" size={16} color="#3B82F6" />
                                    </View>
                                    <View style={styles.bleDeviceInfo}>
                                        <Text style={styles.bleDeviceName}>{item.name}</Text>
                                        <Text style={styles.bleDeviceId}>
                                            {item.rssi != null ? `Signal: ${item.rssi} dBm` : item.id}
                                        </Text>
                                    </View>
                                    <AppIcons name="link" type="Feather" size={16} color="#9CA3AF" />
                                </TouchableOpacity>
                            )}
                        />

                        <TouchableOpacity
                            style={styles.modalCancelButton}
                            onPress={() => {
                                setBleScanModalVisible(false);
                                BLEHeartRateService.stopScan();
                            }}
                        >
                            <Text style={styles.modalCancelText}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>

            {/* Heart Rate Camera Modal */}
            <Modal
                visible={showHeartRateCamera}
                animationType="slide"
                onRequestClose={handleCloseCamera}
            >
                <HeartRateCamera
                    isVisible={showHeartRateCamera}
                    onClose={handleCloseCamera}
                    onHeartRateUpdate={(hr) => {
                        // HR is already forwarded via NativeSensorService
                    }}
                />
            </Modal>
        </AppView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingBottom: 100,
    },
    // Gradient card wrapper base style for iOS compatibility
    gradientCardWrapper: {
        borderRadius: moderateScale(16),
        overflow: 'hidden',
    },
    // Exercise Card wrapper styles
    exerciseCardWrapper: {
        borderRadius: moderateScale(16),
        overflow: 'hidden',
        borderWidth: 0.33,
        marginBottom: moderateScale(16),
        height: moderateScale(130),
    },
    exerciseIconWrapper: {
        borderRadius: moderateScale(8.348),
        overflow: 'hidden',
        width: moderateScale(53),
        height: moderateScale(48),
    },
    exerciseIconContent: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    // Control Panel wrapper styles
    controlPanelWrapper: {
        borderRadius: moderateScale(16),
        overflow: 'hidden',
        borderWidth: 0.33,
        marginBottom: 20,
    },
    controlPanelContent: {
        paddingVertical: moderateScale(10),
        paddingHorizontal: moderateScale(25),
    },
    FlexStyles: {
        flexDirection:'row',
        alignItems:'center',
        justifyContent:'center',
        paddingBottom:25,
        paddingTop:5,
    },
    DurationTextStyle: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
        color:'#9CA3AF',
        paddingHorizontal:10,
    },
    DurationTextStyleTwo: {
   fontSize: moderateScale(24),
        fontFamily: Fonts.InterBold,
        
    },
    // Pause Button shadow wrapper (outer - casts shadow, no overflow:hidden)
    pauseButtonShadow: {
        width: moderateScale(51.649),
        height: moderateScale(51.649),
        borderRadius: moderateScale(8069),
        marginBottom: moderateScale(12),
        shadowColor: 'rgba(249, 115, 22, 1)',
        shadowOffset: { width: 0, height: moderateScale(5) },
        shadowOpacity: 0.35,
        shadowRadius: moderateScale(10),
        elevation: 20,
    },
    // Pause Button wrapper styles (inner - clips gradient)
    pauseButtonWrapper: {
        width: moderateScale(51.649),
        height: moderateScale(51.649),
        borderRadius: moderateScale(8069),
        overflow: 'hidden',
    },
    pauseButtonContent: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    // Finish Button shadow wrapper (outer - casts shadow, no overflow:hidden)
    finishButtonShadow: {
        width: moderateScale(64.561),
        height: moderateScale(64.561),
        borderRadius: moderateScale(8069),
        marginBottom: moderateScale(12),
        shadowColor: 'rgba(239, 68, 68, 1)',
        shadowOffset: { width: 0, height: moderateScale(6) },
        shadowOpacity: 0.45,
        shadowRadius: moderateScale(12),
        elevation: 20,
    },
    // Finish Button wrapper styles (inner - clips gradient)
    finishButtonWrapper: {
        width: moderateScale(64.561),
        height: moderateScale(64.561),
        borderRadius: moderateScale(8069),
        overflow: 'hidden',
    },
    finishButtonContent: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    // Interval Button wrapper styles
    intervalButtonWrapper: {
        width: moderateScale(51.649),
        height: moderateScale(51.649),
        borderRadius: moderateScale(8069),
        overflow: 'hidden',
        marginBottom: moderateScale(12),
        shadowColor: 'rgba(0, 0, 0, 1)',
        shadowOffset: { width: 0, height: 3.228 },
        shadowOpacity: 0.1,
        shadowRadius: 12.105,
        elevation: 6,
    },
    intervalButtonContent: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    // Stats Container wrapper styles
    statsContainerWrapper: {
        borderRadius: moderateScale(16),
        overflow: 'hidden',
        borderWidth: 0.33,
        marginBottom: moderateScale(16),
    },
    statsContainerContent: {
        padding: moderateScale(16),
        paddingBottom: moderateScale(10),
        paddingTop: moderateScale(22),
    },
    // HR Zones Card wrapper styles
    hrZonesCardWrapper: {
        borderRadius: moderateScale(16),
        overflow: 'hidden',
        borderWidth: 0.33,
        marginBottom: moderateScale(16),
    },
    hrZonesCardContent: {
        padding: moderateScale(20),
    },
    // Toggle Card wrapper styles
    toggleCardWrapper: {
        flex: 1,
        borderRadius: moderateScale(16),
        overflow: 'hidden',
        borderWidth: 0.33,
    },
    toggleCardContent: {
        paddingVertical: moderateScale(12),
        paddingHorizontal: moderateScale(12),
    },
    // Workout Status Card wrapper styles
    workoutStatusCardWrapper: {
        borderRadius: moderateScale(16),
        overflow: 'hidden',
        marginTop: 10,
        marginBottom: moderateScale(16),
    },
    workoutStatusCardContent: {
        padding: moderateScale(16),
    },
    workoutStatusContentInner: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: moderateScale(10),
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: moderateScale(20),
        marginBottom: moderateScale(10),
    },
    headerIcon: {
        width: moderateScale(40),
    },
    pageTitle: {
        fontSize: moderateScale(13),
        fontFamily: Fonts.DrukWideBold,
        textAlign: 'center',
        letterSpacing: 1,
        marginBottom: moderateScale(20),
        marginTop: moderateScale(10),
    },
    content: {
        flex: 1,
        paddingHorizontal: moderateScale(20),
    },
    // Exercise Card Styles
    exerciseCard: {
        borderRadius: moderateScale(16),
        borderWidth: 0.33,
        borderColor: 'rgba(55, 65, 81, 0.50)',
        padding: moderateScale(24),
        paddingTop: 20,
        marginBottom: moderateScale(16),
        height: moderateScale(130),
    },
    exerciseCardContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        padding: moderateScale(24),
        paddingTop: 20,
        flex: 1,
    },
    exerciseCardLeft: {
        flex: 1,
    },
    exerciseName: {
        fontSize: moderateScale(23),
        fontFamily: Fonts.InterBold,
        marginBottom: moderateScale(4),
    },
    exerciseTime: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.InterMidum,
        marginBottom: moderateScale(16),
    },
    activeStatus: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(16, 185, 129, 0.20)',
        borderRadius: moderateScale(100),
        borderWidth: 0.67,
        borderColor: 'rgba(16, 185, 129, 0.30)',
        paddingHorizontal: moderateScale(16),
        paddingVertical: moderateScale(4),
        paddingRight: 30,
        // borderRadius: moderateScale(24),
        alignSelf: 'flex-start',
    },
    activeDot: {
        width: moderateScale(5),
        height: moderateScale(5),
        borderRadius: moderateScale(5),
        backgroundColor: '#10B981',
        marginRight: moderateScale(8),
    },
    activeText: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterBold,
        color: '#10B981',
    },
    exerciseIconContainer: {
        width: moderateScale(53),
        height: moderateScale(48),
        borderRadius: moderateScale(8.348),
        borderWidth: 0,
        borderColor: '#E5E7EB',
        paddingTop: moderateScale(10),
        paddingBottom: moderateScale(9),
        paddingLeft: moderateScale(16),
        paddingRight: moderateScale(16),
        justifyContent: 'center',
        alignItems: 'center',
    },
    // Control Panel Styles
    controlPanel: {
        borderRadius: moderateScale(16),
        borderWidth: 0.33,
        borderColor: 'rgba(55, 65, 81, 0.50)',
        paddingVertical: moderateScale(10),
        paddingHorizontal: moderateScale(25),
        marginBottom:20,
    },
    controlButtonsRow: {
        flexDirection: 'row',
        justifyContent:'space-around',
        alignItems: 'center',
    },
    controlButtonContainer: {
        alignItems: 'center',
    },
     controlButtonContainertwo: {
        alignItems: 'center',
        marginLeft:30,
        marginRight:30,
    },
    // Pause Button
    pauseButton: {
        width: moderateScale(51.649),
        height: moderateScale(51.649),
        borderRadius: moderateScale(8069),
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: moderateScale(12),
        shadowColor: 'rgba(249, 115, 22, 1)',
        shadowOffset: { width: 0, height: moderateScale(8.07) },
        shadowOpacity: 0.20,
        shadowRadius: moderateScale(12.105),
        elevation: 8,
    },
    pauseIconContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: moderateScale(4),
    },
    pauseBar: {
        width: moderateScale(5),
        height: moderateScale(18),
        backgroundColor: Colors.white,
        borderRadius: moderateScale(2),
    },
    pauseButtonLabel: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
        color: '#FBBF24',
        top:5,
    },
    // Finish Button
    finishButton: {
        width: moderateScale(64.561),
        height: moderateScale(64.561),
        borderRadius: moderateScale(8069),
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: moderateScale(12),
        shadowColor: 'rgba(239, 68, 68, 1)',
        shadowOffset: { width: 0, height: moderateScale(6.456) },
        shadowOpacity: 0.30,
        shadowRadius: moderateScale(8.07),
        elevation: 10,
    },
    stopIcon: {
        width: moderateScale(20),
        height: moderateScale(20),
        backgroundColor: Colors.white,
        borderRadius: moderateScale(3),
    },
    finishButtonLabel: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterBold,
        color: '#F87171',
        fontWeight:'600',
    },
    // Interval Button
    intervalButton: {
        width: moderateScale(51.649),
        height: moderateScale(51.649),
        borderRadius: moderateScale(8069),
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: moderateScale(12),
        shadowColor: 'rgba(0, 0, 0, 1)',
        shadowOffset: { width: 0, height: 3.228 },
        shadowOpacity: 0.1,
        shadowRadius: 12.105,
        elevation: 6,
    },
    intervalButtonLabel: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
        color: '#9CA3AF',
        top:5,
    },
    // Stats Section Styles
    statsContainer: {
        borderRadius: moderateScale(16),
        borderWidth: 0.33,
        borderColor: 'rgba(55, 65, 81, 0.50)',
        padding: moderateScale(16),
        paddingBottom:moderateScale(10),
        paddingTop:moderateScale(22),
        marginBottom: moderateScale(16),
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: moderateScale(10),
    },
    statCard: {
        flex: 1,
        borderRadius: moderateScale(12),
        padding: moderateScale(10),
        paddingVertical: moderateScale(12),
        marginHorizontal: moderateScale(3),
        borderWidth: 1,
        minWidth: 0,
    },
    statCardHR: {
        borderColor: 'rgba(239, 68, 68, 0.20)',
    },
    statCardZone: {
        borderColor: 'rgba(249, 115, 22, 0.20)',
    },
    statCardPace: {
        borderColor: 'rgba(59, 130, 246, 0.20)',
    },
    statCardCadence: {
        borderColor: 'rgba(168, 85, 247, 0.20)',
    },
    statCardPower: {
        borderColor: 'rgba(234, 179, 8, 0.20)',
    },
    statCardElevation: {
        borderColor: 'rgba(20, 184, 166, 0.20)',
    },
    statCardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: moderateScale(4),
        gap: moderateScale(4),
    },
    statCardLabel: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
        flexShrink: 1,
    },
    statCardValue: {
        fontSize: moderateScale(24),
        fontFamily: Fonts.InterBold,
        marginBottom: moderateScale(2),
    },
    statCardUnit: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
    },
    // Map Section Styles
    mapSection: {
        marginBottom: moderateScale(16),
    },
    mapContainer: {
        height: moderateScale(200),
        borderRadius: 16,
        overflow: 'hidden',
        position: 'relative',
    },
    map: {
        ...StyleSheet.absoluteFillObject,
    },
    gpsActiveBadge: {
        position: 'absolute',
        top: moderateScale(12),
        right: moderateScale(12),
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(17, 24, 39, 0.80)',
        borderRadius: 20,
        paddingHorizontal: moderateScale(12),
        paddingVertical: moderateScale(6),
        gap: moderateScale(6),
    },
    gpsActiveDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#22C55E',
    },
    gpsActiveDotGreen: {
        backgroundColor: '#22C55E',
    },
    gpsActiveDotRed: {
        backgroundColor: '#EF4444',
    },
    gpsActiveBadgeActive: {
        borderWidth: 1,
        borderColor: 'rgba(34, 197, 94, 0.5)',
    },
    gpsActiveText: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterBold,
        color: Colors.white,
    },
    currentLocationMarker: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: 'rgba(16, 185, 129, 0.3)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#10B981',
    },
    currentLocationMarkerInner: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#10B981',
    },
    startMarker: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#3B82F6',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: Colors.white,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    startMarkerText: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterBold,
        color: Colors.white,
    },
    loadingOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 16,
    },
    loadingText: {
        marginTop: 10,
        fontSize: moderateScale(14),
        fontFamily: Fonts.InterMidum,
        color: Colors.white,
    },
    routeInfoBadge: {
        position: 'absolute',
        top: moderateScale(12),
        left: moderateScale(12),
        backgroundColor: 'rgba(17, 24, 39, 0.90)',
        borderRadius: 12,
        paddingHorizontal: moderateScale(12),
        paddingVertical: moderateScale(8),
    },
    routeInfoText: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterBold,
        color: '#22D3EE',
    },
    myLocationButton: {
        position: 'absolute',
        bottom: moderateScale(12),
        right: moderateScale(12),
        backgroundColor: 'rgba(16, 185, 129, 0.90)',
        borderRadius: 24,
        width: moderateScale(44),
        height: moderateScale(44),
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },
    locationLabelContainer: {
        position: 'absolute',
        bottom: moderateScale(12),
        left: moderateScale(12),
        backgroundColor: 'rgba(17, 24, 39, 0.90)',
        borderRadius: 12,
        paddingHorizontal: moderateScale(16),
        paddingVertical: moderateScale(12),
        minWidth: moderateScale(140),
    },
    locationLabelTitle: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
        color: '#9CA3AF',
        marginBottom: 4,
    },
    locationLabelName: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.InterBold,
        color: Colors.white,
    },
    // Heart Rate Zones Card
    hrZonesCard: {
        borderRadius: moderateScale(16),
        borderWidth: 0.33,
        borderColor: 'rgba(55, 65, 81, 0.50)',
        padding: moderateScale(20),
        marginBottom: moderateScale(16),
    },
    hrZonesHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: moderateScale(20),
    },
    hrZonesHeaderLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: moderateScale(8),
    },
    hrZonesTitle: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.InterBold,
        fontWeight:'600',
    },
    currentZoneBadge: {
        fontSize: moderateScale(11),
        fontFamily: Fonts.InterSemiBold,
        color: '#FFCB2A',
    },
    zonesContainer: {
        marginBottom: moderateScale(20),
    },
    zoneRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: moderateScale(12),
    },
    zoneLabel: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
        marginRight:20,
    },
    zoneLabelActive: {
        color: '#FBBF24',
        fontFamily: Fonts.InterBold,
          fontSize: moderateScale(12),
    },
    zoneBarContainer: {
        flex: 1,
        height: moderateScale(8),
        borderRadius: moderateScale(454),
        marginHorizontal: moderateScale(12),
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'transparent',
    },
    zoneBarContainerActive: {
        height: moderateScale(12),
        borderRadius: moderateScale(454),
        padding:1,
        borderWidth: 1,
        borderColor: '#F59E0B',
    },
    zoneBarFill: {
        height: '100%',
        borderRadius: moderateScale(9999),
    },
    zoneTime: {
        fontSize: moderateScale(11),
        fontFamily: Fonts.InterMidum,
        width: moderateScale(35),
        textAlign: 'right',
    },
    zoneTimeActive: {
        color: '#FBBF24',
        fontFamily: Fonts.InterSemiBold,
    },
    currentHRContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: moderateScale(16),
        borderTopWidth: 1,
        borderTopColor: 'rgba(55, 65, 81, 0.50)',
    },
    currentHRLabel: {
        fontSize: moderateScale(16),
        fontFamily: Fonts.InterMidum,
    },
    currentHRValueContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: moderateScale(6),
    },
    currentHRValue: {
        fontSize: moderateScale(28),
        fontFamily: Fonts.InterBold,
    },
    currentHRUnit: {
        fontSize: moderateScale(16),
        fontFamily: Fonts.InterMidum,
    },
    currentHRDot: {
        width: moderateScale(10),
        height: moderateScale(10),
        borderRadius: moderateScale(5),
        backgroundColor: '#FBBF24',
        marginLeft: moderateScale(4),
    },
    // Toggle Cards
    toggleCardsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: moderateScale(12),
        marginBottom: moderateScale(16),
    },
    toggleCard: {
        flex: 1,
        borderRadius: moderateScale(16),
        borderWidth: 0.33,
        borderColor: 'rgba(55, 65, 81, 0.50)',
        padding: moderateScale(16),
    },
    toggleCardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: moderateScale(8),
    },
    toggleCardIconRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: moderateScale(4),
        flex: 1,
        marginRight: moderateScale(4),
    },
    toggleCardTitle: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
        flexShrink: 1,
        paddingLeft:5,
    },
    toggleSwitch: {
        transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }],
    },
    toggleCardSubtitle: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
    },
    pauseIconSmall: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: moderateScale(2),
    },
    pauseBarSmall: {
        width: moderateScale(4),
        height: moderateScale(14),
        backgroundColor: '#60A5FA',
        borderRadius: moderateScale(1),
    },
    // Workout Status Card
    workoutStatusCard: {
        borderRadius: moderateScale(16),
        marginTop:10,
        padding: moderateScale(16),
        marginBottom: moderateScale(16),
    },
    workoutStatusContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: moderateScale(10),
    },
    checkIconContainer: {
        width: moderateScale(22),
        height: moderateScale(22),
        borderRadius: moderateScale(11),
        backgroundColor: '#10B981',
        justifyContent: 'center',
        alignItems: 'center',
    },
    workoutStatusText: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
        color: '#34D399',
    },
    // Smart Scale Styles
    scaleHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: moderateScale(16),
    },
    scaleHeaderLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: moderateScale(8),
    },
    scaleHeaderTitle: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.InterBold,
    },
    scanButton: {
        backgroundColor: 'rgba(16, 185, 129, 0.20)',
        borderRadius: moderateScale(20),
        paddingHorizontal: moderateScale(16),
        paddingVertical: moderateScale(6),
        borderWidth: 1,
        borderColor: 'rgba(16, 185, 129, 0.30)',
    },
    scanButtonDisabled: {
        opacity: 0.6,
    },
    scanButtonText: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterBold,
        color: '#10B981',
    },
    statCardWeight: {
        borderColor: 'rgba(139, 92, 246, 0.20)',
    },
    statCardBMI: {
        borderColor: 'rgba(59, 130, 246, 0.20)',
    },
    statCardFat: {
        borderColor: 'rgba(245, 158, 11, 0.20)',
    },
    statCardMuscle: {
        borderColor: 'rgba(236, 72, 153, 0.20)',
    },
    statCardWater: {
        borderColor: 'rgba(6, 182, 212, 0.20)',
    },
    statCardBone: {
        borderColor: 'rgba(156, 163, 175, 0.20)',
    },
    statCardBMR: {
        borderColor: 'rgba(239, 68, 68, 0.20)',
    },
    statCardVisceral: {
        borderColor: 'rgba(249, 115, 22, 0.20)',
    },
    statCardScore: {
        borderColor: 'rgba(16, 185, 129, 0.20)',
    },
    // HR source badge
    hrSourceBadge: {
        marginLeft: 'auto',
    },
    hrSourceDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#22C55E',
    },
    // Modal styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#1F2937',
        borderTopLeftRadius: moderateScale(20),
        borderTopRightRadius: moderateScale(20),
        padding: moderateScale(24),
        paddingBottom: moderateScale(40),
    },
    modalTitle: {
        fontSize: moderateScale(18),
        fontFamily: Fonts.InterBold,
        color: Colors.white,
        marginBottom: moderateScale(4),
    },
    modalSubtitle: {
        fontSize: moderateScale(13),
        fontFamily: Fonts.InterMidum,
        color: '#9CA3AF',
        marginBottom: moderateScale(20),
    },
    modalOption: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(55, 65, 81, 0.5)',
        borderRadius: moderateScale(12),
        padding: moderateScale(14),
        marginBottom: moderateScale(12),
        borderWidth: 1,
        borderColor: 'rgba(75, 85, 99, 0.4)',
    },
    modalOptionIcon: {
        width: moderateScale(40),
        height: moderateScale(40),
        borderRadius: moderateScale(10),
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: moderateScale(12),
    },
    modalOptionText: {
        flex: 1,
    },
    modalOptionTitle: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.InterBold,
        color: Colors.white,
        marginBottom: 2,
    },
    modalOptionDesc: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
        color: '#9CA3AF',
    },
    modalCancelButton: {
        alignItems: 'center',
        paddingVertical: moderateScale(14),
        marginTop: moderateScale(8),
    },
    modalCancelText: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.InterMidum,
        color: '#9CA3AF',
    },
    // BLE scan modal styles
    bleNoDevicesText: {
        fontSize: moderateScale(13),
        fontFamily: Fonts.InterMidum,
        color: '#6B7280',
        textAlign: 'center',
        marginVertical: moderateScale(20),
    },
    bleDeviceList: {
        maxHeight: moderateScale(250),
    },
    bleDeviceItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(55, 65, 81, 0.5)',
        borderRadius: moderateScale(12),
        padding: moderateScale(14),
        marginBottom: moderateScale(8),
        borderWidth: 1,
        borderColor: 'rgba(75, 85, 99, 0.4)',
    },
    bleDeviceIcon: {
        width: moderateScale(36),
        height: moderateScale(36),
        borderRadius: moderateScale(8),
        backgroundColor: 'rgba(59, 130, 246, 0.15)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: moderateScale(12),
    },
    bleDeviceInfo: {
        flex: 1,
    },
    bleDeviceName: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.InterBold,
        color: Colors.white,
        marginBottom: 2,
    },
    bleDeviceId: {
        fontSize: moderateScale(11),
        fontFamily: Fonts.InterMidum,
        color: '#9CA3AF',
    },
});
