import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  StatusBar,
  TouchableOpacity,
  Modal,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { AppIcons, AppText, AppView } from '@components/shared';
import { Colors, Fonts } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import MentalHealthHeaderBar from '@components/custom/MentalHealthHeaderBar';
import LinearGradient from 'react-native-linear-gradient';
import {
  ClockSvgs,
  LocationSvg,
  CaloriesSvg,
  OutdoorRun,
  OutdoorCycle,
  Walkingpeopel,
  HRzone,
  StartButtonSvgs,
  ArrowExe,
  Clock2Svg,
  Yogaflowsvg,
  HIITsvg,
  ResistanceSvgs,
  MobilitySvgs,
  InteliRopeSidemenu,
  MorningRun,
} from '@svgs/index';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { useActivityTypes, useRecentActivities, useActiveSession } from '@customHooks';
import { useDeviceConnectivity } from '@customHooks/useDeviceConnectivity';

// Gradient Card Component - Uses absolute positioning for iOS compatibility
const GradientCard = ({
  colors,
  children,
  style,
  contentStyle,
}: {
  colors: string[];
  children: React.ReactNode;
  style?: any;
  contentStyle?: any;
}) => (
  <View style={[styles.gradientCardWrapper, style]}>
    <LinearGradient
      colors={colors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={StyleSheet.absoluteFillObject}
    />
    <View style={contentStyle}>{children}</View>
  </View>
);

export default function ExerciseLogScreen() {
  const { theme, mode } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const [selectedExercise, setSelectedExercise] = useState<string | null>(null);
  const [selectedExerciseType, setSelectedExerciseType] = useState<string | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const { fetchActivityTypes, loading: activityTypesLoading, activityTypes, exerciseTypes } = useActivityTypes();
  const { fetchRecentActivities, loading: recentLoading, activities: recentActivitiesData } = useRecentActivities();
  const { checkActiveSession } = useActiveSession();

  useEffect(() => {
    fetchActivityTypes();
    // Check for active session on mount (crash recovery)
    checkActiveSession().then((result) => {
      if (result?.has_active_session && result.session) {
        const sess = result.session;
        if (sess.status === 'active' || sess.status === 'paused') {
          navigation.navigate('ExerciseProgressScreen', {
            sessionId: sess.id,
            exerciseName: sess.display_name || sess.exercise_name,
            exerciseType: sess.exercise_type,
            isResuming: true,
          });
        } else if (sess.status === 'completed') {
          navigation.navigate('ExerciseCompleteScreen', {
            sessionId: sess.id,
            exerciseName: sess.display_name || sess.exercise_name,
            exerciseType: sess.exercise_type,
          });
        }
      }
    });
  }, []);

  // Re-fetch recent activities every time screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchRecentActivities();
    }, [])
  );

  useEffect(() => {
    if (route.params?.selectedExercise) {
      setSelectedExercise(route.params.selectedExercise);
    }
  }, [route.params?.selectedExercise]);

  const ICON_MAP: Record<string, (size?: number) => React.ReactNode> = {
    running: (size = 24) => <OutdoorRun width={size} height={size} />,
    cycling: (size = 24) => <OutdoorCycle width={size} height={size} />,
    hiking: (size = 24) => <Walkingpeopel width={size} height={size} />,
    walking: (size = 24) => <Walkingpeopel width={size} height={size} />,
    yoga: (size = 24) => <Yogaflowsvg width={size} height={size} />,
    hiit: (size = 24) => <HIITsvg width={size} height={size} />,
    resistance: (size = 24) => <ResistanceSvgs width={size} height={size} />,
    mobility: (size = 24) => <MobilitySvgs width={size} height={size} />,
    rope: (size = 24) => <InteliRopeSidemenu width={size} height={size} />,
  };

  const getIconForActivity = (iconName: string, size = 24) => {
    const iconRenderer = ICON_MAP[iconName];
    if (iconRenderer) return iconRenderer(size);
    return (
      <AppIcons
        name="run"
        type="MaterialCommunityIcons"
        size={size}
        color={Colors.white}
      />
    );
  };

  const exerciseOptionsFromAPI = exerciseTypes.length > 0
    ? exerciseTypes.map((et, i) => ({
        id: i + 1,
        name: et.label,
        iconKey: et.icon,
        exerciseTypeValue: et.value,
        icon: getIconForActivity(et.icon),
        gradientColors: [et.color, et.color + 'CC'],
      }))
    : activityTypes.map((activity) => ({
        id: activity.id,
        name: activity.name,
        iconKey: activity.icon,
        exerciseTypeValue: activity.icon,
        icon: getIconForActivity(activity.icon),
        gradientColors: [activity.color, activity.color + 'CC'],
      }));

  const openDropdown = () => {
    setShowDropdown(true);
  };

  const handleExerciseCardPress = (
    exerciseName: string,
    gradientColors: string[],
    exerciseType: string,
  ) => {
    if (selectedExercise === exerciseName) {
      setSelectedExercise(null);
      setSelectedExerciseType(null);
    } else {
      setSelectedExercise(exerciseName);
      setSelectedExerciseType(exerciseType);
    }
    navigation.push('ExerciseProgressScreen', {
      exerciseName,
      exerciseType,
      exerciseTime: `Today, ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true })}`,
    });
  };

  const cardBg = mode === 'light' ? '#F1F5F9' : 'rgba(31, 41, 55, 0.80)';
  const textColor = mode === 'light' ? '#1F2937' : Colors.white;
  const subtextColor = mode === 'light' ? '#6B7280' : Colors.white;
  const optionalTextColor = mode === 'light' ? '#6B7280' : Colors.white;
  const cardBorderColor =
    mode === 'light' ? 'rgba(0, 0, 0, 0.08)' : 'rgba(55, 65, 81, 0.30)';
  const chevronColor = mode === 'light' ? '#9CA3AF' : '#4B5563';

  // Map exercise_type values to ICON_MAP keys (same icons as dropdown)
  const EXERCISE_TYPE_TO_ICON_KEY: Record<string, string> = {
    outdoor_run: 'running',
    indoor_run: 'running',
    outdoor_cycle: 'cycling',
    outdoor_cycling: 'cycling',
    walking: 'walking',
    hiking: 'hiking',
    yoga_flow: 'yoga',
    hiit_workout: 'hiit',
    resistance_training: 'resistance',
    mobility_stretching: 'mobility',
    inteli_rope: 'rope',
  };

  const RECENT_ICON_SIZE = 36;

  const getRecentIcon = (exerciseType: string) => {
    const iconKey = EXERCISE_TYPE_TO_ICON_KEY[exerciseType];
    return getIconForActivity(iconKey || exerciseType, RECENT_ICON_SIZE);
  };

  const defaultRecentExercises = [
    { name: 'Outdoor Run', exerciseType: 'outdoor_run', icon: getIconForActivity('running', RECENT_ICON_SIZE), gradientColors: ['#10B981', '#0D9488'] },
    { name: 'Outdoor Cycle', exerciseType: 'outdoor_cycling', icon: getIconForActivity('cycling', RECENT_ICON_SIZE), gradientColors: ['#3B82F6', '#1D4ED8'] },
    { name: 'Walking', exerciseType: 'walking', icon: getIconForActivity('walking', RECENT_ICON_SIZE), gradientColors: ['#FFD13B', '#D4AB28'] },
  ];

  const recentExercises = defaultRecentExercises.map((defaultBox, index) => {
    const apiActivity = recentActivitiesData[index];
    if (apiActivity) {
      return {
        name: apiActivity.display_name,
        exerciseType: apiActivity.exercise_type,
        icon: getRecentIcon(apiActivity.exercise_type),
        gradientColors: defaultBox.gradientColors,
      };
    }
    return defaultBox;
  });

  const exerciseOptions = [
    {
      name: 'Outdoor Run',
      iconKey: 'running',
      icon: <OutdoorRun width={24} height={24} />,
      gradientColors: ['#10B981', '#0D9488'],
    },
    {
      name: 'Indoor Run',
      iconKey: 'running',
      icon: <OutdoorRun width={24} height={24} />,
      gradientColors: ['#F97316', '#EA580C'],
    },
    {
      name: 'Outdoor Cycle',
      iconKey: 'cycling',
      icon: <OutdoorCycle width={24} height={24} />,
      gradientColors: ['#3B82F6', '#1D4ED8'],
    },
    {
      name: 'Indoor Cycle',
      iconKey: 'cycling',
      icon: <OutdoorCycle width={24} height={24} />,
      gradientColors: ['#8B5CF6', '#7C3AED'],
    },
    {
      name: 'Walking',
      iconKey: 'walking',
      icon: <Walkingpeopel width={24} height={24} />,
      gradientColors: ['#FFD13B', '#D4AB28'],
    },
    {
      name: 'Hiking',
      iconKey: 'hiking',
      icon: <Walkingpeopel width={24} height={24} />,
      gradientColors: ['#14B8A6', '#0D9488'],
    },
    {
      name: 'Swimming',
      iconKey: 'swimming',
      icon: (
        <AppIcons
          name="swim"
          type="MaterialCommunityIcons"
          size={24}
          color={Colors.white}
        />
      ),
      gradientColors: ['#06B6D4', '#0891B2'],
    },
    {
      name: 'Yoga',
      iconKey: 'yoga',
      icon: (
        <AppIcons
          name="meditation"
          type="MaterialCommunityIcons"
          size={24}
          color={Colors.white}
        />
      ),
      gradientColors: ['#EC4899', '#DB2777'],
    },
  ];

  const targetOptions = [
    {
      icon: <ClockSvgs />,
      iconType: 'MaterialCommunityIcons',
      iconBg: 'rgba(5, 150, 105, 0.20)',
      title: 'Time',
      colorset: '#34D399',
      subtitle: 'Set duration',
      value: '30 min',
    },
    {
      icon: <LocationSvg />,
      iconType: 'MaterialCommunityIcons',
      iconBg: 'rgba(37, 99, 235, 0.20)',
      title: 'Distance',
      colorset: '#60A5FA',
      subtitle: 'Set target distance',
      value: '5.0 km',
    },
    {
      icon: <CaloriesSvg />,
      iconType: 'MaterialCommunityIcons',
      iconBg: 'rgba(255, 107, 74, 0.20)',
      title: 'Calories',
      colorset: '#FF6B4A',
      subtitle: 'Burn target',
      value: '350 kcal',
    },
    {
      icon: <HRzone />,
      iconType: 'MaterialCommunityIcons',
      iconBg: 'rgba(220, 38, 38, 0.20)',
      title: 'HR Zone',
      colorset: '#F87171',
      subtitle: 'Heart rate target',
      value: 'Zone 3',
    },
  ];

  const deviceStatusItems = useDeviceConnectivity(
    <Clock2Svg width={20} height={20} />,
  );

  const deviceStatusBg = mode === 'light' ? '#F1F5F9' : '#1F2937';
  const deviceLabelColor = mode === 'light' ? '#64748B' : '#9CA3AF';
  const deviceStatusBorderColor =
    mode === 'light' ? 'rgba(0, 0, 0, 0.05)' : 'transparent';

  const handleMenuPress = () => {
    navigation.navigate('ExerciseHistoryScreen');
  };

  return (
    <AppView
      style={[
        styles.container,
        { backgroundColor: theme.homeBg, paddingTop: insets.top },
      ]}
    >
      <StatusBar
        barStyle={mode === 'light' ? 'dark-content' : 'light-content'}
        backgroundColor="transparent"
        translucent
      />
      <MentalHealthHeaderBar onMenuPress={handleMenuPress} />
      <AppText style={[styles.title, { color: theme.text }]}>
        Exercise Log
      </AppText>
      <AppText style={styles.subtitle}>
        Log & track every exercise session
      </AppText>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: moderateScale(100) + insets.bottom },
        ]}
      >
        <AppText style={[styles.sectionTitle, { color: textColor }]}>
          Activity Type
        </AppText>
        <View collapsable={false}>
          <TouchableOpacity onPress={openDropdown} activeOpacity={0.7}>
            {mode === 'dark' ? (
              <GradientCard
                colors={['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)']}
                style={styles.dropdownButtonWrapper}
                contentStyle={styles.dropdownButtonContent}
              >
                <AppText
                  style={[
                    styles.dropdownText,
                    { color: selectedExercise ? textColor : subtextColor },
                  ]}
                >
                  {selectedExercise || 'Select Exercise'}
                </AppText>
                <ArrowExe />
                {/* <AppIcons
                  name="chevron-down"
                  type="Feather"
                  size={24}
                  color={textColor}
                /> */}
              </GradientCard>
            ) : (
              <View
                style={[
                  styles.dropdownButton,
                  {
                    backgroundColor: cardBg,
                    borderWidth: 1,
                    borderColor: cardBorderColor,
                  },
                ]}
              >
                <AppText
                  style={[
                    styles.dropdownText,
                    { color: selectedExercise ? textColor : subtextColor },
                  ]}
                >
                  {selectedExercise || 'Select Exercise'}
                </AppText>
                <AppIcons
                  name="chevron-down"
                  type="Feather"
                  size={24}
                  color={textColor}
                />
              </View>
            )}
          </TouchableOpacity>
        </View>

        <AppText
          style={[
            styles.sectionTitle,
            { color: textColor, marginTop: moderateScale(30) },
          ]}
        >
          Recent Exercises
        </AppText>
        <View style={styles.recentExercisesRow}>
          {recentExercises.map((exercise, index) => {
            const isSelected = selectedExercise === exercise.name;
            return (
              <TouchableOpacity
                key={index}
                onPress={() =>
                  handleExerciseCardPress(
                    exercise.name,
                    exercise.gradientColors,
                    exercise.exerciseType,
                  )
                }
                activeOpacity={0.8}
                style={styles.exerciseCardWrapper}
              >
                <GradientCard
                  colors={exercise.gradientColors}
                  style={[
                    styles.exerciseCardGradientWrapper,
                    isSelected
                      ? styles.exerciseCardSelected
                      : styles.exerciseCardUnselected,
                  ]}
                  contentStyle={styles.exerciseCardContent}
                >
                  <View style={styles.exerciseIconContainer}>
                    {exercise.icon}
                  </View>
                  <AppText style={styles.exerciseCardText}>
                    {exercise.name}
                  </AppText>
                </GradientCard>
              </TouchableOpacity>
            );
          })}
        </View>

        <AppText
          style={[
            styles.sectionTitle,
            { color: textColor, marginTop: moderateScale(30) },
          ]}
        >
          Set Target{' '}
          <AppText style={[styles.optionalText, { color: optionalTextColor }]}>
            (optional)
          </AppText>
        </AppText>
        <View style={styles.targetList}>
          {targetOptions.map((target, index) => (
            <TouchableOpacity key={index} activeOpacity={0.7}>
              {mode === 'dark' ? (
                <GradientCard
                  colors={['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)']}
                  style={styles.targetRowWrapper}
                  contentStyle={styles.targetRowContent}
                >
                  <View style={styles.targetLeft}>
                    <View
                      style={[
                        styles.targetIconContainer,
                        { backgroundColor: target.iconBg },
                      ]}
                    >
                      {target.icon}
                    </View>
                    <View style={styles.targetTextContainer}>
                      <AppText
                        style={[styles.targetTitle, { color: textColor }]}
                      >
                        {target.title}
                      </AppText>
                      <AppText
                        style={[styles.targetSubtitle, { color: subtextColor }]}
                      >
                        {target.subtitle}
                      </AppText>
                    </View>
                  </View>
                  <View style={styles.targetRight}>
                    <AppText
                      style={[styles.targetValue, { color: target.colorset }]}
                    >
                      {target.value}
                    </AppText>
                    <AppIcons
                      name="chevron-right"
                      type="Feather"
                      size={25}
                      color={chevronColor}
                    />
                  </View>
                </GradientCard>
              ) : (
                <View
                  style={[
                    styles.targetRow,
                    {
                      backgroundColor: cardBg,
                      borderWidth: 1,
                      borderColor: cardBorderColor,
                    },
                  ]}
                >
                  <View style={styles.targetLeft}>
                    <View
                      style={[
                        styles.targetIconContainer,
                        { backgroundColor: target.iconBg },
                      ]}
                    >
                      {target.icon}
                    </View>
                    <View style={styles.targetTextContainer}>
                      <AppText
                        style={[styles.targetTitle, { color: textColor }]}
                      >
                        {target.title}
                      </AppText>
                      <AppText
                        style={[styles.targetSubtitle, { color: subtextColor }]}
                      >
                        {target.subtitle}
                      </AppText>
                    </View>
                  </View>
                  <View style={styles.targetRight}>
                    <AppText
                      style={[styles.targetValue, { color: target.colorset }]}
                    >
                      {target.value}
                    </AppText>
                    <AppIcons
                      name="chevron-right"
                      type="Feather"
                      size={18}
                      color={chevronColor}
                    />
                  </View>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        <View
          style={[
            styles.deviceStatusContainer,
            {
              backgroundColor: deviceStatusBg,
              borderWidth: 1,
              borderColor: deviceStatusBorderColor,
            },
          ]}
        >
          <View style={styles.deviceStatusRow}>
            {deviceStatusItems.slice(0, 2).map((item, index) => (
              <View key={index} style={styles.deviceStatusItem}>
                <View
                  style={[
                    styles.deviceStatusIcon,
                    { backgroundColor: item.iconBg },
                  ]}
                >
                  <AppIcons
                    name={item.icon}
                    type={item.iconType}
                    size={20}
                    color={item.iconcolor}
                  />
                </View>
                <View style={styles.deviceStatusTextContainer}>
                  <AppText
                    style={[
                      styles.deviceStatusLabel,
                      { color: deviceLabelColor },
                    ]}
                  >
                    {item.label}
                  </AppText>
                  <AppText
                    style={[
                      styles.deviceStatusValue,
                      { color: item.statusColor },
                    ]}
                  >
                    {item.status}
                  </AppText>
                </View>
              </View>
            ))}
          </View>
          <View style={[styles.deviceStatusRow, { marginBottom: 0 }]}>
            {deviceStatusItems.slice(2, 4).map((item, index) => (
              <View key={index} style={styles.deviceStatusItem}>
                <View
                  style={[
                    styles.deviceStatusIcon,
                    { backgroundColor: item.iconBg },
                  ]}
                >
                  {item.svgIcon ? item.svgIcon : (
                    <AppIcons
                      name={item.icon}
                      type={item.iconType}
                      size={20}
                      color={item.iconcolor}
                    />
                  )}
                </View>
                <View style={styles.deviceStatusTextContainer}>
                  <AppText
                    style={[
                      styles.deviceStatusLabel,
                      { color: deviceLabelColor },
                    ]}
                  >
                    {item.label}
                  </AppText>
                  <AppText
                    style={[
                      styles.deviceStatusValue,
                      { color: item.statusColor },
                    ]}
                  >
                    {item.status}
                  </AppText>
                </View>
              </View>
            ))}
          </View>
        </View>

        {selectedExercise ? (
          <View style={styles.startWorkoutButton}>

            <TouchableOpacity
              style={styles.startWorkoutActiveButton}
              activeOpacity={0.8}
              onPress={() => {
                navigation.push('ExerciseProgressScreen', {
                  exerciseName: selectedExercise,
                  exerciseType: selectedExerciseType,
                  exerciseTime: `Today, ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true })}`,
                });
              }}
            >
              <GradientCard
                colors={['#10B981', '#059669']}
                style={styles.startWorkoutGradientWrapper}
                contentStyle={styles.startWorkoutGradientContent}
              >
                <StartButtonSvgs />
                <AppText style={styles.startWorkoutText}>Start Workout</AppText>
              </GradientCard>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={[
              styles.startWorkoutButton,
              styles.startWorkoutDefaultButton,
            ]}
            activeOpacity={0.8}
          >
            <View style={styles.startWorkoutDefault}>
              <StartButtonSvgs />
              <AppText style={styles.startWorkoutText}>Start Workout</AppText>
            </View>
          </TouchableOpacity>
        )}

        <Modal
          visible={showDropdown}
          transparent
          animationType="fade"
          statusBarTranslucent={Platform.OS === 'android'}
          onRequestClose={() => setShowDropdown(false)}
        >
          <View
            style={[
              styles.modalOverlay,
              { paddingTop: insets.top, paddingBottom: insets.bottom },
            ]}
          >
            <View
              style={[
                styles.exerciseModalContainer,
                {
                  backgroundColor:
                    mode === 'light'
                      ? 'rgba(255, 255, 255, 0.95)'
                      : 'rgba(31, 41, 55, 0.95)',
                  borderColor:
                    mode === 'light'
                      ? 'rgba(0, 0, 0, 0.1)'
                      : 'rgba(55, 65, 81, 0.50)',
                  maxHeight: '75%',
                },
              ]}
            >
              <View style={styles.exerciseModalHeader}>
                <TouchableOpacity
                  style={styles.exerciseModalBackButton}
                  onPress={() => setShowDropdown(false)}
                >
                  <AppIcons
                    name="chevron-left"
                    type="Feather"
                    size={24}
                    color={textColor}
                  />
                </TouchableOpacity>
                <AppText
                  style={[styles.exerciseModalTitle, { color: textColor }]}
                >
                  Select Exercise
                </AppText>
                <View style={styles.exerciseModalHeaderSpacer} />
              </View>

              <ScrollView
                showsVerticalScrollIndicator={false}
                bounces={false}
                contentContainerStyle={styles.exerciseOptionsGrid}
              >
                {activityTypesLoading ? (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#10B981" />
                  </View>
                ) : (
                  (exerciseOptionsFromAPI.length > 0 ? exerciseOptionsFromAPI : exerciseOptions).map((option, index) => {
                    const isSelected = selectedExercise === option.name;
                    return (
                      <TouchableOpacity
                        key={index}
                        activeOpacity={0.8}
                        onPress={() => {
                          setSelectedExercise(option.name);
                          setSelectedExerciseType(option.exerciseTypeValue || option.iconKey);
                          setShowDropdown(false);
                        }}
                        style={styles.exerciseOptionWrapper}
                      >
                        <GradientCard
                          colors={option.gradientColors}
                          style={[
                            styles.exerciseOptionGradientWrapper,
                            isSelected && styles.exerciseOptionCardSelected,
                          ]}
                          contentStyle={styles.exerciseOptionCardContent}
                        >
                          <View style={styles.exerciseOptionIconContainer}>
                            {option.icon}
                          </View>
                          <AppText style={styles.exerciseOptionText}>
                            {option.name}
                          </AppText>
                          {isSelected && (
                            <View style={styles.exerciseOptionCheck}>
                              <AppIcons
                                name="check"
                                type="Feather"
                                size={14}
                                color={Colors.white}
                              />
                            </View>
                          )}
                        </GradientCard>
                      </TouchableOpacity>
                    );
                  })
                )}
              </ScrollView>
            </View>
          </View>
        </Modal>
      </ScrollView>
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  // Gradient card wrapper styles for iOS compatibility
  gradientCardWrapper: {
    borderRadius: moderateScale(16),
    overflow: 'hidden',
  },
  // Dropdown button gradient wrapper
  dropdownButtonWrapper: {
    borderRadius: moderateScale(16),
    borderWidth: 0.33,
    borderColor: 'rgba(55, 65, 81, 0.30)',
  },
  dropdownButtonContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: moderateScale(16),
    paddingHorizontal: moderateScale(20),
  },
  // Exercise card gradient wrapper
  exerciseCardGradientWrapper: {
    borderRadius: moderateScale(16),
    borderWidth: 0,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  exerciseCardContent: {
    width: moderateScale(101),
    height: moderateScale(92),
    paddingTop: moderateScale(16),
    paddingRight: moderateScale(13),
    paddingBottom: moderateScale(16),
    paddingLeft: moderateScale(14),
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: moderateScale(8),
    flexShrink: 0,
  },
  // Target row gradient wrapper
  targetRowWrapper: {
    borderRadius: moderateScale(16),
    borderWidth: 0.33,
    borderColor: 'rgba(55, 65, 81, 0.30)',
  },
  targetRowContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: moderateScale(14),
    paddingHorizontal: moderateScale(16),
    height: 80,
  },
  // Start workout gradient wrapper
  startWorkoutGradientWrapper: {
    borderRadius: moderateScale(16),
     shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.55,
    shadowRadius: 15,
    elevation: 10,
  },
  startWorkoutGradientContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: moderateScale(16),
  },
  // Exercise option gradient wrapper (modal)
  exerciseOptionGradientWrapper: {
    borderRadius: moderateScale(16),
    overflow: 'hidden',
  },
  exerciseOptionCardContent: {
    paddingVertical: moderateScale(16),
    paddingHorizontal: moderateScale(12),
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: moderateScale(100),
  },
  title: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.DrukWideBold,
    textAlign: 'center',
  marginTop: Platform.OS === 'ios' ? moderateScale(10) : moderateScale(0),
    letterSpacing: 1,
  },
  scrollContent: {
    paddingHorizontal: moderateScale(20),
    paddingTop: moderateScale(20),
  },
  sectionTitle: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.InterBold,
    marginBottom: moderateScale(12),
    fontWeight: '700',
  },
  optionalText: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitRegular,
    fontWeight: '400',
  },
  dropdownButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: moderateScale(16),
    paddingHorizontal: moderateScale(20),
    borderRadius: moderateScale(16),
  },
  dropdownButtonBorder: {
    borderWidth: 0.33,
    borderColor: 'rgba(55, 65, 81, 0.30)',
  },
  dropdownText: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitRegular,
  },
  recentExercisesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: moderateScale(12),
  },
  exerciseCardWrapper: {
  },
  exerciseCardInactive: {
    opacity: 0.6,
  },
  exerciseCard: {
    borderRadius: moderateScale(16),
    paddingHorizontal: moderateScale(12),
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: moderateScale(92),
  },
  exerciseCardSelected: {
    borderWidth: 3,
    borderColor: '#7AD0C9',
  },
  exerciseCardUnselected: {
    borderWidth: 3,
    borderColor: 'transparent',
    opacity: 0.6,
  },
  exerciseIconContainer: {
  },
  exerciseCardText: {
    color: '#FFFFFF',
    fontFamily: Fonts.InterSemiBold,
    fontSize: moderateScale(11),
    fontWeight: '600',
    lineHeight: moderateScale(16),
    textAlign: 'center',
  },
  targetList: {
    gap: moderateScale(12),
  },
  targetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: moderateScale(14),
    paddingHorizontal: moderateScale(16),
    borderRadius: moderateScale(16),
    height: 80,
  },
  targetRowBorder: {
    borderWidth: 0.33,
    borderColor: 'rgba(55, 65, 81, 0.30)',
  },
  targetLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  targetIconContainer: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: moderateScale(12),
  },
  targetTextContainer: {
    justifyContent: 'center',
  },
  subtitle: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
    textAlign: 'center',
    color: Colors.black6,
    marginTop: moderateScale(4),
  },
  targetTitle: {
    fontSize: moderateScale(16),
    marginBottom: moderateScale(2),
    fontFamily: Fonts.InterMidum,
  },
  targetSubtitle: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.InterMidum,
    // fontWeight: '400',
  },
  targetRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  targetValue: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.InterBold,
    marginRight: moderateScale(4),
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: moderateScale(20),
  },
  exerciseModalContainer: {
    width: '100%',
    borderRadius: moderateScale(20),
    paddingVertical: moderateScale(20),
    paddingHorizontal: moderateScale(16),
    borderWidth: 1,
  },
  exerciseModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: moderateScale(20),
  },
  exerciseModalBackButton: {
    width: moderateScale(32),
    height: moderateScale(32),
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  exerciseModalTitle: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.InterBold,
    textAlign: 'center',
  },
  exerciseModalHeaderSpacer: {
    width: moderateScale(32),
  },
  exerciseOptionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: moderateScale(12),
    paddingBottom: moderateScale(4),
  },
  exerciseOptionWrapper: {
    width: '47%',
  },
  exerciseOptionCard: {
    borderRadius: moderateScale(16),
    paddingVertical: moderateScale(16),
    paddingHorizontal: moderateScale(12),
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: moderateScale(100),
    position: 'relative',
  },
  exerciseOptionCardSelected: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  exerciseOptionIconContainer: {
    marginBottom: moderateScale(8),
  },
  exerciseOptionText: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.InterBold,
    color: Colors.white,
    textAlign: 'center',
  },
  exerciseOptionCheck: {
    position: 'absolute',
    top: moderateScale(8),
    right: moderateScale(8),
    width: moderateScale(22),
    height: moderateScale(22),
    borderRadius: moderateScale(11),
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    width: '100%',
    paddingVertical: moderateScale(40),
    justifyContent: 'center',
    alignItems: 'center',
  },
  deviceStatusContainer: {
    marginTop: moderateScale(24),
    borderRadius: moderateScale(16),
    padding: moderateScale(16),
  },
  deviceStatusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: moderateScale(12),
  },
  deviceStatusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginBottom: 10,
  },
  deviceStatusIcon: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(300),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: moderateScale(10),
  },
  deviceStatusTextContainer: {
    justifyContent: 'center',
  },
  deviceStatusLabel: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.InterMidum,
  },
  deviceStatusValue: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitSemiBold,
  },
  startWorkoutButton: {
    marginTop: moderateScale(24),
    marginBottom: moderateScale(20),
  },
  startWorkoutDefaultButton: {
    shadowColor: '#585858',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  startWorkoutActiveButton: {
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.55,
    shadowRadius: 15,
    elevation: 10,
  },
  androidGreenGlow: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: '#10B981',
    borderRadius: 100,
  },
  androidGlowLayer1: {
    bottom: 2,
    left: moderateScale(15),
    right: moderateScale(15),
    height: moderateScale(16),
    opacity: 0.25,
  },
  androidGlowLayer2: {
    bottom: -2,
    left: moderateScale(30),
    right: moderateScale(30),
    height: moderateScale(12),
    opacity: 0.15,
  },
  androidGlowLayer3: {
    bottom: -6,
    left: moderateScale(45),
    right: moderateScale(45),
    height: moderateScale(8),
    opacity: 0.1,
  },
  startWorkoutDefault: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: moderateScale(16),
    borderRadius: moderateScale(16),
    backgroundColor: '#585858',
  },
  startWorkoutGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: moderateScale(16),
    borderRadius: moderateScale(16),
  },
  startWorkoutText: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitSemiBold,
    color: Colors.white,
    marginLeft: moderateScale(10),
  },
});
