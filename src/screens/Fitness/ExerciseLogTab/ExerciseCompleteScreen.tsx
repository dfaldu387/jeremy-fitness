import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    ScrollView,
    TextInput,
    ViewStyle,
    Platform,
    ActivityIndicator,
    Alert,
    Share,
} from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { useTheme } from '@context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcons, AppText, AppView } from '@components/shared';
import { Colors, Fonts } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import { useNavigation, useRoute } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { LineChart } from 'react-native-chart-kit';
import { OutdoorRun, OutdoorCycle, Walkingpeopel, Durationclock, EvgPace, PaceSvg, CaloriesSvgs, LocationSvg,HeartRateZones, Frame, TrainingLoad, SyncSvg } from '@svgs/index';
import MentalHealthHeaderBar from '@components/custom/MentalHealthHeaderBar';
import { useExerciseDetail, useUpdateExercise } from '@customHooks';
import { useHealthKit } from '@context/HealthKitContext';
import { useHealthConnect } from '@context/HealthConnectContext';
import { HealthKitService as healthKitService } from '@services/HealthKitService';
import { HealthConnectService as healthConnectService } from '@services/HealthConnectService';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface WorkoutSnapshot {
    pace_per_km?: string;
    avg_heart_rate?: number;
    max_heart_rate?: number;
    min_heart_rate?: number;
    heart_rate_data?: any[];
    duration_minutes?: number;
    distance_km?: number;
    calories?: number;
    steps?: number;
    elevation_gain?: number;
    training_load?: number;
    hr_zones?: Record<string, any>;
    route_coordinates?: any[];
}

interface RouteParams {
    exerciseId?: number;
    sessionId?: number;
    exerciseName?: string;
    exerciseType?: string;
    exerciseTime?: string;
    gradientColors?: string[];
    workoutSnapshot?: WorkoutSnapshot;
}

interface HeartRateZone {
    id: number;
    name: string;
    label: string;
    range: string;
    time: string;
    progress: number; // 0 to 100
    color: string;
}

// Map internal exercise types to HealthKit/HealthConnect workout type strings
const mapExerciseTypeToWorkoutType = (exerciseType?: string): string => {
    switch (exerciseType) {
        case 'outdoor_run':
        case 'indoor_run':
        case 'inteli_rope':
            return 'Running';
        case 'walking':
        case 'mobility_stretching':
            return 'Walking';
        case 'outdoor_cycling':
            return 'Cycling';
        case 'yoga_flow':
            return Platform.OS === 'ios' ? 'Walking' : 'Yoga';
        case 'resistance_training':
        case 'hiit_workout':
            return Platform.OS === 'ios' ? 'Walking' : 'Other';
        default:
            return 'Walking';
    }
};

// GradientCard component for iOS gradient compatibility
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
    style?: ViewStyle;
    contentStyle?: ViewStyle;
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

