import React, { useState, useCallback, useRef, useEffect, useMemo } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    Platform,
    ScrollView,
    TextInput,
    Image,
    Modal,
    Animated,
    Alert,
} from "react-native";
import { Swipeable, ScrollView as GestureScrollView } from 'react-native-gesture-handler';
import { useTheme } from "@context/ThemeContext";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcons, AppLoader } from "@components/shared";
import { Colors, Fonts } from "@styles";
import { moderateScale } from "react-native-size-matters";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import {
    Logo,
    MenuCoaching,
    SmartScale,
    OutdoorRun,
    OutdoorCycle,
    Walkingpeopel,
    Yogaflow,
    SendsvgLight,
    SendsvgDark,
    ResistanceSvgs,
    YogaSvgSidemenu,
    MobilitySvgs,
    InteliRopeSidemenu,
    HIITsvg,
    Excersisesend,
    DeleteSvg,
} from "@svgs/index";
import LinearGradient from 'react-native-linear-gradient';
import { LocalGetHelper, LocalSetHelper } from "@helper";
import images from '@images/index';
import { PROFILE_IMAGE_PATH } from '../../../config';
import {
    useProfilePicture,
    useExerciseHistory,
    useDeleteExerciseHistory,
    useActivityTypes,
    useActiveSession,
    useStartSession,
} from '@customHooks';
import AppAlert from '@components/shared/AppAlert';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PANEL_WIDTH = SCREEN_WIDTH * 0.83;

interface MenuItem {
    id: number;
    title: string;
    icon: React.ReactNode;
    onPress: () => void;
}

interface HistoryItem {
    id: string;
    name: string;
    subtitle: string;
    gradientColors: string[];
    icon: 'run' | 'dumbbell' | 'cycle' | 'yoga' | 'mobility' | 'outdorrun' | 'outdorruncycle' | 'walking';
    raw?: any;
}

// ─── Exercise type UI config (icons & gradients) ───
type IconType = 'run' | 'dumbbell' | 'cycle' | 'yoga' | 'mobility' | 'outdorrun' | 'outdorruncycle' | 'walking';

interface ExerciseTypeUIConfig {
    icon: IconType;
    SvgComponent: React.FC<any>;
    gradientColors: string[];
    gradientDirection?: { start: { x: number; y: number }; end: { x: number; y: number } };
}

const EXERCISE_TYPE_UI: Record<string, ExerciseTypeUIConfig> = {
    outdoor_run: { icon: 'outdorrun', SvgComponent: OutdoorRun, gradientColors: ['#10B981', '#0D9488'] },
    indoor_run: { icon: 'outdorrun', SvgComponent: OutdoorRun, gradientColors: ['#66BB6A', '#43A047'] },
    outdoor_cycling: { icon: 'outdorruncycle', SvgComponent: OutdoorCycle, gradientColors: ['#3B82F6', '#1D4ED8'] },
    indoor_cycling: { icon: 'outdorruncycle', SvgComponent: OutdoorCycle, gradientColors: ['#42A5F5', '#1E88E5'] },
    walking: { icon: 'walking', SvgComponent: Walkingpeopel, gradientColors: ['#FFD13B', '#D4AB28'] },
    inteli_rope: { icon: 'run', SvgComponent: InteliRopeSidemenu, gradientColors: ['#B5621A', '#FF9D2C'], gradientDirection: { start: { x: 0, y: 0 }, end: { x: 1, y: 0 } } },
    resistance_training: { icon: 'dumbbell', SvgComponent: ResistanceSvgs, gradientColors: ['rgba(31, 41, 55, 0.80)', 'rgba(255, 0, 41, 0.80)'], gradientDirection: { start: { x: 0, y: 0 }, end: { x: 0, y: 1 } } },
    hiit_workout: { icon: 'cycle', SvgComponent: HIITsvg, gradientColors: ['rgba(31, 41, 55, 0.80)', 'rgba(255, 0, 41, 0.80)'], gradientDirection: { start: { x: 0, y: 0 }, end: { x: 0, y: 1 } } },
    yoga_flow: { icon: 'yoga', SvgComponent: YogaSvgSidemenu, gradientColors: ['rgba(31, 41, 55, 0.80)', 'rgba(255, 0, 41, 0.80)'], gradientDirection: { start: { x: 0, y: 0 }, end: { x: 0, y: 1 } } },
    mobility_stretching: { icon: 'mobility', SvgComponent: MobilitySvgs, gradientColors: ['rgba(31, 41, 55, 0.80)', 'rgba(255, 0, 41, 0.80)'], gradientDirection: { start: { x: 0, y: 0 }, end: { x: 0, y: 1 } } },
};

