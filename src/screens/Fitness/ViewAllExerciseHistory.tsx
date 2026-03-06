import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Platform,
    ActivityIndicator,
    Image,
    TextInput,
} from 'react-native';
import MapView, { Polyline, Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useTheme } from '@context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcons, AppView } from '@components/shared';
import { Colors, Fonts } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import MentalHealthHeaderBar from '@components/custom/MentalHealthHeaderBar';
import { OutdoorCycle, ResistanceTrainingSvg } from '@svgs/index';
import { useExerciseHistoryDetail } from '@customHooks';
import type { ExerciseDetailItem, ExerciseDetailSection } from '../customHooks/useExerciseHistoryHook';

const filterTabs = ['All Workouts', 'Running', 'Cycling', 'Strength'];

const FILTER_TYPE_MAP: Record<string, string[]> = {
    'Running': ['outdoor_run', 'indoor_run', 'walking'],
    'Cycling': ['outdoor_cycling', 'outdoor_cycle'],
    'Strength': ['resistance_training', 'hiit_workout'],
};

const EXERCISE_ICON_BG: Record<string, string[]> = {
    outdoor_run: ['#10B981', '#0D9488'],
    indoor_run: ['#F97316', '#EA580C'],
    outdoor_cycling: ['#06B6D4', '#0891B2'],
    walking: ['#FFD13B', '#D4AB28'],
    inteli_rope: ['#B5621A', '#FF9D2C'],
    resistance_training: ['#A855F7', '#9333EA'],
    hiit_workout: ['rgba(31, 41, 55, 0.80)', 'rgba(255, 0, 41, 0.80)'],
    yoga_flow: ['#EC4899', '#DB2777'],
    mobility_stretching: ['#06B6D4', '#0891B2'],
};

const formatTimeFromDate = (date: Date): string => {
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const formattedHours = hours % 12 || 12;
    const formattedMinutes = minutes.toString().padStart(2, '0');
    return `${formattedHours}:${formattedMinutes} ${ampm}`;
};

const formatSubtitle = (dateStr: string, durationMinutes: number | null): string => {
    const date = new Date(dateStr);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today.getTime() - 86400000);
    const exerciseDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    let timeStr: string;
    if (exerciseDay.getTime() >= yesterday.getTime()) {
        timeStr = formatTimeFromDate(date);
    } else {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        timeStr = `${months[date.getMonth()]} ${date.getDate()}`;
    }

    if (durationMinutes != null) {
        if (durationMinutes >= 60) {
            const hrs = Math.floor(durationMinutes / 60);
            const mins = durationMinutes % 60;
            const durStr = mins > 0 ? `${hrs}h ${mins}min` : `${hrs}h`;
            return `${timeStr} \u2022 ${durStr}`;
        }
        return `${timeStr} \u2022 ${durationMinutes} min`;
    }

    return timeStr;
};

// Separate component — uses callback ref to force map position after mount
const ExerciseMapCard = ({ coords, styles: s }: { coords: { latitude: number; longitude: number }[]; styles: any }) => {
    const center = coords[Math.floor(coords.length / 2)];
    const region = {
        latitude: Number(center.latitude),
        longitude: Number(center.longitude),
        latitudeDelta: coords.length > 1 ? 0.015 : 0.005,
        longitudeDelta: coords.length > 1 ? 0.015 : 0.005,
    };

    // Callback ref — fires when MapView native component mounts
    const mapCallbackRef = useCallback((mapView: MapView | null) => {
        if (mapView) {
            // Try multiple times to ensure map is ready
            setTimeout(() => mapView.animateToRegion(region, 0), 500);
            setTimeout(() => mapView.animateToRegion(region, 0), 1500);
        }
    }, [region.latitude, region.longitude]);

    return (
        <View style={s.mapContainer}>
            <MapView
                ref={mapCallbackRef}
                style={s.map}
                provider={PROVIDER_GOOGLE}
                mapType="standard"
                initialRegion={region}
                scrollEnabled={false}
                zoomEnabled={false}
                pitchEnabled={false}
                rotateEnabled={false}
            >
                {coords.length > 1 && (
                    <Polyline coordinates={coords} strokeColor="#22D3EE" strokeWidth={3} />
                )}
                <Marker coordinate={coords[0]} pinColor="#10B981" />
            </MapView>
        </View>
    );
};