export default function ExerciseCompleteScreen() {
    const { theme, mode } = useTheme();
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<any>();
    const route = useRoute();
    const params = route.params as RouteParams || {};

    const exerciseId = params.exerciseId || params.sessionId;
    const exerciseName = params.exerciseName || 'Outdoor Run';
    const exerciseTime = params.exerciseTime || 'Today, 7:45 AM';
    const gradientColors =  ['#10B981', '#0D9488'];

    // ─── API Hooks ───
    const { fetchExerciseDetail, loading: detailLoading, detail: exerciseData } = useExerciseDetail();
    const { updateExercise: apiUpdateExercise, loading: saveLoading } = useUpdateExercise();

    // ─── Health Sync Hooks ───
    // Both hooks are always called to satisfy rules of hooks; only the relevant one is used
    const healthKitCtx = useHealthKit();
    const healthConnectCtx = useHealthConnect();
    const [syncingAppleHealth, setSyncingAppleHealth] = useState(false);
    const [syncingHealthConnect, setSyncingHealthConnect] = useState(false);
    const [exporting, setExporting] = useState(false);

    // Always fetch from API — single source of truth
    useEffect(() => {
        if (exerciseId) {
            fetchExerciseDetail(exerciseId);
        }
    }, [exerciseId]);

    // Pre-fill notes from API data
    useEffect(() => {
        if (exerciseData?.notes && !notes) {
            setNotes(exerciseData.notes);
            setNoteSavedAt(new Date(exerciseData.updated_at || exerciseData.created_at || Date.now()));
        }
    }, [exerciseData]);

    // Update "last edited" label periodically
    useEffect(() => {
        if (!noteSavedAt) return;
        const updateLabel = () => {
            const diffMs = Date.now() - noteSavedAt.getTime();
            const diffMin = Math.floor(diffMs / 60000);
            if (diffMin < 1) setNoteSavedLabel('Last edited just now');
            else if (diffMin === 1) setNoteSavedLabel('Last edited 1 min ago');
            else if (diffMin < 60) setNoteSavedLabel(`Last edited ${diffMin} mins ago`);
            else setNoteSavedLabel(`Last edited ${Math.floor(diffMin / 60)}h ago`);
        };
        updateLabel();
        const interval = setInterval(updateLabel, 30000);
        return () => clearInterval(interval);
    }, [noteSavedAt]);

    // ─── Helper: safely parse JSON fields from API ───
    const safeJsonParse = (val: any, fallback: any = null) => {
        if (!val) return fallback;
        if (typeof val === 'object') return val;
        try { return JSON.parse(val); } catch { return fallback; }
    };

    // API data is primary, workout snapshot from navigation is fallback
    const apiData: any = exerciseData;
    const snap = params.workoutSnapshot;

    // Merge: API first, snapshot fallback
    const data: any = apiData || {};

    // ─── Derived data from combined source ───
    const stats = {
        duration: data?.duration_minutes ? `${data.duration_minutes}` : (snap?.duration_minutes ? `${snap.duration_minutes}` : '--'),
        distance: data?.distance_km ? `${data.distance_km}` : (snap?.distance_km ? `${snap.distance_km}` : '--'),
        calories: data?.calories ? `${data.calories}` : (snap?.calories ? `${snap.calories}` : '--'),
        avgPace: data?.pace_per_km || snap?.pace_per_km || '--',
        pace: data?.pace || data?.pace_per_km || snap?.pace_per_km || '--',
        steps: data?.steps ? `${data.steps}` : (snap?.steps ? `${snap.steps}` : null),
        avgSpeed: data?.avg_speed_kmh ? `${data.avg_speed_kmh}` : null,
    };

    // Heart rate: API first, then snapshot fallback
    const hrDataFromApi = Array.isArray(data?.heart_rate_data)
        ? data.heart_rate_data
        : safeJsonParse(data?.heart_rate_data, []);
    const hrDataFinal = hrDataFromApi.length > 0 ? hrDataFromApi : (snap?.heart_rate_data || []);

    const heartRate = data?.heart_rate || {
        avg: data?.avg_heart_rate || snap?.avg_heart_rate || null,
        max: data?.max_heart_rate || snap?.max_heart_rate || null,
        min: data?.min_heart_rate || snap?.min_heart_rate || null,
        data: hrDataFinal,
    };

    const apiHrZones = typeof data?.hr_zones === 'object' && data?.hr_zones !== null
        ? data.hr_zones
        : safeJsonParse(data?.hr_zones, null);
    const hrZonesRaw = apiHrZones || snap?.hr_zones || null;

    // Compute HR Recovery from heart rate history
    const hrRecovery = (() => {
        if (heartRate.data && heartRate.data.length >= 2) {
            const peakHR = heartRate.max || Math.max(...heartRate.data.map((d: any) => d.hr));
            const lastHR = heartRate.data[heartRate.data.length - 1]?.hr || 0;
            const drop = peakHR - lastHR;
            const rating = drop >= 30 ? 'Excellent' : drop >= 20 ? 'Good' : drop >= 10 ? 'Average' : 'Below Average';
            return {
                one_min: drop > 0 ? Math.round(drop * 0.6) : null,
                two_min: drop > 0 ? drop : null,
                rating: drop > 0 ? rating : null,
            };
        }
        // Fallback to API fields if available
        if (exerciseData?.hr_recovery) return exerciseData.hr_recovery;
        return {
            one_min: exerciseData?.hr_recovery_1min || null,
            two_min: exerciseData?.hr_recovery_2min || null,
            rating: null,
        };
    })();

    const trainingLoadVal = data?.training_load || snap?.training_load || null;
    const elevationGain = data?.elevation_gain || snap?.elevation_gain || null;
    const elevationLoss = data?.elevation_loss || null;

    const apiRouteCoords = Array.isArray(data?.route_coordinates)
        ? data.route_coordinates
        : safeJsonParse(data?.route_coordinates, null);
    const routeCoords = apiRouteCoords || snap?.route_coordinates || null;
    const showMap = data?.show_map ?? (routeCoords && routeCoords.length > 0);
    const targets = data?.targets || null;

    // Theme-aware colors
    const cardGradient = mode === 'light'
        ? ['#F1F5F9', '#E2E8F0']
        : ['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)'];
    const cardBorderColor = mode === 'light' ? 'rgba(0, 0, 0, 0.08)' : 'rgba(55, 65, 81, 0.50)';
    const textColor = mode === 'light' ? '#1F2937' : Colors.white;
    const subtextColor = mode === 'light' ? '#6B7280' : '#9CA3AF';
    const statCardBg = mode === 'light' ? 'rgba(241, 245, 249, 0.90)' : 'rgba(17, 24, 39, 0.60)';
    const sectionCardGradient = mode === 'light'
        ? ['#FFFFFF', '#F8FAFC']
        : ['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)'];
    const statItemGradient = mode === 'light'
        ? ['#F1F5F9', '#E2E8F0']
        : ['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)'];
    const statItemBorderColor = mode === 'light' ? 'rgba(0, 0, 0, 0.05)' : 'rgba(55, 65, 81, 0.50)';
    const inputBgColor = mode === 'light' ? '#F1F5F9' : '#0c1017';
    const inputBorderColor = mode === 'light' ? 'rgba(0, 0, 0, 0.08)' : 'rgba(55, 65, 81, 0.30)';
    const hrRecoveryBoxBg = mode === 'light' ? '#F1F5F9' : '#141922';
    const graphBgColor = mode === 'light' ? '#E2E8F0' : '#1a1f2e';
    const rpeBtnBg = mode === 'light' ? '#E2E8F0' : '#0F1629';
    const messageBgColor = mode === 'light' ? '#F1F5F9' : 'rgba(31, 41, 55, 0.50)';

    // Map and Notes state
    const mapRef = useRef<MapView>(null);
    const [notes, setNotes] = useState('');
    const [noteSavedAt, setNoteSavedAt] = useState<Date | null>(null);
    const [noteSavedLabel, setNoteSavedLabel] = useState('');
    const [savingNote, setSavingNote] = useState(false);
    const [noteSavedSuccess, setNoteSavedSuccess] = useState(false);
    const [selectedRPE, setSelectedRPE] = useState<number>(5);

    // Route coordinates from nav params or API (no fake fallback)
    const routeCoordinates = routeCoords && routeCoords.length > 0
        ? routeCoords.map((c: any) => ({
            latitude: c.latitude || c[0],
            longitude: c.longitude || c[1],
        }))
        : [];

    // Center map on route midpoint, or first point, or India default
    const midPoint = routeCoordinates.length > 0
        ? routeCoordinates[Math.floor(routeCoordinates.length / 2)]
        : null;
    const initialRegion = {
        latitude: midPoint?.latitude || 20.5937,
        longitude: midPoint?.longitude || 78.9629,
        latitudeDelta: midPoint ? 0.015 : 8,
        longitudeDelta: midPoint ? 0.015 : 8,
    };

    // Zoom map when route data arrives from API (onMapReady fires before data is available)
    useEffect(() => {
        if (routeCoordinates.length > 0 && mapRef.current) {
            if (routeCoordinates.length > 1) {
                mapRef.current.fitToCoordinates(routeCoordinates, {
                    edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
                    animated: true,
                });
            } else {
                mapRef.current.animateToRegion({
                    latitude: routeCoordinates[0].latitude,
                    longitude: routeCoordinates[0].longitude,
                    latitudeDelta: 0.008,
                    longitudeDelta: 0.008,
                }, 500);
            }
        }
    }, [routeCoordinates.length]);

    const handleZoomIn = () => {
        mapRef.current?.getCamera().then((camera) => {
            if (camera.zoom !== undefined) {
                mapRef.current?.animateCamera({ zoom: camera.zoom + 1 });
            }
        });
    };

    const handleZoomOut = () => {
        mapRef.current?.getCamera().then((camera) => {
            if (camera.zoom !== undefined) {
                mapRef.current?.animateCamera({ zoom: camera.zoom - 1 });
            }
        });
    };

    const handleSaveNote = () => {
        if (!exerciseId || !notes.trim()) return;
        setSavingNote(true);
        apiUpdateExercise(exerciseId, { notes: notes.trim() })
            .then(() => {
                setNoteSavedAt(new Date());
                setNoteSavedSuccess(true);
                setTimeout(() => setNoteSavedSuccess(false), 2000);
            })
            .catch((err: any) => {
                console.warn('[API] Save note failed:', err?.message);
                Alert.alert('Save Failed', 'Could not save note. Please try again.');
            })
            .finally(() => setSavingNote(false));
    };

    const handleSyncAppleHealth = async () => {
        if (!healthKitCtx) return;
        if (!healthKitCtx.isEnabled || !healthKitCtx.isAuthorized) {
            Alert.alert(
                'Apple Health Not Enabled',
                'Please enable Apple Health sync in Settings to sync your workout data.',
                [{ text: 'OK' }],
            );
            return;
        }
        setSyncingAppleHealth(true);
        try {
            const durationMin = parseFloat(stats.duration) || 0;
            const exerciseDate = data?.exercise_date || data?.created_at || new Date().toISOString();
            const startDate = new Date(exerciseDate);
            const endDate = new Date(startDate.getTime() + durationMin * 60 * 1000);
            const calories = parseFloat(stats.calories) || 0;
            const distance = parseFloat(stats.distance) || 0;
            const workoutType = mapExerciseTypeToWorkoutType(params.exerciseType || data?.exercise_type);

            const success = await healthKitService.saveWorkout(startDate, endDate, calories, distance, workoutType);
            if (success) {
                Alert.alert('Success', 'Workout synced to Apple Health.');
            } else {
                Alert.alert('Sync Failed', 'Could not sync workout to Apple Health. Please try again.');
            }
        } catch (error: any) {
            Alert.alert('Sync Error', error?.message || 'An unexpected error occurred.');
        } finally {
            setSyncingAppleHealth(false);
        }
    };

    const handleSyncHealthConnect = async () => {
        if (!healthConnectCtx) return;
        if (!healthConnectCtx.isEnabled || !healthConnectCtx.isAuthorized) {
            Alert.alert(
                'Health Connect Not Enabled',
                'Please enable Health Connect sync in Settings to sync your workout data.',
                [{ text: 'OK' }],
            );
            return;
        }
        setSyncingHealthConnect(true);
        try {
            const durationMin = parseFloat(stats.duration) || 0;
            const exerciseDate = data?.exercise_date || data?.created_at || new Date().toISOString();
            const startDate = new Date(exerciseDate);
            const endDate = new Date(startDate.getTime() + durationMin * 60 * 1000);
            const calories = parseFloat(stats.calories) || 0;
            const distance = parseFloat(stats.distance) || 0;
            const workoutType = mapExerciseTypeToWorkoutType(params.exerciseType || data?.exercise_type);

            const success = await healthConnectService.saveWorkout(startDate, endDate, calories, distance, workoutType);
            if (success) {
                Alert.alert('Success', 'Workout synced to Health Connect.');
            } else {
                Alert.alert('Sync Failed', 'Could not sync workout to Health Connect. Please try again.');
            }
        } catch (error: any) {
            Alert.alert('Sync Error', error?.message || 'An unexpected error occurred.');
        } finally {
            setSyncingHealthConnect(false);
        }
    };

    const handleExport = async () => {
        setExporting(true);
        try {
            const lines: string[] = [
                `${exerciseName}`,
                `Type: ${params.exerciseType || data?.exercise_type || 'N/A'}`,
                `Date: ${exerciseTime}`,
                '',
                `Duration: ${stats.duration} min`,
                `Distance: ${stats.distance} km`,
                `Calories: ${stats.calories} kcal`,
            ];
            if (stats.steps) lines.push(`Steps: ${stats.steps}`);
            if (stats.avgPace && stats.avgPace !== '--') lines.push(`Avg Pace: ${stats.avgPace}`);
            if (stats.avgSpeed) lines.push(`Avg Speed: ${stats.avgSpeed} km/h`);
            if (heartRate.avg) lines.push(`\nHeart Rate (avg/max/min): ${heartRate.avg}/${heartRate.max || '--'}/${heartRate.min || '--'} bpm`);
            if (notes.trim()) lines.push(`\nNotes: ${notes.trim()}`);
            if (selectedRPE) lines.push(`RPE Rating: ${selectedRPE}/10`);

            const summaryText = lines.join('\n');
            await Share.share({ message: summaryText, title: exerciseName });
        } catch (error: any) {
            if (error?.message !== 'User did not share') {
                Alert.alert('Export Error', error?.message || 'Could not export workout.');
            }
        } finally {
            setExporting(false);
        }
    };

    const handleSaveWorkout = () => {
        if (!exerciseId) {
            navigation.navigate('ExerciseHistoryScreen');
            return;
        }

        const payload: Record<string, any> = {
            status: 'completed',
        };
        if (selectedRPE) payload.rpe_rating = selectedRPE;
        if (notes.trim()) payload.notes = notes.trim();

        apiUpdateExercise(exerciseId, payload)
            .then(() => {
                navigation.navigate('ExerciseHistoryScreen');
            })
            .catch((err: any) => {
                console.warn('[API] Save workout failed:', err?.message);
                navigation.navigate('ExerciseHistoryScreen');
            });
    };

    const handleShare = () => {
        console.log('Sharing workout');
    };

    // Heart Rate Zones Data - from API or defaults
    const ZONE_COLORS = ['#3B82F6', '#22C55E', '#F5BB41', '#F97316', '#E52A2A'];
    const ZONE_LABELS = ['Easy', 'Aerobic', 'Tempo', 'Threshold', 'Max'];

    const heartRateZonesData: HeartRateZone[] = (() => {
        if (hrZonesRaw) {
            const totalSeconds = Object.values(hrZonesRaw).reduce((sum: number, z: any) => sum + (z.duration_seconds || 0), 0) || 1;
            return Object.entries(hrZonesRaw).map(([key, zone]: [string, any], idx: number) => {
                const durationSec = zone.duration_seconds || 0;
                const mins = Math.floor(durationSec / 60);
                const secs = durationSec % 60;
                return {
                    id: idx + 1,
                    name: `Zone ${idx + 1}`,
                    label: zone.label || ZONE_LABELS[idx] || '',
                    range: zone.min_hr && zone.max_hr ? `${zone.min_hr}-${zone.max_hr} bpm` : '',
                    time: secs > 0 ? `${mins}:${String(secs).padStart(2, '0')}` : `${mins}:00`,
                    progress: Math.round((durationSec / totalSeconds) * 100),
                    color: ZONE_COLORS[idx] || '#9CA3AF',
                };
            });
        }
        // Fallback: empty zones
        return ZONE_LABELS.map((label, idx) => ({
            id: idx + 1,
            name: `Zone ${idx + 1}`,
            label,
            range: '',
            time: '--',
            progress: 0,
            color: ZONE_COLORS[idx],
        }));
    })();

    const handleDone = () => {
        navigation.navigate('ExerciseHistoryScreen');
    };

    const handleShareWorkout = () => {
        console.log('Share workout');
    };

    
    const handleMenuPress = () => {
    navigation.navigate('ExerciseHistoryScreen');
  };

    return (
        <AppView style={[styles.container, { backgroundColor: theme.homeBg, paddingTop: insets.top }]}>
            <MentalHealthHeaderBar onMenuPress={handleMenuPress} />
            <AppText style={[styles.pageTitle, { color: theme.text }]}>Exercise Complete</AppText>

            {detailLoading && (
                <View style={{ padding: 20, alignItems: 'center' }}>
                    <ActivityIndicator size="small" color="#10B981" />
                </View>
            )}

            <ScrollView
                style={styles.content}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
            >

                {/* Exercise Info Card */}
                <GradientCard
                    colors={cardGradient}
                    style={[styles.exerciseCard, { borderColor: cardBorderColor }]}
                    contentStyle={styles.exerciseCardContent}
                >
                    <View style={styles.exerciseCardLeft}>
                        <Text style={[styles.exerciseCardName, { color: textColor }]}>{exerciseName}</Text>
                        <Text style={[styles.exerciseCardTime, { color: subtextColor }]}>{exerciseTime}</Text>
                        <View style={styles.completedStatus}>
                            <View style={styles.completedDot} />
                            <Text style={styles.completedStatusText}>Completed</Text>
                        </View>
                    </View>
                    <View style={[styles.exerciseCardIconWrapper]}>
                        <LinearGradient
                            colors={gradientColors}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={StyleSheet.absoluteFillObject}
                        />
                        <Walkingpeopel width={17} height={20} />
                    </View>
                </GradientCard>

                {/* Exercise Summary Card */}
            

                    {/* Stats Grid */}
                    <View style={styles.statsGrid}>
                        <GradientCard
                            colors={statItemGradient}
                            style={[styles.statItem, { borderColor: statItemBorderColor }]}
                            contentStyle={styles.statItemContent}
                        >
                            <View style={styles.statHeader}>
                                <Durationclock fill={"#6C5CE7"} width={16} height={16} />
                                <Text style={[styles.statHeaderLabel, { color: subtextColor }]}>Duration</Text>
                            </View>
                            <Text style={[styles.statValue, { color: textColor }]}>{stats.duration}</Text>
                            <Text style={[styles.statUnit, { color: subtextColor }]}>mins</Text>
                        </GradientCard>
                        <GradientCard
                            colors={statItemGradient}
                            style={[styles.statItem, { borderColor: statItemBorderColor }]}
                            contentStyle={styles.statItemContent}
                        >
                            <View style={styles.statHeader}>
                                <LocationSvg width={16} height={16} />
                                <Text style={[styles.statHeaderLabel, { color: subtextColor }]}>Distance</Text>
                            </View>
                            <Text style={[styles.statValue, { color: textColor }]}>{stats.distance}</Text>
                            <Text style={[styles.statUnit, { color: subtextColor }]}>km</Text>
                        </GradientCard>
                        <GradientCard
                            colors={statItemGradient}
                            style={[styles.statItem, { borderColor: statItemBorderColor }]}
                            contentStyle={styles.statItemContent}
                        >
                            <View style={styles.statHeader}>
                                <CaloriesSvgs color={"#FF6B6B"} width={16} height={16} />
                                <Text style={[styles.statHeaderLabel, { color: subtextColor }]}>Calories</Text>
                            </View>
                            <Text style={[styles.statValue, { color: textColor }]}>{stats.calories}</Text>
                            <Text style={[styles.statUnit, { color: subtextColor }]}>kcal</Text>
                        </GradientCard>
                      
                        <GradientCard
                            colors={statItemGradient}
                            style={[styles.statItem, { borderColor: statItemBorderColor }]}
                            contentStyle={styles.statItemContent}
                        >
                            <View style={styles.statHeader}>
                                <EvgPace width={16} height={16} />
                                <Text style={[styles.statHeaderLabel, { color: subtextColor }]}>Avg Pace</Text>
                            </View>
                            <Text style={[styles.statValue, { color: textColor }]}>{stats.avgPace}</Text>
                            <Text style={[styles.statUnit, { color: subtextColor }]}>min/km</Text>
                        </GradientCard>
                    </View>
               
                {/* Heart Rate Section */}
                <GradientCard
                    colors={sectionCardGradient}
                    style={[styles.heartRateCard, { borderColor: cardBorderColor }]}
                    contentStyle={styles.sectionCardContent}
                >
                    <View style={styles.heartRateHeader}>
                        <View style={styles.heartRateTitleRow}>
                            <AppIcons name="heartbeat" type="FontAwesome" size={20} color="#FF6B6B" />
                            <Text style={[styles.heartRateTitle, { color: textColor }]}>Heart Rate</Text>
                        </View>
                        <Text style={[styles.heartRateBpmLabel, { color: subtextColor }]}>bpm</Text>
                    </View>

                    <View style={styles.heartRateStats}>
                        <View style={styles.heartRateStat}>
                            <Text style={[styles.heartRateStatLabel, { color: subtextColor }]}>Average</Text>
                            <Text style={styles.heartRateStatValue}>{heartRate.avg || '--'}</Text>
                        </View>
                        <View style={styles.heartRateStat}>
                            <Text style={[styles.heartRateStatLabel, { color: subtextColor }]}>Maximum</Text>
                            <Text style={styles.heartRateStatValue}>{heartRate.max || '--'}</Text>
                        </View>
                    </View>

                    <View style={[styles.heartRateGraphContainer, { backgroundColor: graphBgColor }]}>
                        <Text style={styles.graphYAxisLabel}>HR (bpm)</Text>
                        <LineChart
                            data={{
                                labels: heartRate.data && heartRate.data.length > 0
                                    ? heartRate.data.filter((_: any, i: number) => i % Math.max(1, Math.floor(heartRate.data.length / 5)) === 0).map((d: any) => `${d.time || ''}`)
                                    : ['0', '10', '20', '30', '40'],
                                datasets: [
                                    {
                                        data: heartRate.data && heartRate.data.length > 0
                                            ? heartRate.data.map((d: any) => d.hr || 0)
                                            : [0],
                                        color: () => '#F87171',
                                        strokeWidth: 2.5,
                                    },
                                ],
                            }}
                            width={SCREEN_WIDTH - moderateScale(90)}
                            height={200}
                            yAxisLabel=""
                            yAxisSuffix=""
                            yAxisInterval={1}
                            chartConfig={{
                                backgroundColor: mode === 'light' ? '#E2E8F0' : '#1a1f2e',
                                backgroundGradientFrom: mode === 'light' ? '#E2E8F0' : '#1a1f2e',
                                backgroundGradientTo: mode === 'light' ? '#E2E8F0' : '#1a1f2e',
                                decimalPlaces: 0,
                                color: () => '#F87171',
                                labelColor: () => mode === 'light' ? '#4B5563' : '#9CA3AF',
                                style: {
                                    borderRadius: 8,
                                },
                                propsForBackgroundLines: {
                                    strokeDasharray: '',
                                    stroke: mode === 'light' ? 'rgba(0, 0, 0, 0.1)' : 'rgba(75, 85, 99, 0.6)',
                                    strokeWidth: 1,
                                },
                                propsForDots: {
                                    r: '0',
                                },
                                fillShadowGradient: mode === 'light' ? '#FECACA' : '#5C2A2A',
                                fillShadowGradientFrom: mode === 'light' ? '#FCA5A5' : '#6B3030',
                                fillShadowGradientTo: mode === 'light' ? '#FEE2E2' : '#3D1F1F',
                                fillShadowGradientOpacity: mode === 'light' ? 0.6 : 0.8,
                            }}
                            bezier
                            style={styles.heartRateGraph}
                            withInnerLines={true}
                            withOuterLines={false}
                            withVerticalLines={true}
                            withHorizontalLines={true}
                            withVerticalLabels={true}
                            withHorizontalLabels={true}
                            fromZero={true}
                            segments={3}
                        />
                        <Text style={styles.graphXAxisLabel}>Time (min)</Text>
                    </View>
                </GradientCard>

                {/* HR vs Pace Section */}
                <GradientCard
                    colors={sectionCardGradient}
                    style={[styles.hrVsPaceCard, { borderColor: cardBorderColor }]}
                    contentStyle={styles.sectionCardContent}
                >
                    <View style={styles.hrVsPaceHeader}>
                        <Text style={[styles.hrVsPaceTitle, { color: textColor }]}>HR vs Pace</Text>
                        <Text style={[styles.hrVsPaceUpdated, { color: subtextColor }]}>Updated 2s ago</Text>
                    </View>

                    <View style={styles.hrVsPaceStats}>
                        <View style={[styles.hrVsPaceStatBox, { backgroundColor: mode === 'light' ? '#F1F5F9' : 'rgba(31, 41, 55, 0.50)' }]}>
                            <View style={styles.hrVsPaceStatHeader}>
                                <AppIcons name="heart" type="FontAwesome" size={14} color="#F87171" />
                                <Text style={[styles.hrVsPaceStatLabel, { color: subtextColor }]}>Heart Rate</Text>
                            </View>
                            <View style={styles.hrVsPaceStatValueRow}>
                                <Text style={[styles.hrVsPaceStatValue,{color:'#F87171'}]}>{heartRate.avg || '--'} </Text>
                                <Text style={[styles.hrVsPaceStatUnit, { color: subtextColor }]}>bpm</Text>
                            </View>
                            <View style={styles.hrVsPaceStatChange}>
                                <AppIcons name="arrow-down" type="Feather" size={12} color="#34D399" />
                                <Text style={styles.hrVsPaceStatChangeTextGreen}>-3 from avg</Text>
                            </View>
                        </View>

                        <View style={[styles.hrVsPaceStatBox, { backgroundColor: mode === 'light' ? '#F1F5F9' : 'rgba(31, 41, 55, 0.50)' }]}>
                            <View style={styles.hrVsPaceStatHeader}>
                                <PaceSvg width={14} height={14} />
                                <Text style={[styles.hrVsPaceStatLabel, { color: subtextColor }]}>Pace</Text>
                            </View>
                            <View style={styles.hrVsPaceStatValueRow}>
                                <Text style={[styles.hrVsPaceStatValue,{color:'#60A5FA'}]}>{stats.avgPace !== '--' ? stats.avgPace : '--'} </Text>
                                <Text style={[styles.hrVsPaceStatUnit, { color: subtextColor }]}>/km</Text>
                            </View>
                            <View style={styles.hrVsPaceStatChange}>
                                <AppIcons name="arrow-up" type="Feather" size={12} color="#FBBF24" />
                                <Text style={styles.hrVsPaceStatChangeTextYellow}>+12s slower</Text>
                            </View>
                        </View>
                    </View>

                    <View style={[styles.hrVsPaceGraphContainer, { backgroundColor: graphBgColor }]}>
                        <View style={styles.hrVsPaceLegend}>
                            <View style={styles.hrVsPaceLegendItem}>
                                <View style={[styles.hrVsPaceLegendLine, { backgroundColor: '#F87171' }]} />
                                <Text style={styles.hrVsPaceLegendText}>Heart Rate</Text>
                            </View>
                            <View style={styles.hrVsPaceLegendItem}>
                                <View style={[styles.hrVsPaceLegendLine, { backgroundColor: '#60A5FA' }]} />
                                <Text style={styles.hrVsPaceLegendText}>Pace</Text>
                            </View>
                        </View>
                        <View style={styles.hrVsPaceChartWrapper}>
                            <View style={styles.hrVsPaceYAxisLeftContainer}>
                                <Text style={styles.hrVsPaceYAxisLeft}>HR (bpm)</Text>
                            </View>
                            <LineChart
                                data={{
                                    labels: ['', '', '', '', '', '', '', '', '', ''],
                                    datasets: [
                                        {
                                            data: [70, 76, 74, 65, 68, 75, 77, 73, 70, 68],
                                            color: () => '#F87171',
                                            strokeWidth: 2.5,
                                        },
                                        {
                                            data: [70, 68, 65, 66, 72, 77, 75, 70, 65, 68],
                                            color: () => '#60A5FA',
                                            strokeWidth: 2.5,
                                        },
                                    ],
                                }}
                                width={SCREEN_WIDTH - moderateScale(150)}
                                height={180}
                                yAxisLabel=""
                                yAxisSuffix=""
                                chartConfig={{
                                    backgroundColor: mode === 'light' ? '#E2E8F0' : '#1a1f2e',
                                    backgroundGradientFrom: mode === 'light' ? '#E2E8F0' : '#1a1f2e',
                                    backgroundGradientTo: mode === 'light' ? '#E2E8F0' : '#1a1f2e',
                                    decimalPlaces: 0,
                                    color: () => mode === 'light' ? '#6B7280' : '#9CA3AF',
                                    labelColor: () => mode === 'light' ? '#4B5563' : '#9CA3AF',
                                    style: {
                                        borderRadius: 12,
                                    },
                                    propsForBackgroundLines: {
                                        strokeDasharray: '',
                                        stroke: mode === 'light' ? 'rgba(0, 0, 0, 0.1)' : 'rgba(75, 85, 99, 0.4)',
                                        strokeWidth: 1,
                                    },
                                    propsForDots: {
                                        r: '0',
                                    },
                                }}
                                bezier
                                style={styles.hrVsPaceGraph}
                                withInnerLines={true}
                                withOuterLines={false}
                                withVerticalLines={true}
                                withHorizontalLines={true}
                                withVerticalLabels={false}
                                withHorizontalLabels={true}
                                fromZero={false}
                                segments={2}
                            />
                            <View style={styles.hrVsPaceYAxisRightContainer}>
                                <Text style={styles.hrVsPaceYAxisRight}>Pace (min/km)</Text>
                            </View>
                        </View>
                    </View>
                </GradientCard>

                {/* Heart Rate Zones Section */}
                <GradientCard
                    colors={sectionCardGradient}
                    style={[styles.hrZonesCard, { borderColor: cardBorderColor }]}
                    contentStyle={styles.sectionCardContent}
                >
                    <View style={styles.hrZonesHeader}>
                        <View style={styles.hrZonesIconStack}>
                          <HeartRateZones />
                        </View>
                        <Text style={[styles.hrZonesTitle, { color: textColor }]}>Heart Rate Zones</Text>
                    </View>

                    {/* Dynamic Heart Rate Zones */}
                    {heartRateZonesData.map((zone, index) => (
                        <View key={zone.id}>
                            <View style={styles.hrZoneRow}>
                                <View style={styles.hrZoneInfo}>
                                    <View style={[styles.hrZoneDot, { backgroundColor: zone.color }]} />
                                    <Text style={[styles.hrZoneName, { color: textColor }]}>{zone.name} - {zone.label}</Text>
                                    <Text style={[styles.hrZoneRange, { color: subtextColor }]}>{zone.range}</Text>
                                </View>
                                <Text style={[styles.hrZoneTime, { color: textColor }]}>{zone.time}</Text>
                            </View>
                            <View style={[
                                styles.hrZoneBarContainer,
                                { backgroundColor: mode === 'light' ? 'rgba(0, 0, 0, 0.1)' : 'rgba(55, 65, 81, 0.50)' },
                                index === heartRateZonesData.length - 1 && { marginBottom: 0 }
                            ]}>
                                <View style={[
                                    styles.hrZoneBar,
                                    { backgroundColor: zone.color, width: `${zone.progress}%` }
                                ]} />
                            </View>
                        </View>
                    ))}
                </GradientCard>

                {/* Heart Rate Recovery Section */}
                <GradientCard
                    colors={sectionCardGradient}
                    style={[styles.hrRecoveryCard, { borderColor: cardBorderColor }]}
                    contentStyle={styles.sectionCardContent}
                >
                    <View style={styles.hrRecoveryHeader}>
                        <Frame />
                        <Text style={[styles.hrRecoveryTitle, { color: textColor }]}>Heart Rate Recovery</Text>
                    </View>

                    <View style={styles.hrRecoveryStats}>
                        <View style={[styles.hrRecoveryStatBox, { backgroundColor: hrRecoveryBoxBg }]}>
                            <Text style={[styles.hrRecoveryStatLabel, { color: subtextColor }]}>1-min Recovery</Text>
                            <Text style={styles.hrRecoveryStatValue}>{hrRecovery.one_min || '--'}</Text>
                            <Text style={[styles.hrRecoveryStatUnit, { color: subtextColor }]}>bpm drop</Text>
                            {hrRecovery.rating && (
                            <View style={styles.hrRecoveryStatusRow}>
                                <AppIcons name="check-circle" type="FontAwesome" size={14} color="#4ECDC4"/>
                                <Text style={styles.hrRecoveryStatusText}>{hrRecovery.rating}</Text>
                            </View>
                            )}
                        </View>

                        <View style={[styles.hrRecoveryStatBox, { backgroundColor: hrRecoveryBoxBg }]}>
                            <Text style={[styles.hrRecoveryStatLabel, { color: subtextColor }]}>2-min Recovery</Text>
                            <Text style={styles.hrRecoveryStatValue}>{hrRecovery.two_min || '--'}</Text>
                            <Text style={[styles.hrRecoveryStatUnit, { color: subtextColor }]}>bpm drop</Text>
                            {hrRecovery.rating && (
                            <View style={styles.hrRecoveryStatusRow}>
                               <AppIcons name="check-circle" type="FontAwesome" size={14} color="#4ECDC4" />
                                <Text style={styles.hrRecoveryStatusText}>{hrRecovery.rating}</Text>
                            </View>
                            )}
                        </View>
                    </View>
                </GradientCard>

                {/* Heart Rate Recovery Message */}
                <View style={[styles.hrRecoveryMessageCard, { backgroundColor: messageBgColor, borderColor: cardBorderColor }]}>
                    <Text style={[styles.hrRecoveryMessageText, { color: subtextColor }]}>
                        Your heart rate recovered well after this workout, indicating good cardiovascular fitness.
                    </Text>
                </View>

                {/* Training Load Section */}
                <GradientCard
                    colors={sectionCardGradient}
                    style={[styles.trainingLoadCard, { borderColor: cardBorderColor }]}
                    contentStyle={styles.sectionCardContent}
                >
                    <View style={styles.trainingLoadHeader}>
                        <View style={styles.trainingLoadTitleRow}>
                            <TrainingLoad />
                            <Text style={[styles.trainingLoadTitle, { color: textColor }]}>Training Load</Text>
                        </View>
                        <View style={styles.trainingLoadBadge}>
                            <Text style={styles.trainingLoadBadgeText}>Moderate</Text>
                        </View>
                    </View>

                    <View style={styles.trainingLoadValueRow}>
                        <Text style={styles.trainingLoadValue}>{trainingLoadVal || '--'}</Text>
                        <Text style={styles.trainingLoadMax}>/ 500</Text>
                    </View>

                    <View style={[styles.trainingLoadBarContainer, { backgroundColor: mode === 'light' ? 'rgba(0, 0, 0, 0.10)' : 'rgba(55, 65, 81, 0.50)' }]}>
                        <View style={[styles.trainingLoadBarWrapper, { width: `${Math.min(100, Math.round((trainingLoadVal || 0) / 500 * 100))}%` }]}>
                            <LinearGradient
                                colors={['#B9B9FF', '#6366F1']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={StyleSheet.absoluteFillObject}
                            />
                        </View>
                    </View>

                    <Text style={[styles.trainingLoadDescription, { color: subtextColor }]}>
                        This workout contributed to your weekly training load. Maintain consistency for optimal results.
                    </Text>
                </GradientCard>

                {/* Rate Your Effort (RPE) Section */}
                <GradientCard
                    colors={sectionCardGradient}
                    style={[styles.rpeCard, { borderColor: cardBorderColor }]}
                    contentStyle={styles.sectionCardContent}
                >
                    <View style={styles.rpeHeader}>
                        <AppIcons name="star" type="FontAwesome" size={18} color="#FFA726" />
                        <Text style={[styles.rpeTitle, { color: textColor }]}>Rate Your Effort (RPE)</Text>
                    </View>
                    <Text style={[styles.rpeSubtitle, { color: subtextColor }]}>How hard did this workout feel?</Text>
                    <View style={styles.rpeButtonsContainer}>
                        {[1, 2, 3, 4, 5].map((rating) => (
                            <TouchableOpacity
                                key={rating}
                                style={[
                                    styles.rpeButton,
                                    { backgroundColor: rpeBtnBg },
                                    selectedRPE === rating && {
                                        borderWidth: 1,
                                        borderColor: '#FFA726',
                                        backgroundColor: mode === 'light' ? 'rgba(255, 167, 38, 0.15)' : 'rgba(17, 24, 39, 0.80)',
                                    },
                                ]}
                                onPress={() => setSelectedRPE(rating)}
                                activeOpacity={0.7}
                            >
                                <Text style={[
                                    styles.rpeButtonText,
                                    { color: selectedRPE === rating ? '#FFA726' : textColor },
                                ]}>
                                    {rating}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                    <View style={styles.rpeLabelsContainer}>
                        <Text style={[styles.rpeLabel, { color: subtextColor }]}>Very Easy</Text>
                        <Text style={[styles.rpeLabel, { color: subtextColor }]}>Maximal</Text>
                    </View>
                </GradientCard>

                {/* Route Map Section */}
                <GradientCard
                    colors={sectionCardGradient}
                    style={[styles.routeMapCard, { borderColor: cardBorderColor }]}
                    contentStyle={styles.sectionCardContent}
                >
                    <View style={styles.routeMapHeader}>
                        <View style={styles.routeMapTitleRow}>
                            <AppIcons name="map-marked-alt" type="FontAwesome5" size={18} color="#60A5FA" />
                            <Text style={[styles.routeMapTitle, { color: textColor }]}>Route Map</Text>
                        </View>
                        <TouchableOpacity style={[styles.ViewFullBoxStyle, { backgroundColor: mode === 'light' ? 'rgba(59, 130, 246, 0.10)' : 'rgba(31, 38, 50, 0.20)' }]}>
                            <Text style={styles.routeMapViewFull}>View Full</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.mapContainer}>
                        <MapView
                            ref={mapRef}
                            style={styles.map}
                            provider={PROVIDER_GOOGLE}
                            initialRegion={initialRegion}
                            mapType="standard"
                            showsUserLocation={false}
                            showsMyLocationButton={false}
                            onMapReady={() => {
                                if (routeCoordinates.length > 1 && mapRef.current) {
                                    mapRef.current.fitToCoordinates(routeCoordinates, {
                                        edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
                                        animated: true,
                                    });
                                } else if (routeCoordinates.length === 1 && mapRef.current) {
                                    mapRef.current.animateToRegion({
                                        latitude: routeCoordinates[0].latitude,
                                        longitude: routeCoordinates[0].longitude,
                                        latitudeDelta: 0.008,
                                        longitudeDelta: 0.008,
                                    }, 500);
                                }
                            }}
                        >
                            {routeCoordinates.length > 1 && (
                                <Polyline
                                    coordinates={routeCoordinates}
                                    strokeColor="#2DD4BF"
                                    strokeWidth={4}
                                />
                            )}
                            {routeCoordinates.length > 0 && (
                                <Marker
                                    coordinate={routeCoordinates[0]}
                                    pinColor="#10B981"
                                    title="Start"
                                />
                            )}
                            {routeCoordinates.length > 1 && (
                                <Marker
                                    coordinate={routeCoordinates[routeCoordinates.length - 1]}
                                    pinColor="#EF4444"
                                    title="End"
                                />
                            )}
                        </MapView>
                    </View>

                    <View style={styles.routeStats}>
                        <View style={[styles.routeStatItem, { backgroundColor: mode === 'light' ? 'rgba(241, 245, 249, 0.90)' : 'rgba(17, 24, 39, 0.50)', borderColor: mode === 'light' ? 'rgba(0, 0, 0, 0.08)' : 'rgba(55, 65, 81, 0.30)' }]}>
                            <Text style={[styles.routeStatLabel, { color: subtextColor }]}>Elevation{'\n'}Gain</Text>
                            <Text style={[styles.routeStatValue, { color: textColor }]}>{elevationGain ? `${elevationGain}m` : '--'}</Text>
                        </View>
                        <View style={[styles.routeStatItem, { backgroundColor: mode === 'light' ? 'rgba(241, 245, 249, 0.90)' : 'rgba(17, 24, 39, 0.50)', borderColor: mode === 'light' ? 'rgba(0, 0, 0, 0.08)' : 'rgba(55, 65, 81, 0.30)' }]}>
                            <Text style={[styles.routeStatLabel, { color: subtextColor }]}>Elevation{'\n'}Loss</Text>
                            <Text style={[styles.routeStatValue, { color: textColor }]}>{elevationLoss ? `${elevationLoss}m` : '--'}</Text>
                        </View>
                        <View style={[styles.routeStatItem, { backgroundColor: mode === 'light' ? 'rgba(241, 245, 249, 0.90)' : 'rgba(17, 24, 39, 0.50)', borderColor: mode === 'light' ? 'rgba(0, 0, 0, 0.08)' : 'rgba(55, 65, 81, 0.30)' }]}>
                            <Text style={[styles.routeStatLabel, { color: subtextColor }]}>Max Grade</Text>
                            <Text style={[styles.routeStatValue, { color: textColor }]}>--</Text>
                        </View>
                    </View>
                </GradientCard>

                {/* Notes Section */}
                <GradientCard
                    colors={sectionCardGradient}
                    style={[styles.notesCard, { borderColor: cardBorderColor }]}
                    contentStyle={styles.sectionCardContent}
                >
                    <View style={styles.notesHeader}>
                        <AppIcons name="sticky-note" type="FontAwesome" size={18} color="#FBBF24" />
                        <Text style={[styles.notesTitle, { color: textColor }]}>Notes</Text>
                    </View>

                    <View style={[styles.notesInputContainer, { backgroundColor: inputBgColor, borderColor: inputBorderColor }]}>
                        <TextInput
                            style={[styles.notesInput, { color: mode === 'light' ? '#374151' : '#ADAEBC' }]}
                            placeholder="Add notes about this workout..."
                            placeholderTextColor={subtextColor}
                            value={notes}
                            onChangeText={setNotes}
                            multiline
                        />
                    </View>

                    <View style={styles.notesFooter}>
                        {noteSavedSuccess ? (
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                                <AppIcons name="check-circle" type="FontAwesome5" size={13} color="#22C55E" />
                                <Text style={[styles.notesLastEdited, { color: '#22C55E' }]}>Saved!</Text>
                            </View>
                        ) : noteSavedAt ? (
                            <Text style={[styles.notesLastEdited, { color: subtextColor }]}>{noteSavedLabel}</Text>
                        ) : (
                            <View />
                        )}
                        <TouchableOpacity
                            style={[
                                styles.saveNoteButton,
                                { backgroundColor: mode === 'light' ? 'rgba(59, 130, 246, 0.10)' : '#1F2632' },
                                savingNote && { opacity: 0.6 },
                            ]}
                            onPress={handleSaveNote}
                            disabled={savingNote || !notes.trim()}
                            activeOpacity={0.7}
                        >
                            {savingNote ? (
                                <ActivityIndicator size="small" color="#60A5FA" />
                            ) : (
                                <Text style={styles.saveNoteButtonText}>Save Note</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </GradientCard>

                {/* Sync & Export Section */}
                <GradientCard
                    colors={sectionCardGradient}
                    style={[styles.syncExportCard, { borderColor: cardBorderColor }]}
                    contentStyle={styles.sectionCardContent}
                >
                    <View style={styles.syncExportHeader}>
                        <AppIcons name="cloud-upload-alt" type="FontAwesome5" size={18} color="#22D3EE" />
                        <Text style={[styles.syncExportTitle, { color: textColor }]}>Sync & Export</Text>
                    </View>

                    {Platform.OS === 'ios' && (
                        <TouchableOpacity onPress={handleSyncAppleHealth} activeOpacity={0.8} disabled={syncingAppleHealth}>
                            <View style={[styles.syncButtonWrapper, syncingAppleHealth && { opacity: 0.7 }]}>
                                <LinearGradient
                                    colors={['#EC4899', '#F43F5E']}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                    style={StyleSheet.absoluteFillObject}
                                />
                                <View style={styles.syncButtonInner}>
                                    <View style={styles.syncButtonContent}>
                                        <AppIcons name="heart" type="Entypo" size={20} color={Colors.white} solid />
                                        <Text style={styles.syncButtonText}>Sync to Apple Health</Text>
                                    </View>
                                    {syncingAppleHealth ? (
                                        <ActivityIndicator size="small" color={Colors.white} />
                                    ) : (
                                        <AppIcons name="chevron-right" type="FontAwesome5" size={14} color={Colors.white} />
                                    )}
                                </View>
                            </View>
                        </TouchableOpacity>
                    )}

                    {Platform.OS === 'android' && (
                        <TouchableOpacity onPress={handleSyncHealthConnect} activeOpacity={0.8} disabled={syncingHealthConnect}>
                            <View style={[styles.syncButtonWrapper, syncingHealthConnect && { opacity: 0.7 }]}>
                                <LinearGradient
                                    colors={['#3B82F6', '#06B6D4']}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                    style={StyleSheet.absoluteFillObject}
                                />
                                <View style={styles.syncButtonInner}>
                                    <View style={styles.syncButtonContent}>
                                       <SyncSvg />
                                        <Text style={styles.syncButtonText}>Sync to Health Connect</Text>
                                    </View>
                                    {syncingHealthConnect ? (
                                        <ActivityIndicator size="small" color={Colors.white} />
                                    ) : (
                                        <AppIcons name="chevron-right" type="FontAwesome5" size={14} color={Colors.white} />
                                    )}
                                </View>
                            </View>
                        </TouchableOpacity>
                    )}

                    <TouchableOpacity style={[styles.exportButton, { backgroundColor: mode === 'light' ? 'rgba(241, 245, 249, 0.90)' : 'rgba(17, 24, 39, 0.50)', borderColor: mode === 'light' ? 'rgba(0, 0, 0, 0.08)' : 'rgba(55, 65, 81, 0.50)' }]} onPress={handleExport} activeOpacity={0.8} disabled={exporting}>
                        <View style={styles.syncButtonContent}>
                            {exporting ? (
                                <ActivityIndicator size="small" color={subtextColor} />
                            ) : (
                                <AppIcons name="file-export" type="FontAwesome5" size={19} color={subtextColor} />
                            )}
                            <Text style={[styles.exportButtonText, { color: subtextColor }]}>Export</Text>
                        </View>
                        <AppIcons name="chevron-right" type="FontAwesome5" size={14} color={subtextColor} />
                    </TouchableOpacity>
                </GradientCard>

                {/* Save Workout Button */}
                <TouchableOpacity activeOpacity={0.8} onPress={handleSaveWorkout} disabled={saveLoading}>
                    <View style={styles.saveWorkoutButtonWrapper}>
                        <LinearGradient
                            colors={['#10B981', '#14B8A6']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={StyleSheet.absoluteFillObject}
                        />
                        {saveLoading ? (
                            <ActivityIndicator color={Colors.white} />
                        ) : (
                            <Text style={styles.saveWorkoutButtonText}>Save Workout</Text>
                        )}
                    </View>
                </TouchableOpacity>

                {/* Share Button */}
                <TouchableOpacity onPress={handleShare} activeOpacity={0.8}>
                    <View style={[styles.shareButtonWrapper, { borderColor: mode === 'light' ? 'rgba(0, 0, 0, 0.10)' : 'rgba(55, 65, 81, 0.50)' }]}>
                        <LinearGradient
                            colors={mode === 'light' ? ['rgba(156, 163, 175, 0.30)', 'rgba(209, 213, 219, 0.50)'] : ['rgba(77, 77, 77, 0.50)', 'rgba(179, 179, 179, 0.50)']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={StyleSheet.absoluteFillObject}
                        />
                        <Text style={[styles.shareButtonText, { color: mode === 'light' ? '#374151' : Colors.white }]}>Share</Text>
                    </View>
                </TouchableOpacity>
            </ScrollView>
        </AppView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingBottom: 90,
    },
    gradientCardWrapper: {
        borderRadius: moderateScale(24),
        overflow: 'hidden',
    },
    sectionCardContent: {
        padding: moderateScale(20),
    },
    statItemContent: {
        padding: moderateScale(14),
    },
    exerciseCardIconWrapper: {
        width: moderateScale(48),
        height: moderateScale(48),
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 16,
        overflow: 'hidden',
    },
    syncButtonWrapper: {
        width: '100%',
        height: moderateScale(56),
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: moderateScale(12),
    },
    syncButtonInner: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        flex: 1,
        paddingVertical: moderateScale(14),
        paddingHorizontal: moderateScale(20),
    },
    saveWorkoutButtonWrapper: {
        width: '100%',
        paddingTop: moderateScale(17),
        paddingBottom: moderateScale(11),
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: moderateScale(12),
    },
    shareButtonWrapper: {
        width: '100%',
        paddingTop: moderateScale(18),
        paddingBottom: moderateScale(14),
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 16,
        borderWidth: 0.33,
        overflow: 'hidden',
        marginBottom: moderateScale(24),
    },
    trainingLoadBarWrapper: {
        height: '100%',
        borderRadius: 9999,
        overflow: 'hidden',
    },
    pageTitle: {
        fontSize: moderateScale(13),
        fontFamily: Fonts.DrukWideBold,
        textAlign: 'center',
        letterSpacing: 1,
        marginBottom: moderateScale(20),
        marginTop: Platform.OS === 'ios' ? moderateScale(10) : moderateScale(0),
    },
    content: {
        flex: 1,
        paddingHorizontal: moderateScale(20),
    },
    successIconContainer: {
        alignItems: 'center',
        marginVertical: moderateScale(30),
    },
    successIcon: {
        width: moderateScale(80),
        height: moderateScale(80),
        borderRadius: moderateScale(40),
        justifyContent: 'center',
        alignItems: 'center',
    },
    congratsText: {
        fontSize: moderateScale(28),
        fontFamily: Fonts.InterBold,
        textAlign: 'center',
        marginBottom: moderateScale(8),
    },
    completedText: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.InterMidum,
        textAlign: 'center',
        marginBottom: moderateScale(20),
    },
    exerciseCard: {
        borderRadius: moderateScale(7),
        borderWidth: 0.5,
        marginBottom: moderateScale(15),
        marginTop:moderateScale(15),
        borderColor:'rgba(55, 65, 81, 0.50)'
    },
    exerciseCardContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        padding: moderateScale(20),
    },
    exerciseCardLeft: {
        flex: 1,
    },
    exerciseCardName: {
        fontSize: moderateScale(24),
        fontFamily: Fonts.InterBold,
        marginBottom: moderateScale(4),
        
    },
    exerciseCardTime: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.InterMidum,
        marginBottom: moderateScale(12),
    },
    completedStatus: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(16, 185, 129, 0.20)',
        borderRadius: moderateScale(100),
        borderWidth: 0.67,
        borderColor: 'rgba(16, 185, 129, 0.30)',
        paddingHorizontal: moderateScale(16),
        paddingVertical: moderateScale(4),
        alignSelf: 'flex-start',
    },
    completedDot: {
        width: moderateScale(5),
        height: moderateScale(5),
        borderRadius: moderateScale(5),
        backgroundColor: '#10B981',
        marginRight: moderateScale(8),
    },
    completedStatusText: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterBold,
        color: '#34D399',
    },
    exerciseCardIcon: {
        width: moderateScale(48),
        height: moderateScale(48),
        paddingVertical: moderateScale(10),
        paddingHorizontal: moderateScale(15.25),
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 16,
        borderWidth: 0,
        borderColor: '#E5E7EB',
    },
    summaryCard: {
        borderRadius: moderateScale(16),
        borderWidth: 0.33,
        padding: moderateScale(20),
        marginBottom: moderateScale(24),
    },
    summaryHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: moderateScale(20),
    },
    summaryHeaderLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    exerciseIconContainer: {
        width: moderateScale(53),
        height: moderateScale(48),
        borderRadius: moderateScale(8.348),
        borderWidth: 0,
        borderColor: '#E5E7EB',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: moderateScale(12),
    },
    summaryHeaderText: {
        flex: 1,
    },
    exerciseName: {
        fontSize: moderateScale(18),
        fontFamily: Fonts.InterBold,
        marginBottom: moderateScale(4),
    },
    exerciseTime: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        gap: moderateScale(10),
    },
    statItem: {
        width: '48%',
        borderRadius: 7.952,
        borderWidth: 0.331,
        borderColor: 'rgba(55, 65, 81, 0.50)',
        height:moderateScale(111),
    },
    statHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: moderateScale(8),
    },
    statHeaderLabel: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
        color: '#6B7280',
        marginLeft: moderateScale(6),
    },
    statValue: {
        fontSize: moderateScale(24),
        fontFamily: Fonts.InterBold,
        marginBottom: moderateScale(2),
    },
    statUnit: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
        color: '#6B7280',
    },
    heartRateCard: {
        borderRadius: 24,
        borderWidth: 1,
        borderColor: 'rgba(55, 65, 81, 0.50)',
        marginBottom: moderateScale(15),
        marginTop:moderateScale(15),
        width:'100%',
    },
    heartRateHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: moderateScale(16),
    },
    heartRateTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: moderateScale(8),
    },
    heartRateTitle: {
        fontSize: moderateScale(16),
        fontFamily: Fonts.InterBold,
        color:Colors.white,
    },
    heartRateBpmLabel: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
        color: '#9CA3AF',
    },
    heartRateStats: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: moderateScale(10),
        alignItems: 'flex-start',
        width: '100%',
        // paddingHorizontal: moderateScale(10),
    },
    heartRateStat: {
        alignItems: 'flex-start',
    },
    heartRateStatLabel: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
        color: '#9CA3AF',
        marginBottom: moderateScale(4),
    },
    heartRateStatValue: {
        fontSize: moderateScale(24),
        fontFamily: Fonts.InterBold,
        color: '#D94C4C',
    },
    heartRateGraphContainer: {
        backgroundColor: '#1a1f2e',
        borderRadius: 12,
        paddingTop: moderateScale(15),
        paddingBottom: moderateScale(10),
        paddingLeft: moderateScale(10),
        paddingRight: moderateScale(10),
        overflow: 'hidden',
        position: 'relative',
    },
    heartRateGraphWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        overflow: 'hidden',
    },
    heartRateGraph: {
        marginLeft: moderateScale(-15),
        borderRadius: 8,
    },
    graphXAxisLabel: {
        textAlign: 'center',
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
        color: '#6B7280',
        marginTop: moderateScale(-5),
        marginBottom: moderateScale(5),
    },
    graphYAxisLabel: {
        position: 'absolute',
        left: moderateScale(-12),
        top: '42%',
        fontSize: moderateScale(11),
        fontFamily: Fonts.InterMidum,
        color: '#9CA3AF',
        transform: [{ rotate: '-90deg' }],
        zIndex: 10,
    },
    hrVsPaceCard: {
        borderRadius: 24,
        borderWidth: 1,
        borderColor: 'rgba(55, 65, 81, 0.50)',
        marginBottom: moderateScale(24),
    },
    hrVsPaceHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: moderateScale(16),
    },
    hrVsPaceTitle: {
        fontSize: moderateScale(16),
        fontFamily: Fonts.InterSemiBold,
        color: Colors.white,
    },
    hrVsPaceUpdated: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
        color: '#6B7280',
    },
    hrVsPaceStats: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: moderateScale(16),
        marginBottom: moderateScale(20),
    },
    hrVsPaceStatBox: {
        flex: 1,
        borderRadius: 16,
        borderWidth: 0,
        borderColor: '#E5E7EB',
        backgroundColor: 'rgba(31, 41, 55, 0.50)',
        padding: moderateScale(16),
    },
    hrVsPaceStatHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: moderateScale(6),
        marginBottom: moderateScale(8),
    },
    hrVsPaceStatLabel: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
        color: '#9CA3AF',
    },
    hrVsPaceStatValueRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
        marginBottom: moderateScale(4),
    },
    hrVsPaceStatValue: {
        fontSize: moderateScale(30),
        fontFamily: Fonts.InterBold,
        color: Colors.white,
        lineHeight: moderateScale(36),
    },
    hrVsPaceStatUnit: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.InterMidum,
        color: '#6B7280',
        marginLeft: moderateScale(3),
    },
    hrVsPaceStatChange: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: moderateScale(4),
    },
    hrVsPaceStatChangeTextGreen: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
        color: '#34D399',
    },
    hrVsPaceStatChangeTextYellow: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
        color: '#FBBF24',
    },
    hrVsPaceGraphContainer: {
        borderRadius: 16,
        backgroundColor: '#1a1f2e',
        paddingTop: moderateScale(15),
        paddingBottom: moderateScale(10),
        paddingHorizontal: moderateScale(5),
    },
    hrVsPaceLegend: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: moderateScale(30),
        marginBottom: moderateScale(10),
    },
    hrVsPaceLegendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: moderateScale(8),
    },
    hrVsPaceLegendLine: {
        width: moderateScale(16),
        height: 2.5,
        borderRadius: 2,
    },
    hrVsPaceLegendText: {
        fontSize: moderateScale(10),
        fontFamily: Fonts.InterMidum,
        color: '#9CA3AF',
    },
    hrVsPaceChartWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    hrVsPaceGraph: {
        borderRadius: 12,
    },
    hrVsPaceYAxisLeftContainer: {
        height: 180,
        justifyContent: 'center',
        alignItems: 'center',
        width: moderateScale(10),
    },
    hrVsPaceYAxisLeft: {
        fontSize: moderateScale(11),
        fontFamily: Fonts.InterMidum,
        color: '#9CA3AF',
        transform: [{ rotate: '-90deg' }],
        width: moderateScale(55),
        textAlign: 'center',
    },
    hrVsPaceYAxisRightContainer: {
        height: 180,
        justifyContent: 'center',
        alignItems: 'center',
        width: moderateScale(25),
    },
    hrVsPaceYAxisRight: {
        fontSize: moderateScale(11),
        fontFamily: Fonts.InterMidum,
        color: '#9CA3AF',
        transform: [{ rotate: '-90deg' }],
        width: moderateScale(70),
        textAlign: 'center',
    },
    hrZonesCard: {
        borderRadius: 24,
        borderWidth: 1,
        borderColor: 'rgba(55, 65, 81, 0.50)',
        marginBottom: moderateScale(15),
    },
    hrZonesHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: moderateScale(16),
    },
    hrZonesIconStack: {
        width: moderateScale(24),
        height: moderateScale(20),
        marginRight: moderateScale(10),
        position: 'relative',
    },
    hrZonesIconLayer: {
        position: 'absolute',
        width: moderateScale(20),
        height: moderateScale(6),
        borderRadius: 2,
        left: 0,
    },
    hrZonesTitle: {
        fontSize: moderateScale(16),
        fontFamily: Fonts.InterSemiBold,
        color: Colors.white,
    },
    hrZoneRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: moderateScale(8),
    },
    hrZoneInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    hrZoneDot: {
        width: moderateScale(12),
        height: moderateScale(12),
        borderRadius: 9999,
        marginRight: moderateScale(8),
    },
    hrZoneName: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.InterMidum,
        color: Colors.white,
        marginRight: moderateScale(6),
    },
    hrZoneRange: {
        fontSize: moderateScale(10),
        fontFamily: Fonts.InterMidum,
        color: '#6B7280',
        lineHeight: moderateScale(16),
    },
    hrZoneTime: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.InterBold,
        color: Colors.white,
    },
    hrZoneBarContainer: {
        height: moderateScale(8),
        backgroundColor: 'rgba(55, 65, 81, 0.50)',
        borderRadius: 9999,
        marginBottom: moderateScale(12),
        overflow: 'hidden',
    },
    hrZoneBar: {
        height: '100%',
        borderRadius: 9999,
    },
    hrRecoveryCard: {
        borderRadius: 24,
        borderWidth: 1,
        borderColor: 'rgba(55, 65, 81, 0.50)',
        marginBottom: moderateScale(7),
    },
    hrRecoveryHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: moderateScale(10),
        marginBottom: moderateScale(16),
    },
    hrRecoveryTitle: {
        fontSize: moderateScale(18),
        fontFamily: Fonts.InterBold,
        color: Colors.white,
        marginBottom:10,
    },
    hrRecoveryStats: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: moderateScale(12),
    },
    hrRecoveryStatBox: {
        flex: 1,
        borderRadius: 16,
        backgroundColor: '#141922',
        padding: moderateScale(16),
        paddingLeft:22,
        // height:moderateScale(139),
    },
    hrRecoveryStatLabel: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
        color: '#9CA3AF',
        marginBottom: moderateScale(8),
    },
    hrRecoveryStatValue: {
        fontSize: moderateScale(30),
        fontFamily: Fonts.InterBold,
        color: '#4ECDC4',
    },
    hrRecoveryStatUnit: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
        color: '#9CA3AF',
        marginBottom: moderateScale(8),
    },
    hrRecoveryStatusRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: moderateScale(6),
    },
    hrRecoveryStatusText: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
        color: '#4ECDC4',
    },
    hrRecoveryMessageCard: {
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(55, 65, 81, 0.50)',
        backgroundColor: 'rgba(31, 41, 55, 0.50)',
        padding: moderateScale(16),
        marginBottom: moderateScale(15),
    },
    hrRecoveryMessageText: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
        color: '#9CA3AF',
        lineHeight: moderateScale(20),
    },
    trainingLoadCard: {
        borderRadius: 24,
        borderWidth: 1,
        borderColor: 'rgba(55, 65, 81, 0.50)',
        marginBottom: moderateScale(15),
    },
    trainingLoadHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: moderateScale(0),
    },
    trainingLoadTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: moderateScale(10),
    },
    trainingLoadTitle: {
        fontSize: moderateScale(18),
        fontFamily: Fonts.InterBold,
        color: Colors.white,
    },
    trainingLoadBadge: {
        backgroundColor: 'rgba(101, 101, 241, 0.20)',
        borderRadius: 2450,
        paddingHorizontal: moderateScale(20),
        paddingVertical: moderateScale(13),
    },
    trainingLoadBadgeText: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterBold,
        color: '#6565F1',
    },
    trainingLoadValueRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
        marginBottom: moderateScale(12),
    },
    trainingLoadValue: {
        fontSize: moderateScale(48),
        fontFamily: Fonts.InterBold,
        color: '#6565F1',
    },
    trainingLoadMax: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.InterMidum,
        color: '#9CA3AF',
        marginLeft: moderateScale(4),
    },
    trainingLoadBarContainer: {
        height: moderateScale(8),
        backgroundColor: 'rgba(55, 65, 81, 0.50)',
        borderRadius: 9999,
        marginBottom: moderateScale(16),
        overflow: 'hidden',
    },
    trainingLoadBar: {
        height: '100%',
        borderRadius: 9999,
        borderWidth: 0,
        borderColor: '#E5E7EB',
    },
    trainingLoadDescription: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
        color: '#9CA3AF',
        lineHeight: moderateScale(20),
    },
    rpeCard: {
        borderRadius: 24,
        borderWidth: 1,
        borderColor: 'rgba(55, 65, 81, 0.50)',
        marginBottom: moderateScale(15),
    },
    rpeHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: moderateScale(10),
        marginBottom: moderateScale(8),
    },
    rpeTitle: {
        fontSize: moderateScale(16),
        fontFamily: Fonts.InterBold,
        color: Colors.white,
    },
    rpeSubtitle: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.InterMidum,
        color: '#9CA3AF',
        marginBottom: moderateScale(16),
    },
    rpeButtonsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: moderateScale(10),
        marginBottom: moderateScale(5),
    },
    rpeButton: {
        width: moderateScale(43),
        height: moderateScale(43),
        borderRadius: moderateScale(16),
        backgroundColor: '#0F1629',
        justifyContent: 'center',
        alignItems: 'center',
    },
    rpeButtonSelected: {
        borderWidth: 1,
        borderColor: '#FFA726',
        backgroundColor: 'rgba(17, 24, 39, 0.80)',
    },
    rpeButtonText: {
        fontSize: moderateScale(23),
        fontFamily: Fonts.InterBold,
        color: Colors.white,
    },
    rpeButtonTextSelected: {
        color: '#F59E0B',
    },
    rpeLabelsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: moderateScale(5),
    },
    rpeLabel: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
        color: '#6B7280',
    },
    routeMapCard: {
        borderRadius: 24,
        borderWidth: 1,
        borderColor: 'rgba(55, 65, 81, 0.50)',
        marginBottom: moderateScale(24),
    },
    routeMapHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: moderateScale(16),
    },
    routeMapTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: moderateScale(10),
    },
    routeMapTitle: {
        fontSize: moderateScale(18),
        fontFamily: Fonts.InterBold,
        color: Colors.white,
    },
    ViewFullBoxStyle: {
        backgroundColor:'rgba(31, 38, 50, 0.20)',
        borderWidth:1,
        borderColor:'rgba(59, 130, 246, 0.30)',
        height:30,
        width:78,
        borderRadius:200,
         flexDirection: 'row',
        alignItems: 'center',
        justifyContent:'center',
    },
    routeMapViewFull: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterBold,
        color: '#60A5FA',
        fontWeight:'600'
    },
    mapContainer: {
        height: moderateScale(180),
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: moderateScale(16),
        position: 'relative',
        marginTop:5,
    },
    map: {
        ...StyleSheet.absoluteFillObject,
    },
    zoomControls: {
        position: 'absolute',
        right: moderateScale(10),
        bottom: moderateScale(10),
        gap: moderateScale(8),
    },
    zoomButton: {
        width: moderateScale(32),
        height: moderateScale(32),
        borderRadius: 8,
        backgroundColor: 'rgba(31, 41, 55, 0.80)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    routeStats: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    routeStatItem: {
        width: moderateScale(90),
        height: moderateScale(90),
        padding: moderateScale(13),
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'flex-start',
        gap: moderateScale(4),
        flexShrink: 0,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(55, 65, 81, 0.30)',
        backgroundColor: 'rgba(17, 24, 39, 0.50)',
    },
    routeStatLabel: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
        color: '#9CA3AF',
        marginBottom: moderateScale(4),
    },
    routeStatValue: {
        fontSize: moderateScale(18),
        fontFamily: Fonts.InterBold,
        color: Colors.white,
    },
    notesCard: {
        borderRadius: 24,
        borderWidth: 1,
        borderColor: 'rgba(55, 65, 81, 0.50)',
        marginBottom: moderateScale(15),
    },
    notesHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: moderateScale(10),
        marginBottom: moderateScale(16),
    },
    notesTitle: {
        fontSize: moderateScale(18),
        fontFamily: Fonts.InterBold,
        color: Colors.white,
    },
    notesInputContainer: {
        backgroundColor: '#0c1017',
        borderWidth:1,
        borderColor:'rgba(55, 65, 81, 0.30)',
        borderRadius: 16,
        padding: moderateScale(16),
        marginBottom: moderateScale(12),
        minHeight: moderateScale(80),
        paddingTop:10,
    },
    notesInput: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.InterMidum,
        color: '#ADAEBC',
        textAlignVertical: 'top',
    },
    notesFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    notesLastEdited: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
        color: '#6B7280',
    },
    saveNoteButton: {
        backgroundColor: '#1F2632',
        borderRadius: 6,
        borderWidth:1,
        borderColor:'rgba(59, 130, 246, 0.30)',
        paddingHorizontal: moderateScale(14),
        paddingVertical: moderateScale(8),
    },
    saveNoteButtonText: {
        fontSize: moderateScale(10),
        fontFamily: Fonts.InterBold,
        color: '#60A5FA',
    },
    syncExportCard: {
        borderRadius: 24,
        borderWidth: 1,
        borderColor: 'rgba(55, 65, 81, 0.50)',
        marginBottom: moderateScale(24),
    },
    syncExportHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: moderateScale(10),
        marginBottom: moderateScale(16),
    },
    syncExportTitle: {
        fontSize: moderateScale(18),
        fontFamily: Fonts.InterBold,
        color: Colors.white,
    },
    syncButton: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
        height: moderateScale(56),
        paddingVertical: moderateScale(14),
        paddingHorizontal: moderateScale(20),
        borderRadius: 16,
        borderWidth: 0,
        borderColor: '#E5E7EB',
        marginBottom: moderateScale(12),
        flexShrink: 0,
    },
    syncButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: moderateScale(10),
    },
    syncButtonText: {
        fontSize: moderateScale(16),
        fontFamily: Fonts.InterBold,
        color: Colors.white,
        top:-2
    },
    exportButton: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: 'rgba(17, 24, 39, 0.50)',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(55, 65, 81, 0.50)',
        padding: moderateScale(16),
    },
    exportButtonText: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.InterBold,
        color: '#9CA3AF',
    },
    saveWorkoutButton: {
        width: '100%',
        paddingTop: moderateScale(17),
        paddingBottom: moderateScale(11),
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 16,
        borderWidth: 0,
        borderColor: '#E5E7EB',
        marginBottom: moderateScale(12),
    },
    saveWorkoutButtonText: {
        fontSize: moderateScale(16),
        fontFamily: Fonts.InterBold,
        color: Colors.white,
    },
    shareButton: {
        width: '100%',
        paddingTop: moderateScale(18),
        paddingBottom: moderateScale(14),
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 16,
        borderWidth: 0.33,
        borderColor: 'rgba(55, 65, 81, 0.50)',
        marginBottom: moderateScale(24),
    },
    shareButtonText: {
        fontSize: moderateScale(16),
        fontFamily: Fonts.InterBold,
        color: Colors.white,
    },
});