const DEFAULT_UI: ExerciseTypeUIConfig = {
    icon: 'mobility',
    SvgComponent: MobilitySvgs,
    gradientColors: ['rgba(31, 41, 55, 0.80)', 'rgba(255, 0, 41, 0.80)'],
    gradientDirection: { start: { x: 0, y: 0 }, end: { x: 0, y: 1 } },
};

// ─── Exercise type labels for display name ───
const TYPE_LABELS: Record<string, string> = {
    outdoor_run: 'Outdoor Run',
    indoor_run: 'Indoor Run',
    outdoor_cycling: 'Outdoor Cycle',
    indoor_cycling: 'Indoor Cycle',
    walking: 'Walking',
    inteli_rope: 'Inteli-Rope',
    resistance_training: 'Resistance',
    hiit_workout: 'HIIT',
    yoga_flow: 'Yoga',
    mobility_stretching: 'Mobility',
};

export default function ExerciseHistoryScreen() {
    const insets = useSafeAreaInsets();
    const { theme, mode } = useTheme();
    const navigation = useNavigation<any>();
    const [searchQuery, setSearchQuery] = useState('');
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedItem, setSelectedItem] = useState<HistoryItem | null>(null);
    const swipeableRefs = useRef<{ [key: string]: Swipeable | null }>({});

    // Theme-aware colors
    const containerBg = mode === 'light' ? '#F1F5F9' : '#000000';
    const backdropBg = mode === 'light' ? '#E2E8F0' : '#343434';
    const panelBg = mode === 'light' ? '#FFFFFF' : Colors.black;
    const textColor = mode === 'light' ? '#1F2937' : Colors.white;
    const subtextColor = mode === 'light' ? '#6B7280' : '#9CA3AF';
    const borderColor = mode === 'light' ? 'rgba(0, 0, 0, 0.1)' : '#898383';
    const historyRowGradient = mode === 'light'
        ? ['#F8FAFC', '#F1F5F9']
        : ['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)'];
    const historyRowBorderColor = mode === 'light' ? 'rgba(0, 0, 0, 0.08)' : 'rgba(55, 65, 81, 0.30)';
    const chevronBg = mode === 'light' ? 'rgba(0, 0, 0, 0.05)' : 'rgba(75, 85, 99, 0.3)';
    const modalBg = mode === 'light' ? 'rgba(255, 255, 255, 0.95)' : 'rgba(31, 41, 55, 0.75)';
    const modalTextColor = mode === 'light' ? '#1F2937' : Colors.white;

    // ─── API Hooks ───
    const { fetchExerciseHistory, loadMore, loading: historyLoading, error: historyError, data: historyItems, hasMore } = useExerciseHistory();
    const { deleteExerciseHistory, loading: deleteLoading } = useDeleteExerciseHistory();
    const { fetchActivityTypes, loading: typesLoading, exerciseTypes } = useActivityTypes();
    const { checkActiveSession, activeSession, hasActiveSession } = useActiveSession();
    const { startSession, loading: startLoading } = useStartSession();

    // ─── Load data on screen focus ───
    useFocusEffect(
        useCallback(() => {
            fetchExerciseHistory();
            fetchActivityTypes();
            checkActiveSession().then((result) => {
                if (result?.has_active_session && result.session) {
                    const sess = result.session;
                    if (sess.status === 'active' || sess.status === 'paused') {
                        Alert.alert(
                            'Active Session Found',
                            `You have an active "${sess.display_name || sess.exercise_name}" session. Would you like to continue?`,
                            [
                                { text: 'Discard', style: 'destructive', onPress: () => {} },
                                {
                                    text: 'Continue',
                                    onPress: () => {
                                        const uiConfig = EXERCISE_TYPE_UI[sess.exercise_type] || DEFAULT_UI;
                                        navigation.navigate('ExerciseProgressScreen', {
                                            sessionId: sess.id,
                                            exerciseName: sess.display_name || sess.exercise_name,
                                            exerciseType: sess.exercise_type,
                                            gradientColors: uiConfig.gradientColors,
                                            isResuming: true,
                                        });
                                    },
                                },
                            ]
                        );
                    } else if (sess.status === 'completed') {
                        Alert.alert(
                            'Unsaved Workout',
                            `You have an unsaved "${sess.display_name || sess.exercise_name}" workout. Would you like to save it?`,
                            [
                                { text: 'Dismiss', style: 'cancel' },
                                {
                                    text: 'View',
                                    onPress: () => {
                                        navigation.navigate('ExerciseCompleteScreen', {
                                            sessionId: sess.id,
                                            exerciseName: sess.display_name || sess.exercise_name,
                                            exerciseType: sess.exercise_type,
                                        });
                                    },
                                },
                            ]
                        );
                    }
                }
            });
        }, [])
    );

    // ─── Search: client-side filter ───
    const handleSearchChange = useCallback((text: string) => {
        setSearchQuery(text);
    }, []);

    const filteredHistoryItems = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        if (!query) return historyItems;
        return historyItems.filter(item => {
            const name = (item.name || '').toLowerCase();
            const type = (item.raw?.exercise_type || '').toLowerCase().replace(/_/g, ' ');
            const typeLabel = (TYPE_LABELS[item.raw?.exercise_type] || '').toLowerCase();
            const subtitle = (item.subtitle || '').toLowerCase();
            return name.includes(query) || type.includes(query) || typeLabel.includes(query) || subtitle.includes(query);
        });
    }, [searchQuery, historyItems]);

    // ─── Pagination: scroll to bottom → load more ───
    const handleScrollEnd = (event: any) => {
        const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
        const isNearBottom = layoutMeasurement.height + contentOffset.y >= contentSize.height - 50;
        if (isNearBottom && hasMore && !historyLoading) {
            loadMore();
        }
    };

    // ─── Handle "New Exercise" chip tap ───
    const handleExercisePress = (exerciseType: string, exerciseName: string) => {
        const uiConfig = EXERCISE_TYPE_UI[exerciseType] || DEFAULT_UI;

        navigation.navigate('ExerciseProgressScreen', {
            exerciseName,
            exerciseType,
            exerciseTime: new Date().toISOString(),
            gradientColors: uiConfig.gradientColors,
        });
    };

    // ─── Handle history item tap → navigate to detail ───
    const handleHistoryItemPress = (item: HistoryItem) => {
        navigation.navigate('ExerciseLog', { screen: 'ViewAllExerciseHistory' });
    };

    // ─── Delete handling ───
    const handleDeletePress = (item: HistoryItem) => {
        setSelectedItem(item);
        setShowDeleteModal(true);
        if (swipeableRefs.current[item.id]) {
            swipeableRefs.current[item.id]?.close();
        }
    };

    const handleConfirmDelete = () => {
        if (selectedItem) {
            deleteExerciseHistory(selectedItem.id)
                .then(() => {
                    AppAlert.show("Success", "Exercise deleted successfully");
                    fetchExerciseHistory();
                })
                .catch((err: any) => {
                    AppAlert.show("Error", err?.message || "Failed to delete exercise");
                });
        }
        setShowDeleteModal(false);
        setSelectedItem(null);
    };

    const handleCancelDelete = () => {
        setShowDeleteModal(false);
        setSelectedItem(null);
    };

    const renderRightActions = (item: HistoryItem) => {
        return (
            <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => handleDeletePress(item)}
            >
                <DeleteSvg />
            </TouchableOpacity>
        );
    };

    // ─── Render exercise icon for history list ───
    const renderHistoryIcon = (item: HistoryItem) => {
        switch (item.icon) {
            case 'outdorrun':
                return <OutdoorRun width={15} height={15} />;
            case 'outdorruncycle':
                return <OutdoorCycle width={14} height={14} />;
            case 'walking':
                return <Walkingpeopel width={15} height={15} />;
            case 'run':
                return <InteliRopeSidemenu width={15} height={15} />;
            case 'dumbbell':
                return <ResistanceSvgs color={Colors.white} />;
            case 'cycle':
                return <HIITsvg width={14} height={14} />;
            case 'yoga':
                return <Yogaflow width={15} height={15} color={Colors.white} />;
            case 'mobility':
                return <MobilitySvgs width={15} height={15} color={Colors.white} />;
            default:
                return <MobilitySvgs width={15} height={15} />;
        }
    };

    const handlePressLogo = () => {
        navigation.reset({
            index: 0,
            routes: [{ name: 'Main' }],
        });
    };

    const handleClosePanel = () => {
        navigation.goBack();
    };

    // ─── Render "New Exercise" chip from API data ───
    const renderExerciseTypeChip = (typeValue: string, label: string) => {
        const uiConfig = EXERCISE_TYPE_UI[typeValue] || DEFAULT_UI;
        const SvgIcon = uiConfig.SvgComponent;
        const direction = uiConfig.gradientDirection || { start: { x: 0, y: 0 }, end: { x: 1, y: 1 } };

        return (
            <TouchableOpacity
                key={typeValue}
                activeOpacity={0.8}
                onPress={() => handleExercisePress(typeValue, label)}
            >
                <View style={styles.newExerciseCardClip}>
                    <LinearGradient
                        colors={uiConfig.gradientColors}
                        start={direction.start}
                        end={direction.end}
                        style={StyleSheet.absoluteFillObject}
                    />
                    <View style={styles.newExerciseCardContent}>
                        <SvgIcon width={24} height={24} />
                        <Text style={styles.newExerciseLabel}>{TYPE_LABELS[typeValue] || label}</Text>
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: containerBg }]}>
            <View>
                <View style={[styles.backdrop, { backgroundColor: backdropBg }]} />
            </View>
            <TouchableOpacity
                style={[styles.closeButton, { top: Platform.OS === 'android' ? insets.top + moderateScale(10) : insets.top }]}
                onPress={handleClosePanel}>
                <MenuCoaching width={20} height={20} fill={textColor} />
            </TouchableOpacity>

            <View style={[styles.panel, { paddingTop: insets.top + 10, backgroundColor: panelBg }]}>
                {/* Header with Logo and Scale icon */}
                <View style={styles.headerRow}>
                    <TouchableOpacity style={styles.logoContainer} onPress={handlePressLogo}>
                        <Logo width={16} height={28} />
                    </TouchableOpacity>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <TouchableOpacity onPress={() => navigation.navigate('Main', { screen: 'ProfileStack' })} style={styles.scaleIconContainer}>
                        </TouchableOpacity>
                        <View style={styles.scaleIconContainer}>
                            <SmartScale fill={textColor} height={20} width={20} />
                        </View>
                    </View>
                </View>

                {/* Search Bar - Connected to API */}
                <View style={styles.searchRow}>
                    <View style={[styles.searchContainer, { borderColor: borderColor }]}>
                        <AppIcons
                            type="Feather"
                            name="search"
                            size={18}
                            color={'#898383'}
                        />
                        <TextInput
                            style={[styles.searchInput, { color: textColor }]}
                            placeholder="Search"
                            placeholderTextColor={'#898383'}
                            value={searchQuery}
                            onChangeText={handleSearchChange}
                            autoCapitalize="none"
                            autoCorrect={false}
                        />
                    </View>
                    <TouchableOpacity style={[styles.sendButton, { borderColor: borderColor }]}>
                        {mode === 'light' ? <SendsvgLight width={20} height={20} /> : <Excersisesend width={20} height={20} />}
                    </TouchableOpacity>
                </View>

                <ScrollView
                    style={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    nestedScrollEnabled={true}
                    contentContainerStyle={styles.scrollContentContainer}
                    onMomentumScrollEnd={handleScrollEnd}
                    scrollEventThrottle={16}
                >
                    {/* New Exercise Section - Dynamic from API */}
                    <Text style={[styles.sectionTitle, { color: textColor, marginBottom: 5 }]}>New Exercise</Text>
                    <GestureScrollView
                        horizontal
                        nestedScrollEnabled={true}
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.horizontalScrollContent}
                        style={styles.horizontalScrollView}
                    >
                        <View style={styles.newExerciseRow}>
                            {exerciseTypes.length > 0
                                ? exerciseTypes.map((type) =>
                                    renderExerciseTypeChip(type.value, type.label)
                                )
                                : /* Fallback while loading */
                                Object.entries(TYPE_LABELS).map(([value, label]) =>
                                    renderExerciseTypeChip(value, label)
                                )
                            }
                        </View>
                    </GestureScrollView>

                    {/* Exercise History Section */}
                    <View style={styles.historyHeader}>
                        <Text style={[styles.sectionTitle, { color: textColor, marginBottom: 0 }]}>Exercise History</Text>
                        <TouchableOpacity onPress={() => navigation.navigate('ExerciseLog', { screen: 'ViewAllExerciseHistory' })}>
                            <Text style={[styles.viewAllText, { color: subtextColor }]}>View All</Text>
                        </TouchableOpacity>
                    </View>

                    {/* History List - from API */}
                    {historyLoading && historyItems.length === 0 && (
                        <AppLoader />
                    )}
                    {!historyLoading && filteredHistoryItems.length === 0 && (
                        <Text style={[styles.historySubtitle, { color: subtextColor, textAlign: 'center', marginTop: 20 }]}>
                            {searchQuery.trim().length > 0 ? 'No matching exercises' : 'No exercise history yet'}
                        </Text>
                    )}
                    <View style={styles.historyList}>
                        {filteredHistoryItems.map((item) => (
                            <Swipeable
                                key={item.id}
                                ref={(ref) => { swipeableRefs.current[item.id] = ref; }}
                                renderRightActions={() => renderRightActions(item)}
                                overshootRight={false}
                            >
                                <TouchableOpacity
                                    activeOpacity={0.7}
                                    onPress={() => handleHistoryItemPress(item)}
                                >
                                    <View style={[styles.historyRowClip, { borderColor: historyRowBorderColor }]}>
                                        <LinearGradient
                                            colors={historyRowGradient}
                                            start={{ x: 0, y: 0 }}
                                            end={{ x: 1, y: 1 }}
                                            style={StyleSheet.absoluteFillObject}
                                        />
                                        <View style={styles.historyRowContent}>
                                            <View style={styles.historyLeft}>
                                                <View style={styles.historyIconClip}>
                                                    <LinearGradient
                                                        colors={item.gradientColors}
                                                        start={{ x: 0, y: 0 }}
                                                        end={{ x: 0, y: 1 }}
                                                        style={StyleSheet.absoluteFillObject}
                                                    />
                                                    {renderHistoryIcon(item)}
                                                </View>
                                                <View style={styles.historyTextContainer}>
                                                    <Text style={[styles.historyTitle, { color: textColor }]}>{item.name}</Text>
                                                    <Text style={[styles.historySubtitle, { color: subtextColor }]}>{item.subtitle}</Text>
                                                </View>
                                            </View>
                                            <View style={[styles.historyChevron, { backgroundColor: chevronBg }]}>
                                                <AppIcons name="chevron-right" type="Feather" size={18} color={subtextColor} />
                                            </View>
                                        </View>
                                    </View>
                                </TouchableOpacity>
                            </Swipeable>
                        ))}
                    </View>

                    {/* Load More Indicator */}
                    {historyLoading && historyItems.length > 0 && (
                        <View style={styles.loadMoreContainer}>
                            <AppLoader />
                        </View>
                    )}

                </ScrollView>
            </View>

            {/* Delete Confirmation Modal */}
            <Modal
                visible={showDeleteModal}
                transparent
                animationType="fade"
                onRequestClose={handleCancelDelete}
            >
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContainer, { backgroundColor: modalBg, borderColor: mode === 'light' ? 'rgba(0, 0, 0, 0.1)' : 'rgba(55, 65, 81, 0.50)' }]}>
                        <View style={styles.modalHeader}>
                            <TouchableOpacity
                                style={styles.modalBackButton}
                                onPress={handleCancelDelete}>
                                <AppIcons name="chevron-left" type="Feather" size={24} color={modalTextColor} />
                            </TouchableOpacity>
                            <Text style={[styles.modalTitle, { color: modalTextColor }]}>Delete Exercise?</Text>
                            <View style={styles.modalHeaderSpacer} />
                        </View>
                        <Text style={[styles.modalMessage, { color: modalTextColor }]}>
                            You will no longer be able{'\n'}to view this exercise.
                        </Text>
                        <View style={styles.ButtonCenter}>
                            <TouchableOpacity
                                style={styles.confirmDeleteButton}
                                onPress={handleConfirmDelete}
                            >
                                <Text style={styles.confirmDeleteButtonText}>Confirm Delete</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'row',
        backgroundColor: '#000000',
        borderTopLeftRadius: moderateScale(30),
        borderTopRightRadius: moderateScale(30),
        overflow: 'hidden',
    },
    backdrop: {
        width: SCREEN_WIDTH - PANEL_WIDTH,
        height: '100%',
        backgroundColor: '#343434',
        borderTopRightRadius: moderateScale(30),
        borderBottomRightRadius: moderateScale(30),
    },
    closeButton: {
        position: 'absolute',
        left: moderateScale(10),
        zIndex: 10,
        padding: moderateScale(8),
    },
    panel: {
        flex: 1,
        width: PANEL_WIDTH,
        backgroundColor: Colors.black,
        borderTopLeftRadius: moderateScale(20),
        borderBottomLeftRadius: moderateScale(20),
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: moderateScale(32),
        marginBottom: moderateScale(10),
    },
    headerSpacer: {
        width: moderateScale(40),
    },
    logoContainer: {
        alignItems: "center",
        width: '50%',
        flexDirection: 'row',
        justifyContent: 'center',
        paddingLeft: moderateScale(20),
    },
    scaleIconContainer: {
        marginLeft: moderateScale(20),
        alignItems: 'flex-end',
    },
    searchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: moderateScale(20),
        marginBottom: moderateScale(15),
        gap: moderateScale(10),
    },
    searchContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: moderateScale(14),
        borderWidth: 1,
        borderColor: '#898383',
        paddingHorizontal: moderateScale(5),
        height: moderateScale(40),
        gap: moderateScale(7),
    },
    searchInput: {
        flex: 1,
        fontSize: moderateScale(14),
        fontFamily: Fonts.OutfitRegular,
        padding: 0,
        color: Colors.white,
    },
    sendButton: {
        height: moderateScale(41),
        width: 45,
        borderRadius: moderateScale(14),
        borderWidth: 1,
        borderColor: '#898383',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    scrollContent: {
        flex: 1,
    },
    scrollContentContainer: {
        paddingHorizontal: moderateScale(20),
        paddingBottom: moderateScale(100),
    },
    menuSection: {
        marginBottom: moderateScale(10),
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: moderateScale(12),
    },
    menuItemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: moderateScale(12),
    },
    menuItemText: {
        fontSize: moderateScale(15),
        fontFamily: Fonts.OutfitRegular,
        color: Colors.white,
    },
    divider: {
        height: 1,
        backgroundColor: '#898383',
        marginVertical: moderateScale(10),
    },
    userInfoSection: {
        marginTop: moderateScale(5),
    },
    userInfoTop: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: moderateScale(10),
    },
    userAvatarContainer: {
        width: moderateScale(45),
        height: moderateScale(45),
        borderRadius: moderateScale(22.5),
        overflow: 'hidden',
        backgroundColor: Colors.gray,
    },
    userAvatar: {
        width: '100%',
        height: '100%',
    },
    userStatsContainer: {
        alignItems: 'flex-end',
    },
    userStatsValue: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.OutfitBold,
        color: Colors.white,
    },
    userStatsLabel: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.OutfitRegular,
        color: Colors.gray,
    },
    userName: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.OutfitMedium,
        color: Colors.white,
        marginBottom: moderateScale(8),
    },
    walletInfoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    walletLabel: {
        fontSize: moderateScale(13),
        fontFamily: Fonts.OutfitRegular,
        color: Colors.white,
    },
    walletAddress: {
        fontSize: moderateScale(13),
        fontFamily: Fonts.OutfitRegular,
        color: Colors.gray,
    },
    actionButtonsContainer: {
        flexDirection: 'row',
        gap: moderateScale(10),
        marginTop: moderateScale(20),
    },
    actionButton: {
        paddingVertical: moderateScale(10),
        paddingHorizontal: moderateScale(16),
        borderRadius: moderateScale(20),
        borderWidth: 1,
        borderColor: '#898383',
    },
    actionButtonText: {
        fontSize: moderateScale(13),
        fontFamily: Fonts.OutfitMedium,
        color: Colors.white,
    },
    // New Exercise Section Styles
    sectionTitle: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.InterBold,
        fontWeight: '600',
        marginBottom: moderateScale(12),
        color: Colors.white,
    },
    horizontalScrollView: {
        marginHorizontal: moderateScale(-20),
        marginBottom: moderateScale(24),
    },
    horizontalScrollContent: {
        paddingHorizontal: moderateScale(20),
    },
    newExerciseRow: {
        flexDirection: 'row',
        gap: moderateScale(8),
    },
    newExerciseCardClip: {
        width: moderateScale(55),
        height: moderateScale(50),
        borderRadius: moderateScale(7.193),
        overflow: 'hidden',
    },
    newExerciseCardContent: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: moderateScale(8),
    },
    newExerciseLabel: {
        fontSize: moderateScale(5),
        fontFamily: Fonts.InterBold,
        color: Colors.white,
        marginTop: moderateScale(5),
        textAlign: 'center',
    },
    // Exercise History Section Styles
    historyHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: moderateScale(8),
    },
    viewAllText: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.InterMidum,
        color: '#9CA3AF',
    },
    historyList: {
        gap: moderateScale(10),
    },
    historyRowClip: {
        borderRadius: moderateScale(16),
        overflow: 'hidden',
        borderWidth: 0.33,
        borderColor: 'rgba(55, 65, 81, 0.30)',
        marginBottom: 6,
    },
    historyRowContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        height: moderateScale(69),
        paddingHorizontal: moderateScale(14),
        paddingRight: 7,
    },
    historyLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    historyIconClip: {
        width: moderateScale(28),
        height: moderateScale(26),
        borderRadius: moderateScale(4),
        overflow: 'hidden',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: moderateScale(12),
    },
    historyTextContainer: {
        flex: 1,
    },
    historyTitle: {
        fontSize: moderateScale(15),
        fontFamily: Fonts.InterBold,
        fontWeight: '600',
        marginBottom: moderateScale(2),
        color: Colors.white,
    },
    historySubtitle: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.InterMidum,
        color: '#9CA3AF',
    },
    historyChevron: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: moderateScale(250),
        width: moderateScale(30),
        height: moderateScale(30),
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    // Load More
    loadMoreContainer: {
        paddingVertical: moderateScale(20),
        alignItems: 'center',
    },
    // Delete Button Styles
    deleteButton: {
        backgroundColor: '#C42122',
        justifyContent: 'center',
        alignItems: 'center',
        width: moderateScale(47),
        height: '90%',
        borderTopLeftRadius: moderateScale(14),
        borderBottomLeftRadius: moderateScale(14),
    },
    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        paddingTop: moderateScale(200),
        paddingHorizontal: moderateScale(30),
    },
    modalContainer: {
        backgroundColor: 'rgba(31, 41, 55, 0.75)',
        borderRadius: moderateScale(20),
        paddingVertical: moderateScale(24),
        paddingHorizontal: moderateScale(20),
        width: '100%',
        borderWidth: 1,
        borderColor: 'rgba(55, 65, 81, 0.50)',
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: moderateScale(16),
    },
    modalBackButton: {
        width: moderateScale(32),
        height: moderateScale(32),
        justifyContent: 'center',
        alignItems: 'flex-start',
    },
    modalHeaderSpacer: {
        width: moderateScale(32),
    },
    modalTitle: {
        fontSize: moderateScale(18),
        fontFamily: Fonts.InterBold,
        color: Colors.white,
        textAlign: 'center',
    },
    modalMessage: {
        fontSize: moderateScale(16),
        fontFamily: Fonts.OutfitMedium,
        color: Colors.white,
        textAlign: 'center',
        marginBottom: moderateScale(24),
        lineHeight: moderateScale(22),
    },
    confirmDeleteButton: {
        width: '55%',
        paddingVertical: moderateScale(15),
        borderRadius: moderateScale(12),
        backgroundColor: '#C42122',
        alignItems: 'center',
    },
    ButtonCenter: {
        flexDirection: 'row',
        justifyContent: 'center',
    },
    confirmDeleteButtonText: {
        fontSize: moderateScale(16),
        fontFamily: Fonts.InterBold,
        color: Colors.white,
    },
});