export default function ViewAllExerciseHistory() {
    const { theme, mode } = useTheme();
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<any>();
    const [selectedTab, setSelectedTab] = useState('All Workouts');
    const [searchQuery, setSearchQuery] = useState('');

    const { fetchExerciseHistoryDetail, loadMore, loading, error, sections, hasMore } = useExerciseHistoryDetail();

    useEffect(() => {
        fetchExerciseHistoryDetail(1, 10);
    }, []);

    // Theme-aware colors
    const cardGradient = mode === 'light'
        ? ['#F1F5F9', '#E2E8F0']
        : ['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)'];
    const cardBorderColor = mode === 'light' ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.10)';
    const textColor = mode === 'light' ? '#1F2937' : Colors.white;
    const subtextColor = mode === 'light' ? '#6B7280' : '#9CA3AF';
    const statBgColor = mode === 'light' ? 'rgba(0, 0, 0, 0.05)' : 'rgba(0, 0, 0, 0.30)';
    const filterTabBg = mode === 'light' ? 'rgba(0, 0, 0, 0.05)' : 'rgba(255, 255, 255, 0.05)';
    const filterTabSelectedBg = mode === 'light' ? '#1F2937' : Colors.white;
    const filterTabText = mode === 'light' ? '#6B7280' : Colors.white;
    const filterTabSelectedText = mode === 'light' ? Colors.white : '#000000';
    const arrowBgColor = mode === 'light' ? 'rgba(0, 0, 0, 0.05)' : 'rgba(255, 255, 255, 0.05)';

    const filteredSections = useMemo((): ExerciseDetailSection[] => {
        const query = searchQuery.trim().toLowerCase();
        let result = sections;

        // Filter by tab
        if (selectedTab !== 'All Workouts') {
            const allowedTypes = FILTER_TYPE_MAP[selectedTab] || [];
            result = result
                .map(section => ({
                    ...section,
                    data: section.data.filter(item => allowedTypes.includes(item.exercise_type)),
                }))
                .filter(section => section.data.length > 0);
        }

        // Filter by search query
        if (query) {
            result = result
                .map(section => ({
                    ...section,
                    data: section.data.filter(item =>
                        (item.exercise_name || '').toLowerCase().includes(query) ||
                        (item.exercise_type || '').toLowerCase().replace(/_/g, ' ').includes(query)
                    ),
                }))
                .filter(section => section.data.length > 0);
        }

        return result;
    }, [sections, selectedTab, searchQuery]);

    const getExerciseIcon = (type: string) => {
        switch (type) {
            case 'outdoor_run':
            case 'indoor_run':
            case 'walking':
                return <AppIcons name="running" type="FontAwesome5" size={18} color={Colors.white} />;
            case 'resistance_training':
                return <ResistanceTrainingSvg width={26} height={28} />;
            case 'outdoor_cycling':
                return <OutdoorCycle width={25} height={20} />;
            case 'yoga_flow':
                return <AppIcons name="spa" type="FontAwesome5" size={16} color={Colors.white} />;
            case 'inteli_rope':
                return <AppIcons name="running" type="FontAwesome5" size={18} color={Colors.white} />;
            case 'hiit_workout':
                return <AppIcons name="fire" type="FontAwesome5" size={18} color={Colors.white} />;
            default:
                return <AppIcons name="running" type="FontAwesome5" size={18} color={Colors.white} />;
        }
    };

    const getIconBgColors = (type: string): string[] => {
        return EXERCISE_ICON_BG[type] || ['rgba(31, 41, 55, 0.80)', 'rgba(255, 0, 41, 0.80)'];
    };

    const buildDisplayStats = (exercise: ExerciseDetailItem): { label: string; value: string; key: string }[] => {
        const type = exercise.exercise_type;
        const fmt = (v: number | null | undefined, unit: string, decimals = 1) =>
            v != null && v > 0 ? `${Number(v).toFixed(decimals)} ${unit}` : '--';

        if (['outdoor_run', 'indoor_run', 'walking'].includes(type)) {
            return [
                { label: 'Distance', value: fmt(exercise.distance_km, 'km'), key: 'distance' },
                { label: 'Avg Pace', value: exercise.pace_per_km || '--', key: 'pace' },
                { label: 'Calories', value: exercise.calories != null ? `${Math.round(exercise.calories)}` : '--', key: 'calories' },
            ];
        }
        if (['outdoor_cycling', 'outdoor_cycle'].includes(type)) {
            return [
                { label: 'Distance', value: fmt(exercise.distance_km, 'km'), key: 'distance' },
                { label: 'Avg Speed', value: fmt(exercise.avg_speed_kmh, 'km/h'), key: 'speed' },
                { label: 'Calories', value: exercise.calories != null ? `${Math.round(exercise.calories)}` : '--', key: 'calories' },
            ];
        }
        if (['resistance_training', 'hiit_workout'].includes(type)) {
            return [
                { label: 'Exercises', value: exercise.total_exercises != null ? `${exercise.total_exercises}` : '--', key: 'exercises' },
                { label: 'Total Load', value: exercise.total_load_kg != null ? `${Math.round(exercise.total_load_kg)} kg` : '--', key: 'load' },
                { label: 'Calories', value: exercise.calories != null ? `${Math.round(exercise.calories)}` : '--', key: 'calories' },
            ];
        }
        if (['yoga_flow'].includes(type)) {
            return [
                { label: 'Poses', value: exercise.total_poses != null ? `${exercise.total_poses}` : '--', key: 'poses' },
                { label: 'Intensity', value: exercise.intensity || '--', key: 'intensity' },
                { label: 'Calories', value: exercise.calories != null ? `${Math.round(exercise.calories)}` : '--', key: 'calories' },
            ];
        }
        // Default: duration, steps, calories (for mobility_stretching, inteli_rope, etc.)
        return [
            { label: 'Duration', value: exercise.duration_minutes != null ? `${exercise.duration_minutes} min` : '--', key: 'duration' },
            { label: 'Steps', value: exercise.steps != null && exercise.steps > 0 ? `${exercise.steps}` : '--', key: 'steps' },
            { label: 'Calories', value: exercise.calories != null ? `${Math.round(exercise.calories)}` : '--', key: 'calories' },
        ];
    };

    const renderExerciseCard = (exercise: ExerciseDetailItem) => (
        <View key={exercise.id} style={[styles.exerciseCardClip, { borderColor: cardBorderColor }]}>
            <LinearGradient
                colors={cardGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFillObject}
            />
            <View style={styles.exerciseCardContent}>
                <View style={styles.exerciseCardHeader}>
                    <View style={styles.exerciseCardLeft}>
                        <View style={styles.exerciseIconClip}>
                            <LinearGradient
                                colors={getIconBgColors(exercise.exercise_type)}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={StyleSheet.absoluteFillObject}
                            />
                            {getExerciseIcon(exercise.exercise_type)}
                        </View>
                        <View style={styles.exerciseCardInfo}>
                            <Text style={[styles.exerciseCardName, { color: textColor }]}>
                                {exercise.display_name}
                            </Text>
                            <Text style={[styles.exerciseCardTime, { color: subtextColor }]}>
                                {formatSubtitle(exercise.exercise_date, exercise.duration_minutes)}
                            </Text>
                        </View>
                    </View>
                    <TouchableOpacity style={[styles.exerciseCardArrow, { backgroundColor: arrowBgColor }]}>
                        <AppIcons name="chevron-right" type="FontAwesome5" size={14} color={subtextColor} />
                    </TouchableOpacity>
                </View>

                {exercise.show_map && (() => {
                    let coords = exercise.route_coordinates;
                    if (typeof coords === 'string') {
                        try { coords = JSON.parse(coords); } catch { return null; }
                    }
                    if (!Array.isArray(coords) || coords.length === 0) return null;
                    if (!coords[0]?.latitude || !coords[0]?.longitude) return null;
                    return <ExerciseMapCard coords={coords} styles={styles} />;
                })()}

                <View style={styles.exerciseStatsContainer}>
                    {buildDisplayStats(exercise).map((stat, index) => (
                        <View key={index} style={[styles.exerciseStatItem, { backgroundColor: statBgColor }]}>
                            <Text style={[styles.exerciseStatLabel, { color: subtextColor }]}>{stat.label}</Text>
                            <Text style={[styles.exerciseStatValue, { color: textColor }]}>{stat.value}</Text>
                        </View>
                    ))}
                </View>
            </View>
        </View>
    );

    const handleMenuPress = () => {
        navigation.navigate('ExerciseHistoryScreen');
    };

    const handleLoadMore = () => {
        if (!loading && hasMore) {
            loadMore();
        }
    };

    return (
        <AppView style={[styles.container, { backgroundColor: theme.homeBg }]}>
            <MentalHealthHeaderBar onMenuPress={handleMenuPress} />
            <Text style={[styles.pageTitle, { color: theme.text }]}>Exercise History</Text>

            {/* Search Bar */}
            <View style={[styles.searchContainer, { backgroundColor: mode === 'light' ? 'rgba(0, 0, 0, 0.05)' : 'rgba(255, 255, 255, 0.08)', borderColor: cardBorderColor }]}>
                <AppIcons name="search" type="Feather" size={18} color={subtextColor} />
                <TextInput
                    style={[styles.searchInput, { color: textColor }]}
                    placeholder="Search exercises..."
                    placeholderTextColor={subtextColor}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    autoCorrect={false}
                />
                {searchQuery.length > 0 && (
                    <TouchableOpacity onPress={() => setSearchQuery('')} activeOpacity={0.7}>
                        <AppIcons name="x" type="Feather" size={18} color={subtextColor} />
                    </TouchableOpacity>
                )}
            </View>

            {/* Filter Tabs */}
            <View style={styles.filterTabsWrapper}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.filterTabsContainer}
                >
                    {filterTabs.map((tab) => (
                        <TouchableOpacity
                            key={tab}
                            style={[
                                styles.filterTab,
                                { backgroundColor: filterTabBg },
                                selectedTab === tab && [styles.filterTabSelected, { backgroundColor: filterTabSelectedBg }],
                            ]}
                            onPress={() => setSelectedTab(tab)}
                            activeOpacity={0.7}
                        >
                            <Text
                                style={[
                                    styles.filterTabText,
                                    { color: filterTabText },
                                    selectedTab === tab && [styles.filterTabTextSelected, { color: filterTabSelectedText }],
                                ]}
                            >
                                {tab}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            <ScrollView
                style={styles.content}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
            >
                {loading && sections.length === 0 ? (
                    <ActivityIndicator size="large" color={textColor} style={{ marginTop: 40 }} />
                ) : filteredSections.length === 0 ? (
                    <Text style={[styles.emptyText, { color: subtextColor }]}>No exercises found</Text>
                ) : (
                    <>
                        {filteredSections.map((section) => (
                            <View key={section.title}>
                                <Text style={[styles.sectionTitle, { color: textColor }]}>{section.title}</Text>
                                {section.data.map(renderExerciseCard)}
                            </View>
                        ))}
                    </>
                )}

                {hasMore && sections.length > 0 && (
                    <TouchableOpacity activeOpacity={0.7} onPress={handleLoadMore}>
                        <View style={[styles.loadMoreClip, { borderColor: cardBorderColor }]}>
                            <LinearGradient
                                colors={cardGradient}
                                start={{ x: 0, y: 0.5 }}
                                end={{ x: 1, y: 0.5 }}
                                style={StyleSheet.absoluteFillObject}
                            />
                            <View style={styles.loadMoreContent}>
                                {loading ? (
                                    <ActivityIndicator size="small" color={textColor} />
                                ) : (
                                    <>
                                        <Text style={[styles.loadMoreText, { color: textColor }]}>Load More Workouts</Text>
                                        <AppIcons name="chevron-down" type="FontAwesome5" size={12} color={textColor} />
                                    </>
                                )}
                            </View>
                        </View>
                    </TouchableOpacity>
                )}
            </ScrollView>
        </AppView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 40,
        paddingBottom: 90,
    },
    pageTitle: {
        fontSize: moderateScale(13),
        fontFamily: Fonts.DrukWideBold,
        textAlign: 'center',
        letterSpacing: 1,
        marginBottom: moderateScale(15),
        marginTop: Platform.OS === 'ios' ? moderateScale(10) : moderateScale(0),
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: moderateScale(20),
        marginTop: moderateScale(15),
        paddingHorizontal: moderateScale(14),
        paddingVertical: Platform.OS === 'ios' ? moderateScale(10) : moderateScale(2),
        borderRadius: moderateScale(12),
        borderWidth: 1,
        gap: moderateScale(8),
    },
    searchInput: {
        flex: 1,
        fontSize: moderateScale(14),
        fontFamily: Fonts.OutfitRegular,
        paddingVertical: moderateScale(4),
    },
    filterTabsWrapper: {
        paddingHorizontal: moderateScale(20),
        marginBottom: moderateScale(30),
        marginTop: moderateScale(15),
    },
    filterTabsContainer: {
        flexDirection: 'row',
        gap: moderateScale(10),
    },
    filterTab: {
        height: moderateScale(40),
        paddingHorizontal: moderateScale(20),
        borderRadius: 2560,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    filterTabSelected: {
        height: moderateScale(40),
    },
    filterTabText: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.InterMidum,
        fontWeight: '600',
    },
    filterTabTextSelected: {
        fontFamily: Fonts.InterMidum,
        fontSize: moderateScale(14),
        fontWeight: '600',
    },
    content: {
        flex: 1,
        paddingHorizontal: moderateScale(20),
    },
    sectionTitle: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterBold,
        marginBottom: moderateScale(12),
        marginTop: moderateScale(0),
    },
    emptyText: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.InterMidum,
        textAlign: 'center',
        marginTop: moderateScale(40),
    },
    exerciseCardClip: {
        borderRadius: 24,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.10)',
        marginBottom: moderateScale(15),
    },
    exerciseCardContent: {
        padding: moderateScale(21),
    },
    exerciseCardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: moderateScale(12),
    },
    exerciseCardLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: moderateScale(12),
    },
    exerciseIconClip: {
        width: moderateScale(48),
        height: moderateScale(44),
        borderRadius: 7.6,
        overflow: 'hidden',
        justifyContent: 'center',
        alignItems: 'center',
        flexShrink: 0,
    },
    exerciseCardInfo: {
        gap: moderateScale(2),
    },
    exerciseCardName: {
        fontSize: moderateScale(18),
        fontFamily: Fonts.InterBold,
        fontWeight: '700',
    },
    exerciseCardTime: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.InterMidum,
    },
    exerciseCardArrow: {
        width: moderateScale(36),
        height: moderateScale(36),
        borderRadius: 1454,
        justifyContent: 'center',
        alignItems: 'center',
    },
    mapContainer: {
        height: moderateScale(128),
        borderRadius: 12,
        overflow: 'hidden',
        marginBottom: moderateScale(12),
        marginTop: 12,
    },
    map: {
        ...StyleSheet.absoluteFillObject,
    },
    exerciseStatsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 8,
    },
    exerciseStatItem: {
        width: moderateScale(95),
        height: moderateScale(68),
        padding: moderateScale(12),
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'flex-start',
        gap: moderateScale(4),
        flexShrink: 0,
        borderRadius: 12,
        borderWidth: 0,
        borderColor: '#E5E7EB',
    },
    exerciseStatLabel: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
        marginBottom: moderateScale(4),
    },
    exerciseStatValue: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.InterSemiBold,
    },
    loadMoreClip: {
        borderRadius: 16,
        overflow: 'hidden',
        borderWidth: 1,
        marginTop: moderateScale(10),
        marginBottom: moderateScale(20),
    },
    loadMoreContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: moderateScale(8),
        paddingVertical: moderateScale(16),
    },
    loadMoreText: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.InterBold,
    },
});
