import { useTheme } from '@context/ThemeContext';
import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  Platform,
  Alert,
  KeyboardAvoidingView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Fonts } from '@styles';
import { AppIcons, AppText, AppView } from '@components/shared';
import { useNavigation } from '@react-navigation/native';
import { moderateScale } from 'react-native-size-matters';
import MentalHealthHeaderBar from '@components/custom/MentalHealthHeaderBar';
import { Calendar } from 'react-native-calendars';
import dayjs from 'dayjs';
import { ArrowLeft, ArrowRight } from '@svgs/index';
import LinearGradient from 'react-native-linear-gradient';
import FitnessToolsHeader from '@components/custom/FitnessToolsHeader';
import {
  useCalendarWorkouts,
  useWorkoutsByDay,
  useGenerateFitnessPlan,
  useFitnessPlanDetail,
  useUpdateFitnessPlan,
  useDeleteFitnessPlan,
  useGenerateWeeklyWorkouts,
  useCurrentFitnessPlan,
} from '@customHooks';
import type { FitnessPlanDetail } from '@customHooks';

// =============================================
// Constants from FitnessPlannerFormOne
// =============================================
const RESTRICTIONS_DATA = [
  'No running',
  'No overhead pressing',
  'No heavy squats',
  'Doctor-recommended limitations',
  'Pregnancy / Postpartum modifications',
  'Limited equipment',
  'Time-limited sessions (30 min or less)',
];

const INJURIES_DATA = [
  'Knee pain',
  'Lower back pain',
  'Shoulder impingement',
  'Wrist pain',
  'Past ACL tear',
  'Chronic tight hips',
  'None',
];

const PREFERENCES_DATA = [
  'Strength training',
  'HIIT',
  'Yoga / Mobility',
  'Home workouts',
  'Gym workouts',
  'Bodyweight only',
  'Short workouts',
  'Longer training sessions',
  'Cardio-focused',
  'Minimal equipment',
];

const GOALS_DATA = [
  'Build muscle',
  'Lose fat',
  'Improve conditioning',
  'Get stronger',
  'Increase mobility',
  'Improve posture',
  'Train for a sport',
  'Improve endurance',
  'Rehab / return to training',
  'Stress reduction',
  'Longevity & healthy aging',
];

const EXPERIENCE_DATA = [
  'Beginner',
  'Intermediate',
  'Advanced',
  'Returning after break',
];

const EQUIPMENT_DATA = [
  'Full gym',
  'Dumbbells',
  'Resistance bands',
  'Bodyweight only',
  'Kettlebells',
  'TRX',
  'Hotel gym',
  'No equipment',
];

const TIME_DATA = [
  '3 days/week',
  '4-5 days/week',
  '20 min sessions',
  '45-60 min sessions',
  'Morning training',
  'Evening training',
  'Irregular schedule',
];

const RECOVERY_DATA = [
  'Poor sleep',
  'High stress',
  'Active job',
  'Sedentary job',
  'Travel frequently',
  'Night shifts',
  'Desk job',
  'Athlete schedule',
];

const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const PLAN_EMPHASIZES = [
  'Compound Lifts (Squats, Deadlifts, Push, Pull, Carries)',
  'Functional Movement Patterns (Hinges, Rotations, Locomotion)',
  'Cardiovascular Conditioning (HIIT + Steady-State)',
  'Mobility, Stability & Core Training',
  'Recovery-Focused Sessions (Breathwork, Stretching, Low-Impact Movement)',
];

const PLAN_AVOIDS = [
  'Excessive Junk Volume With No Progression',
  'Daily Max-Intensity Training Without Recovery',
  'Ignoring Mobility & Warm-Ups',
  'Long Periods Of Sedentary Time Without Movement',
];

const PLAN_GOAL = {
  title:
    'To Build Lean Muscle, Burn Fat, Improve Cardiovascular Health, Increase Strength, Mobility, And Long-Term Physical Performance.',
  description:
    'This Plan Supports Active Individuals Who Want To Feel Stronger, Move Better, Improve Body Composition, Sustain Energy, And Build A Resilient, Functional Body For Healthy Aging.',
};

const WEEKLY_TARGETS = {
  target: '4-6 Training Days Per Week',
  items: [
    {
      label: 'Strength Training:',
      value: '3-4 Days (Full-Body Or Upper/ Lower Split)',
    },
    {
      label: 'Conditioning / Cardio:',
      value: '2-3 Days (HIIT, Zone 2, Functional Cardio)',
    },
    { label: 'Mobility & Recovery:', value: '2-3 Light Sessions' },
    {
      label: 'Daily Steps:',
      value: '7,000-10,000 (Lifestyle Activity Encouraged)',
    },
  ],
  note: 'This Balanced Structure Supports Muscle Growth, Fat Loss, And Cardiovascular Fitness Without Overtraining.',
};

const TRAINING_INTENSITY = {
  items: [
    { label: 'Strength:', value: 'Moderate-High Intensity (RPE 7-9)' },
    { label: 'Cardio:', value: 'Mixed Intensity (Zone 2 + HIIT Intervals)' },
    { label: 'Sets Per Muscle Group Per Week:', value: '10-18' },
  ],
};

type DropdownType =
  | 'restrictions'
  | 'injuries'
  | 'preferences'
  | 'goals'
  | 'experience'
  | 'equipment'
  | 'time'
  | 'recovery'
  | null;

// =============================================
// Main Component
// =============================================
export default function TrainingPlanScreen() {
  const { theme, mode } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const isLightMode = mode === 'light';

  // =============================================
  // Training Calendar tab states (existing)
  // =============================================
  const [selectedDate, setSelectedDate] = useState(
    dayjs().format('YYYY-MM-DD'),
  );
  const [currentMonth, setCurrentMonth] = useState(
    dayjs().format('YYYY-MM-DD'),
  );
  const [isCalendarVisible, setIsCalendarVisible] = useState(true);
  const [selectedTab, setSelectedTab] = useState(0);
  const [isWorkoutExpanded, setIsWorkoutExpanded] = useState(true);
  const [expandedWorkoutId, setExpandedWorkoutId] = useState<number | null>(null);
  const [allWorkoutsExpanded, setAllWorkoutsExpanded] = useState(false);

  // =============================================
  // Training Plan tab states (from FitnessPlannerFormOne)
  // =============================================
  const [showPlan, setShowPlan] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  // Form field states
  const [restrictions, setRestrictions] = useState<string[]>([]);
  const [injuries, setInjuries] = useState<string[]>([]);
  const [preferences, setPreferences] = useState<string[]>([]);
  const [goals, setGoals] = useState<string[]>([]);
  const [experience, setExperience] = useState<string[]>([]);
  const [equipment, setEquipment] = useState<string[]>([]);
  const [time, setTime] = useState<string[]>([]);
  const [recovery, setRecovery] = useState<string[]>([]);

  const [openDropdown, setOpenDropdown] = useState<DropdownType>(null);

  // Track MULTIPLE selected values for each dropdown (before adding)
  const [selectedValues, setSelectedValues] = useState<{
    [key: string]: string[];
  }>({
    restrictions: [],
    injuries: [],
    preferences: [],
    goals: [],
    experience: [],
    equipment: [],
    time: [],
    recovery: [],
  });

  const [expandedSections, setExpandedSections] = useState<{
    [key: string]: boolean;
  }>({
    restrictions: true,
    injuries: true,
    preferences: true,
    goals: true,
    experience: true,
    equipment: true,
    time: true,
    recovery: true,
  });

  // Plan view expanded sections
  const [planExpandedSections, setPlanExpandedSections] = useState<{
    [key: string]: boolean;
  }>({
    overview: false,
    Monday: false,
    Tuesday: false,
    Wednesday: false,
    Thursday: false,
    Friday: false,
    Saturday: false,
    Sunday: false,
  });

  // =============================================
  // Hooks - Calendar
  // =============================================
  const { fetchCalendarWorkouts, loading: calendarLoading, calendarData } = useCalendarWorkouts();
  const { fetchWorkoutsByDay, loading: dayWorkoutsLoading, workouts: dayWorkouts } = useWorkoutsByDay();

  // =============================================
  // Hooks - Fitness Plan (from FitnessPlannerFormOne)
  // =============================================
  const { generateFitnessPlan, loading: planLoading, error: planError, data: planData } = useGenerateFitnessPlan();
  const { fetchPlanDetail, loading: detailLoading, planDetail } = useFitnessPlanDetail();
  const { updateFitnessPlan, loading: updateLoading } = useUpdateFitnessPlan();
  const { deleteFitnessPlan, loading: deleteLoading } = useDeleteFitnessPlan();
  const { generateWeeklyWorkouts, loading: generateWorkoutsLoading } = useGenerateWeeklyWorkouts();
  const { fetchCurrentPlan, loading: currentPlanLoading, currentPlan, hasPlan } = useCurrentFitnessPlan();

  // =============================================
  // Effects - Calendar
  // =============================================
  // Fetch calendar workouts when month changes
  useEffect(() => {
    const month = dayjs(currentMonth).month() + 1;
    const year = dayjs(currentMonth).year();
    fetchCalendarWorkouts(month, year);
  }, [currentMonth]);

  // Fetch workouts for selected day
  useEffect(() => {
    fetchWorkoutsByDay(selectedDate);
  }, [selectedDate]);

  // =============================================
  // Effect - Check for existing fitness plan when Training Plan tab is selected
  // =============================================
  useEffect(() => {
    if (selectedTab === 1) {
      fetchCurrentPlan()
        .then((plan: any) => {
          if (plan && plan.id) {
            fetchPlanDetail(plan.id).then(() => {
              setShowPlan(true);
            });
          } else {
            setShowPlan(false);
          }
        })
        .catch(() => {
          setShowPlan(false);
        });
    }
  }, [selectedTab]);

  // =============================================
  // Calendar handlers (existing)
  // =============================================
  const handlePrevDay = () => {
    const prev = dayjs(selectedDate).subtract(1, 'day').format('YYYY-MM-DD');
    setSelectedDate(prev);
  };

  const handleNextDay = () => {
    const next = dayjs(selectedDate).add(1, 'day').format('YYYY-MM-DD');
    setSelectedDate(next);
  };

  const handlePrevMonth = () => {
    const prev = dayjs(currentMonth).subtract(1, 'month').format('YYYY-MM-DD');
    setCurrentMonth(prev);
  };

  const handleNextMonth = () => {
    const next = dayjs(currentMonth).add(1, 'month').format('YYYY-MM-DD');
    setCurrentMonth(next);
  };

  const handleRefresh = useCallback(() => {
    const month = dayjs(currentMonth).month() + 1;
    const year = dayjs(currentMonth).year();
    fetchCalendarWorkouts(month, year);
    fetchWorkoutsByDay(selectedDate);
  }, [currentMonth, selectedDate]);

  const getDateDisplayText = () => {
    const selected = dayjs(selectedDate);
    const today = dayjs();

    if (selected.isSame(today, 'day')) {
      return `Today (${selected.format('MMM D, YYYY')})`;
    }
    return `${selected.format('dddd')} (${selected.format('MMM D, YYYY')})`;
  };

  // =============================================
  // Fitness Plan form handlers (from FitnessPlannerFormOne)
  // =============================================
  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const togglePlanSection = (section: string) => {
    // For day cards, only show clicked day and hide all others
    if (DAYS_OF_WEEK.includes(section)) {
      const isCurrentlyExpanded = planExpandedSections[section];
      setPlanExpandedSections(prev => ({
        ...prev,
        // Collapse all days
        Monday: false,
        Tuesday: false,
        Wednesday: false,
        Thursday: false,
        Friday: false,
        Saturday: false,
        Sunday: false,
        // Toggle the clicked day (if it was expanded, close it; otherwise open it)
        [section]: !isCurrentlyExpanded,
      }));
      // If clicking the same day that's already selected, show all days again
      // Otherwise, hide all other days and only show the clicked day
      if (selectedDay === section) {
        setSelectedDay(null);
      } else {
        setSelectedDay(section);
      }
    } else {
      // For overview section, just toggle normally
      setPlanExpandedSections(prev => ({
        ...prev,
        [section]: !prev[section],
      }));
    }
  };

  const getAvailableOptions = (type: DropdownType): string[] => {
    // Filter out items that have been ADDED to the list
    switch (type) {
      case 'restrictions':
        return RESTRICTIONS_DATA.filter(item => !restrictions.includes(item));
      case 'injuries':
        return INJURIES_DATA.filter(item => !injuries.includes(item));
      case 'preferences':
        return PREFERENCES_DATA.filter(item => !preferences.includes(item));
      case 'goals':
        return GOALS_DATA.filter(item => !goals.includes(item));
      case 'experience':
        return EXPERIENCE_DATA.filter(item => !experience.includes(item));
      case 'equipment':
        return EQUIPMENT_DATA.filter(item => !equipment.includes(item));
      case 'time':
        return TIME_DATA.filter(item => !time.includes(item));
      case 'recovery':
        return RECOVERY_DATA.filter(item => !recovery.includes(item));
      default:
        return [];
    }
  };

  const getAddedItems = (type: DropdownType): string[] => {
    switch (type) {
      case 'restrictions':
        return restrictions;
      case 'injuries':
        return injuries;
      case 'preferences':
        return preferences;
      case 'goals':
        return goals;
      case 'experience':
        return experience;
      case 'equipment':
        return equipment;
      case 'time':
        return time;
      case 'recovery':
        return recovery;
      default:
        return [];
    }
  };

  const handleToggleDropdown = (type: DropdownType) => {
    if (openDropdown === type) {
      setOpenDropdown(null);
    } else {
      setOpenDropdown(type);
    }
  };

  const handleSelectItem = (type: DropdownType, item: string) => {
    if (!type) return;

    const currentSelected = selectedValues[type] || [];
    const isAlreadySelected = currentSelected.includes(item);

    if (isAlreadySelected) {
      // Unselect the item
      setSelectedValues(prev => ({
        ...prev,
        [type]: prev[type].filter(i => i !== item),
      }));
    } else {
      // Select the item
      setSelectedValues(prev => ({
        ...prev,
        [type]: [...prev[type], item],
      }));
    }
  };

  const handleAddItems = (type: DropdownType) => {
    if (!type) return;

    const itemsToAdd = selectedValues[type] || [];
    if (itemsToAdd.length === 0) return;

    switch (type) {
      case 'restrictions':
        setRestrictions(prev => [...prev, ...itemsToAdd]);
        break;
      case 'injuries':
        setInjuries(prev => [...prev, ...itemsToAdd]);
        break;
      case 'preferences':
        setPreferences(prev => [...prev, ...itemsToAdd]);
        break;
      case 'goals':
        setGoals(prev => [...prev, ...itemsToAdd]);
        break;
      case 'experience':
        setExperience(prev => [...prev, ...itemsToAdd]);
        break;
      case 'equipment':
        setEquipment(prev => [...prev, ...itemsToAdd]);
        break;
      case 'time':
        setTime(prev => [...prev, ...itemsToAdd]);
        break;
      case 'recovery':
        setRecovery(prev => [...prev, ...itemsToAdd]);
        break;
    }

    // Clear the selected values after adding
    setSelectedValues(prev => ({
      ...prev,
      [type]: [],
    }));

    // Close dropdown after adding
    setOpenDropdown(null);
  };

  const handleRemoveItem = (type: DropdownType, item: string) => {
    switch (type) {
      case 'restrictions':
        setRestrictions(prev => prev.filter(i => i !== item));
        break;
      case 'injuries':
        setInjuries(prev => prev.filter(i => i !== item));
        break;
      case 'preferences':
        setPreferences(prev => prev.filter(i => i !== item));
        break;
      case 'goals':
        setGoals(prev => prev.filter(i => i !== item));
        break;
      case 'experience':
        setExperience(prev => prev.filter(i => i !== item));
        break;
      case 'equipment':
        setEquipment(prev => prev.filter(i => i !== item));
        break;
      case 'time':
        setTime(prev => prev.filter(i => i !== item));
        break;
      case 'recovery':
        setRecovery(prev => prev.filter(i => i !== item));
        break;
    }
  };

  const handleCreatePlan = () => {
    const missingFields: string[] = [];
    if (restrictions.length === 0) missingFields.push('Restrictions');
    if (injuries.length === 0) missingFields.push('Injuries & Pain Areas');
    if (preferences.length === 0) missingFields.push('Training Preferences');
    if (goals.length === 0) missingFields.push('Fitness Goals');
    if (experience.length === 0) missingFields.push('Training Experience');
    if (equipment.length === 0) missingFields.push('Available Equipment');
    if (time.length === 0) missingFields.push('Time Availability');
    if (recovery.length === 0) missingFields.push('Recovery & Lifestyle');

    if (missingFields.length > 0) {
      Alert.alert(
        'Missing Fields',
        `Please select values for:\n\n${missingFields.map(f => `• ${f}`).join('\n')}`,
      );
      return;
    }

    const payload = {
      restrictions,
      injuries_and_pain_areas: injuries,
      training_preferences: preferences,
      fitness_goals: goals,
      training_experience: experience,
      available_equipment: equipment,
      time_availability: time,
      recovery_and_lifestyle: recovery,
    };

    if (isEditMode && planDetail?.id) {
      updateFitnessPlan(planDetail.id, payload)
        .then((response: any) => {
          if (response?.status) {
            const updatedPlanId = response?.data?.fitness_plan?.id || planDetail.id;
            Alert.alert('Success', 'Your fitness plan has been updated!', [
              {
                text: 'OK',
                onPress: () => {
                  fetchPlanDetail(updatedPlanId).then(() => {
                    setShowPlan(true);
                    setIsEditMode(false);
                  });
                },
              },
            ]);
          } else {
            Alert.alert('Error', response?.message || 'Failed to update fitness plan');
          }
        })
        .catch(() => {
          Alert.alert('Error', 'Something went wrong. Please try again.');
        });
    } else {
      generateFitnessPlan(payload)
        .then((response: any) => {
          if (response?.status) {
            const planId = response?.data?.fitness_plan?.id || response?.data?.id;
            Alert.alert('Success', 'Your fitness plan has been generated!', [
              {
                text: 'OK',
                onPress: () => {
                  if (planId) {
                    fetchPlanDetail(planId).then(() => {
                      setShowPlan(true);
                      setIsEditMode(false);
                    });
                  } else {
                    setShowPlan(true);
                    setIsEditMode(false);
                  }
                },
              },
            ]);
          } else {
            Alert.alert('Error', response?.message || 'Failed to generate fitness plan');
          }
        })
        .catch(() => {
          Alert.alert('Error', 'Something went wrong. Please try again.');
        });
    }
  };

  const handleEditPlan = () => {
    // Pre-populate form fields from planDetail or currentPlan
    const source = planDetail || currentPlan;
    if (source) {
      setRestrictions(source.restrictions || []);
      setInjuries(source.injuries_and_pain_areas || []);
      setPreferences(source.training_preferences || []);
      setGoals(source.fitness_goals || []);
      setExperience(source.training_experience || []);
      setEquipment(source.available_equipment || []);
      setTime(source.time_availability || []);
      setRecovery(source.recovery_and_lifestyle || []);
    }
    setShowPlan(false);
    setShowForm(true);
    setIsEditMode(true);
  };

  const handleDeletePlan = () => {
    if (!planDetail?.id) return;
    Alert.alert(
      'Delete Plan',
      'Are you sure you want to delete this fitness plan?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteFitnessPlan(planDetail.id)
              .then((response: any) => {
                if (response?.status) {
                  Alert.alert('Success', 'Fitness plan deleted successfully', [
                    {
                      text: 'OK',
                      onPress: () => {
                        setShowPlan(false);
                        setShowForm(false);
                        setIsEditMode(false);
                        setRestrictions([]);
                        setInjuries([]);
                        setPreferences([]);
                        setGoals([]);
                        setExperience([]);
                        setEquipment([]);
                        setTime([]);
                        setRecovery([]);
                      },
                    },
                  ]);
                } else {
                  Alert.alert('Error', response?.message || 'Failed to delete plan');
                }
              })
              .catch(() => {
                Alert.alert('Error', 'Something went wrong. Please try again.');
              });
          },
        },
      ],
    );
  };

  // =============================================
  // Calendar render helpers (existing)
  // =============================================
  const renderCalendarHeader = () => {
    return (
      <View style={styles.calendarHeader}>
        <TouchableOpacity>
          <AppIcons
            name="calendar"
            type="Feather"
            color={Colors.redcolor2}
            size={20}
          />
        </TouchableOpacity>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity
            onPress={handlePrevMonth}
            style={styles.monthArrowBtn}
          >
            <AppText style={styles.monthArrowText}>←</AppText>
          </TouchableOpacity>
          <AppText style={[styles.monthText, { color: theme.text }]}>
            {dayjs(currentMonth).format('MMMM YYYY')}
          </AppText>
          <TouchableOpacity
            onPress={handleNextMonth}
            style={styles.monthArrowBtn}
          >
            <AppText style={styles.monthArrowText}>→</AppText>
          </TouchableOpacity>
        </View>
        <View></View>
      </View>
    );
  };
  const renderCalendarHeadertwo = () => {
    return (
      <View style={styles.calendarHeader}>
        <TouchableOpacity></TouchableOpacity>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity
            onPress={handlePrevMonth}
            style={styles.monthArrowBtn}
          >
            <AppText style={styles.monthArrowText}>←</AppText>
          </TouchableOpacity>
          <AppText style={[styles.monthText, { color: theme.text }]}>
            {dayjs(currentMonth).format('MMMM YYYY')}
          </AppText>
          <TouchableOpacity
            onPress={handleNextMonth}
            style={[styles.monthArrowBtn]}
          >
            <AppText style={styles.monthArrowText}>→</AppText>
          </TouchableOpacity>
        </View>
        <View></View>
      </View>
    );
  };

  // =============================================
  // Fitness Plan render helpers (from FitnessPlannerFormOne)
  // =============================================
  const renderSection = (
    type: DropdownType,
    title: string,
    placeholder: string,
  ) => {
    const addedItems = getAddedItems(type);
    const isExpanded = expandedSections[type || ''];
    const isDropdownOpen = openDropdown === type;
    const currentSelected = selectedValues[type || ''] || [];
    const availableOptions = getAvailableOptions(type);

    // Display text for dropdown input
    const displayText =
      currentSelected.length > 0 ? currentSelected.join(', ') : placeholder;

    return (
      <View style={styles.sectionContainer}>
        <View style={styles.sectionHeader}>
          <View style={styles.SetWidthFlex}>
            <AppText style={[styles.sectionTitle, { color: theme.text }]}>
              {title}
            </AppText>
            <AppText style={styles.requiredText}>*Required</AppText>
          </View>
        </View>

        <View style={styles.inputRow}>
          <TouchableOpacity
            style={[
              styles.dropdownInput,
              { backgroundColor: theme.appBackground3 },
            ]}
            onPress={() => handleToggleDropdown(type)}
          >
            <AppText
              style={[
                styles.placeholderText,
                {
                  color:
                    currentSelected.length > 0
                      ? theme.text
                      : isLightMode ? 'rgba(0, 0, 0, 0.40)' : 'rgba(255, 255, 255, 0.40)',
                },
              ]}
              numberOfLines={1}
            >
              {displayText}
            </AppText>
            <AppIcons
              size={18}
              name={isDropdownOpen ? 'chevron-up' : 'chevron-down'}
              type="Entypo"
              color={theme.text}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.addBtn,
              {
                backgroundColor:
                  currentSelected.length > 0
                    ? Colors.redcolor2
                    : Colors.redcolor2,
              },
            ]}
            onPress={() => handleAddItems(type)}
            disabled={currentSelected.length === 0}
          >
            <AppText style={styles.addBtnText}>Add</AppText>
          </TouchableOpacity>
        </View>

        {/* Inline Dropdown */}
        {isDropdownOpen && (
          <View
            style={[
              styles.dropdownList,
              { backgroundColor: theme.appBackground3 },
            ]}
          >
            <ScrollView
              style={styles.dropdownScroll}
              nestedScrollEnabled
              showsVerticalScrollIndicator={false}
            >
              {availableOptions.length > 0 ? (
                availableOptions.map((item, index) => {
                  const isSelected = currentSelected.includes(item);
                  return (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.dropdownItem,
                        {
                          backgroundColor: isSelected
                            ? (isLightMode ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.15)')
                            : theme.appBackground2,
                          borderBottomColor: isLightMode ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.1)',
                        },
                      ]}
                      onPress={() => handleSelectItem(type, item)}
                    >
                      <AppText
                        style={[styles.dropdownItemText, { color: theme.text }]}
                      >
                        {item}
                      </AppText>
                      {isSelected && (
                        <AppIcons
                          size={16}
                          name="check"
                          type="Entypo"
                          color={Colors.red1}
                        />
                      )}
                    </TouchableOpacity>
                  );
                })
              ) : (
                <AppText style={[styles.noOptionsText, { color: theme.text1 }]}>
                  No more options available
                </AppText>
              )}
            </ScrollView>
          </View>
        )}

        {/* Added Items Box */}
        <TouchableOpacity
          style={[
            styles.expandableCard,
            { backgroundColor: theme.appBackground3 },
          ]}
          onPress={() => toggleSection(type || '')}
          activeOpacity={0.8}
        >
          {addedItems.length > 0 && isExpanded ? (
            <View style={styles.selectedItemsContainer}>
              {addedItems.map((item, index) => (
                <TouchableOpacity key={index} style={styles.selectedItemChip}>
                  <AppText style={[styles.selectedItemText, { color: theme.text }]}>{item}</AppText>
                </TouchableOpacity>
              ))}
            </View>
          ) : addedItems.length > 0 && !isExpanded ? (
            <AppText
              style={[styles.itemText, { color: theme.text }]}
              numberOfLines={3}
            >
              {addedItems.join(',   ')}
            </AppText>
          ) : (
            <View style={styles.expandableContent} />
          )}
          {isExpanded ? (
            <AppIcons size={18} name="chevron-down" type="Entypo" color={theme.text} />
          ) : (
            <AppIcons size={18} name="chevron-up" type="Entypo" color={theme.text} />
          )}
        </TouchableOpacity>
      </View>
    );
  };

  const renderPlanView = () => {
    if (detailLoading) {
      return (
        <View style={styles.detailLoadingContainer}>
          <ActivityIndicator size="large" color="#10B981" />
          <AppText style={[styles.goalText, { color: theme.text, marginTop: moderateScale(12) }]}>
            Loading your fitness plan...
          </AppText>
        </View>
      );
    }

    return (
      <ScrollView
        style={styles.flexOne}
        contentContainerStyle={[styles.planScrollContent, { paddingTop: 0 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        {selectedDay === null && (
          <View style={styles.planHeader}>
            <AppText style={[styles.planHeaderTitle, { color: theme.text }]}>
              Current Fitness Plan
            </AppText>
            <TouchableOpacity onPress={handleEditPlan}>
              <AppText style={styles.editText}>Edit</AppText>
            </TouchableOpacity>
          </View>
        )}

        {/* Fitness Plan Overview */}
        {selectedDay === null && (
        <View
          style={[
            styles.planCard,
            { backgroundColor: isLightMode ? 'rgba(0, 0, 0, 0.05)' : 'rgba(255, 255, 255, 0.11)' },
          ]}
        >
          <TouchableOpacity
            style={styles.planCardHeader}
            onPress={() => togglePlanSection('overview')}
            activeOpacity={0.8}
          >
            <AppText style={[styles.planCardTitle, { color: theme.text }]}>
              Fitness Plan Overview
            </AppText>
            <AppIcons
              size={20}
              name={
                planExpandedSections.overview ? 'chevron-up' : 'chevron-down'
              }
              type="Entypo"
              color={theme.text}
            />
          </TouchableOpacity>

          {/* Always visible - This Plan Emphasizes */}
          <View style={[styles.planCardContent,{paddingLeft:0}]}>
            <AppText style={[styles.planSubtitle, { paddingLeft: 0, color: theme.text }]}>
              This Plan Emphasizes:
            </AppText>
            {(planDetail?.fitness_plan_overview?.emphasizes || PLAN_EMPHASIZES).map((item, index) => (
              <View key={index} style={styles.planItemRow}>
                <View style={styles.CheckView}>
                  <AppIcons
                    name="check"
                    type="FontAwesome"
                    color={Colors.white}
                    size={12}
                  />
                </View>
                <AppText style={[styles.planItemText, { color: theme.text }]}>
                  {item}
                </AppText>
              </View>
            ))}

            {/* Expanded content - only show when overview is expanded */}
            {planExpandedSections.overview && (
              <>
                {/* Avoids */}
                <AppText
                  style={[
                    styles.planSubtitle,
                    {
                      marginTop: moderateScale(12),
                      paddingLeft: 0,
                      marginBottom: 0,
                      color: theme.text,
                    },
                  ]}
                >
                  Avoids:
                </AppText>
                {(planDetail?.fitness_plan_overview?.avoids || PLAN_AVOIDS).map((item, index) => (
                  <View
                    key={index}
                    style={[styles.planItemRow, { marginBottom: 0 }]}
                  >
                    <View style={styles.CrossView}>
                      <AppIcons
                        name="close"
                        type="FontAwesome"
                        color={Colors.red1}
                        size={20}
                      />
                    </View>
                    <AppText
                      style={[styles.planItemText, { color: theme.text, top: 2 }]}
                    >
                      {item}
                    </AppText>
                  </View>
                ))}

                {/* Goal */}
                <AppText
                  style={[
                    styles.planSectionTitle,
                    { marginTop: moderateScale(16), marginBottom: 0, color: theme.text },
                  ]}
                >
                  Goal
                </AppText>
                <AppText style={[styles.goalText, { color: theme.text }]}>
                  {planDetail?.goal || `${PLAN_GOAL.title}\n\n${PLAN_GOAL.description}`}
                </AppText>

                {/* Weekly Training Targets */}
                <AppText
                  style={[
                    styles.planSectionTitle,
                    { marginTop: moderateScale(16), marginBottom: 3, color: theme.text },
                  ]}
                >
                  Weekly Training Targets
                </AppText>
                <AppText style={[styles.planSubtitle, { color: theme.text }]}>
                  Target {planDetail?.weekly_training_targets?.target_days_per_week || WEEKLY_TARGETS.target}
                </AppText>
                {(planDetail?.weekly_training_targets?.breakdown || []).length > 0
                  ? planDetail!.weekly_training_targets.breakdown.map((item, index) => (
                    <View key={index} style={styles.bulletRow}>
                      <AppText style={[styles.bulletPoint, { color: theme.text }]}>•</AppText>
                      <AppText style={[styles.bulletText, { color: theme.text }]}>
                        <AppText style={[styles.bulletLabel, { color: theme.text }]}>{item.category}:</AppText>{' '}
                        {item.frequency}
                      </AppText>
                    </View>
                  ))
                  : WEEKLY_TARGETS.items.map((item, index) => (
                    <View key={index} style={styles.bulletRow}>
                      <AppText style={[styles.bulletPoint, { color: theme.text }]}>•</AppText>
                      <AppText style={[styles.bulletText, { color: theme.text }]}>
                        <AppText style={[styles.bulletLabel, { color: theme.text }]}>{item.label}</AppText>{' '}
                        {item.value}
                      </AppText>
                    </View>
                  ))
                }
                {planDetail?.weekly_training_targets?.daily_steps && (
                  <View style={styles.bulletRow}>
                    <AppText style={[styles.bulletPoint, { color: theme.text }]}>•</AppText>
                    <AppText style={[styles.bulletText, { color: theme.text }]}>
                      <AppText style={[styles.bulletLabel, { color: theme.text }]}>Daily Steps:</AppText>{' '}
                      {planDetail.weekly_training_targets.daily_steps}
                    </AppText>
                  </View>
                )}
                <AppText style={[styles.goalText, { color: theme.text }]}>
                  {planDetail?.weekly_training_targets?.summary || WEEKLY_TARGETS.note}
                </AppText>

                {/* Training Intensity & Volume */}
                <AppText
                  style={[
                    styles.planSectionTitle,
                    { marginTop: moderateScale(16), marginBottom: 5, color: theme.text },
                  ]}
                >
                Training Intensity & Volume
                </AppText>
                <AppText
                  style={[
                    styles.planSubtitle,
                    { color: theme.text, marginBottom: 0 },
                  ]}
                >
                  Recommended Training Load:
                </AppText>
                {(planDetail?.training_intensity_volume?.recommended_training_load || []).length > 0
                  ? planDetail!.training_intensity_volume.recommended_training_load.map((item, index) => (
                    <View
                      key={index}
                      style={[styles.bulletRow, { marginBottom: 0 }]}
                    >
                      <AppText style={[styles.bulletPoint, { color: theme.text }]}>•</AppText>
                      <AppText style={[styles.bulletText, { color: theme.text }]}>
                        <AppText style={[styles.bulletLabel, { color: theme.text }]}>{item.type}:</AppText>{' '}
                        {item.detail}
                      </AppText>
                    </View>
                  ))
                  : TRAINING_INTENSITY.items.map((item, index) => (
                    <View
                      key={index}
                      style={[styles.bulletRow, { marginBottom: 0 }]}
                    >
                      <AppText style={[styles.bulletPoint, { color: theme.text }]}>•</AppText>
                      <AppText style={[styles.bulletText, { color: theme.text }]}>
                        <AppText style={[styles.bulletLabel, { color: theme.text }]}>{item.label}</AppText>{' '}
                        {item.value}
                      </AppText>
                    </View>
                  ))
                }
                {planDetail?.training_intensity_volume?.sets_per_muscle_group_per_week && (
                  <View style={[styles.bulletRow, { marginBottom: 0 }]}>
                    <AppText style={[styles.bulletPoint, { color: theme.text }]}>•</AppText>
                    <AppText style={[styles.bulletText, { color: theme.text }]}>
                      <AppText style={[styles.bulletLabel, { color: theme.text }]}>Sets Per Muscle Group Per Week:</AppText>{' '}
                      {planDetail.training_intensity_volume.sets_per_muscle_group_per_week}
                    </AppText>
                  </View>
                )}

                {/* Weekly Calorie Burn & Activity Output */}
                <AppText
                  style={[
                    styles.planSectionTitle,
                    { marginTop: moderateScale(16), marginBottom: 5, color: theme.text },
                  ]}
                >
                  Weekly Calorie Burn & Activity Output 
                </AppText>
                <AppText style={[styles.planSubtitle, { color: theme.text, marginBottom: 0 }]}>
                  <AppText style={[styles.bulletLabel, { color: theme.text }]}>Estimated Weekly Activity Burn:</AppText>{' '}
                  {planDetail?.weekly_calorie_burn?.estimated_weekly_burn || '2,000-3,000 Active Calories'}
                </AppText>
                <AppText style={[styles.goalText, { color: theme.text }]}>
                  {planDetail?.weekly_calorie_burn?.notes || 'Supports Fat Loss When Paired With Proper Nutrition Intake.\nAI Will Adjust Volume Based On Sleep, Stress, Recovery, And Energy Levels.'}
                </AppText>
              </>
            )}
          </View>
        </View>
        )}

        {/* Day Cards */}
        {(planDetail?.example_weekly_flow || DAYS_OF_WEEK.map(d => ({ day: d, focus: '', example_session: '' })))
          .filter(item => selectedDay === null || selectedDay === item.day)
          .map((item) => (
          <TouchableOpacity
            key={item.day}
            style={[
              styles.dayCard,
              { backgroundColor: isLightMode ? 'rgba(0, 0, 0, 0.05)' : 'rgba(255, 254, 254, 0.08)' },
            ]}
            onPress={() => togglePlanSection(item.day)}
            activeOpacity={0.8}
          >
            <View style={styles.dayCardHeader}>
              <View>
                <AppText style={[styles.dayCardTitle, { color: theme.text }]}>
                  {item.day}
                </AppText>
              </View>
              <View>
                <AppIcons
                  size={20}
                  name={
                    planExpandedSections[item.day] ? 'chevron-up' : 'chevron-down'
                  }
                  type="Entypo"
                  color={theme.text}
                />
              </View>
            </View>
            {planExpandedSections[item.day] && (
              <View style={styles.dayCardContent}>
                <View style={styles.planWorkoutRow}>
                  <View style={styles.planWorkoutTextContainer}>
                    <AppText
                      style={[styles.planWorkoutTitle, { color: theme.text }]}
                    >
                      {item.focus || 'Rest'}
                    </AppText>
                    <AppText
                      style={[styles.planWorkoutDescription, { color: isLightMode ? '#666666' : '#A0A0A5' }]}
                    >
                      {item.example_session || 'No session scheduled'}
                    </AppText>
                  </View>
                  <View style={styles.planWorkoutActions}>
                    <TouchableOpacity style={styles.planActionButton}>
                      <AppIcons
                        name="heart"
                        type="AntDesign"
                        color={Colors.red1}
                        size={18}
                      />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.planActionButton}>
                      <AppIcons
                        name="sharealt"
                        type="AntDesign"
                        color={isLightMode ? '#666666' : '#A0A0A5'}
                        size={18}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}
          </TouchableOpacity>
        ))}

        {/* Generate New Workouts Button */}
        {selectedDay === null && (
          <>
            <TouchableOpacity
              style={[styles.generateButton, generateWorkoutsLoading && { opacity: 0.7 }]}
              onPress={() => {
                if (!planDetail?.id) return;
                generateWeeklyWorkouts(planDetail.id)
                  .then((response: any) => {
                    if (response?.status) {
                      Alert.alert('Success', 'New weekly workouts have been generated!', [
                        {
                          text: 'OK',
                          onPress: () => {
                            // Switch to Training Calendar tab
                            setSelectedTab(0);
                            setIsCalendarVisible(true);
                            handleRefresh();
                          },
                        },
                      ]);
                    } else {
                      Alert.alert('Error', response?.message || 'Failed to generate workouts');
                    }
                  })
                  .catch(() => {
                    Alert.alert('Error', 'Something went wrong. Please try again.');
                  });
              }}
              activeOpacity={0.7}
              disabled={generateWorkoutsLoading}
            >
              {generateWorkoutsLoading ? (
                <ActivityIndicator size="small" color={Colors.white} />
              ) : (
                <AppText style={styles.generateButtonText}>
                  Generate New Workouts
                </AppText>
              )}
            </TouchableOpacity>
            <AppText style={[styles.SecondLastParegraph, { color: isLightMode ? '#666666' : '#757474' }]}>
              Fitness Plan exercises will be available for 7 days, then new weekly
              workouts will be generated. If you like the workout, add it to
              favorites.
            </AppText>
          </>
        )}
      </ScrollView>
    );
  };

  const renderFormView = () => {
    return (
      <KeyboardAvoidingView
        style={styles.flexOne}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}
      >
         {isEditMode && (
            <AppText style={styles.editFitnessPlanTitle}>
              Edit Fitness Plan
            </AppText>
          )}
        <ScrollView
          style={styles.flexOne}
          contentContainerStyle={[
            styles.planScrollContent,
            isEditMode ? { paddingTop: 0 } : {paddingTop: 0},
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >

          {renderSection(
            'restrictions',
            'Training Restrictions',
            'Add Restriction',
          )}
          {renderSection('injuries', 'Injuries & Pain Areas', 'Add Injury')}
          {renderSection(
            'preferences',
            'Training Preferences',
            'Add Preference',
          )}
          {renderSection('goals', 'Fitness Goals', 'Add Goal')}
          {renderSection(
            'experience',
            'Training Experience Level',
            'Add Experience',
          )}
          {renderSection('equipment', 'Available Equipment', 'Add Equipment')}
          {renderSection(
            'time',
            'Schedule & Time Availability',
            'Add Schedule',
          )}
          {renderSection(
            'recovery',
            'Recovery & Lifestyle Factors',
            'Add Factors',
          )}

          <TouchableOpacity
            style={[styles.submitButton, (planLoading || updateLoading) && { opacity: 0.7 }]}
            onPress={handleCreatePlan}
            activeOpacity={0.7}
            disabled={planLoading || updateLoading}
          >
            {(planLoading || updateLoading) ? (
              <ActivityIndicator size="small" color={Colors.white} />
            ) : (
              <AppText style={styles.submitButtonText}>
                {isEditMode ? 'Save Changes' : 'Create my fitness plan!'}
              </AppText>
            )}
          </TouchableOpacity>
          {isEditMode && (
            <View style={styles.SetButtonWidth}>
            <TouchableOpacity
              style={[styles.submitButtontwo, deleteLoading && { opacity: 0.7 }]}
              onPress={handleDeletePlan}
              activeOpacity={0.7}
              disabled={deleteLoading}
            >
              {deleteLoading ? (
                <ActivityIndicator size="small" color={Colors.white} />
              ) : (
                <AppText style={[styles.submitButtonText,{fontSize:14}]}>
                  Delete Current Plan
                </AppText>
              )}
            </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    );
  };

  // =============================================
  // Main Render
  // =============================================
  return (
    <AppView
      style={[
        styles.container,
        { backgroundColor: theme.appBackground1, paddingTop: insets.top },
      ]}
    >
      <FitnessToolsHeader />
      <AppText style={[styles.title, { color: theme.text }]}>
        Fitness Planner
      </AppText>

      <View
        style={[
          styles.tabContainer,
          { backgroundColor: isLightMode ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.15)' },
        ]}
      >
        <TouchableOpacity
          style={styles.tab}
          onPress={() => {
            setSelectedTab(0);
            setIsCalendarVisible(true);
          }}
          activeOpacity={0.8}
        >
          {selectedTab === 0 ? (
            <LinearGradient
              colors={isLightMode ? ['#E5E7EB', '#D1D5DB'] : ['#1F2937', '#111827']}
              start={{ x: 0.9, y: 0 }}
              end={{ x: 0.1, y: 1 }}
              style={styles.activeTabGradient}
            >
              <AppText style={[styles.tabText, { color: theme.text }]}>
                Training Calendar
              </AppText>
            </LinearGradient>
          ) : (
            <View style={styles.inactiveTabContent}>
              <AppText style={[styles.tabText, { color: theme.text }]}>
                Training Calendar
              </AppText>
            </View>
          )}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.tab}
          onPress={() => {
            setSelectedTab(1);
          }}
          activeOpacity={0.8}
        >
          {selectedTab === 1 ? (
            <LinearGradient
              colors={isLightMode ? ['#E5E7EB', '#D1D5DB'] : ['#1F2937', '#111827']}
              start={{ x: 0.9, y: 0 }}
              end={{ x: 0.1, y: 1 }}
              style={styles.activeTabGradient}
            >
              <AppText style={[styles.tabText, { color: theme.text }]}>
                Training Plan
              </AppText>
            </LinearGradient>
          ) : (
            <View style={styles.inactiveTabContent}>
              <AppText style={[styles.tabText, { color: theme.text }]}>
                Training Plan
              </AppText>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {selectedTab === 0 ? (
        <ScrollView
          style={styles.flexOne}
          contentContainerStyle={styles.scrollContentPadding}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={calendarLoading}
              onRefresh={handleRefresh}
              tintColor={Colors.red1}
              colors={[Colors.red1]}
            />
          }
        >
          {isCalendarVisible ? (
            <>
              {/* Calendar Header */}
              {renderCalendarHeader()}

              {/* Calendar */}
              <View style={styles.calendarWrapper}>
                <Calendar
                  key={currentMonth}
                  current={currentMonth}
                  initialDate={currentMonth}
                  onDayPress={day => {
                    setSelectedDate(day.dateString);
                  }}
                  onMonthChange={month => {
                    setCurrentMonth(month.dateString);
                  }}
                  hideArrows={true}
                  hideDayNames={false}
                  renderHeader={() => null}
                  theme={{
                    backgroundColor: 'transparent',
                    calendarBackground: 'transparent',
                    dayTextColor: theme.text,
                    monthTextColor: theme.text,
                    textMonthFontFamily: Fonts.OutfitSemiBold,
                    textDayFontFamily: Fonts.OutfitRegular,
                    textDayHeaderFontFamily: Fonts.OutfitMedium,
                    textDayHeaderFontSize: moderateScale(13),
                    arrowColor: Colors.red1,
                    todayTextColor: theme.text,
                    'stylesheet.calendar.header': {
                      header: {
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        paddingHorizontal: moderateScale(10),
                        marginBottom: moderateScale(10),
                      },
                      dayHeader: {
                        marginTop: 0,
                        paddingBottom: 30,
                        paddingTop: 10,
                        flex: 1,
                        textAlign: 'center',
                        fontFamily: Fonts.OutfitMedium,
                        fontSize: moderateScale(13),
                        color: '#888888',
                      },
                      dayTextAtIndex0: { color: '#888888' },
                      dayTextAtIndex1: { color: '#888888' },
                      dayTextAtIndex2: { color: '#888888' },
                      dayTextAtIndex3: { color: '#888888' },
                      dayTextAtIndex4: { color: '#888888' },
                      dayTextAtIndex5: { color: '#888888' },
                      dayTextAtIndex6: { color: '#888888' },
                    },
                    'stylesheet.calendar.main': {
                      week: {
                        marginTop: moderateScale(6),
                        marginBottom: moderateScale(6),
                        flexDirection: 'row',
                        justifyContent: 'space-around',
                      },
                    },
                  }}
                  dayComponent={({ date, state }: any) => {
                    const isSelected = date?.dateString === selectedDate;
                    const isToday = dayjs(date?.dateString).isSame(
                      dayjs(),
                      'day',
                    );
                    return (
                      <TouchableOpacity
                        onPress={() => setSelectedDate(date?.dateString)}
                        style={[
                          styles.dayContainer,
                          isToday && styles.todayContainer,
                          isSelected && !isToday && {
                            backgroundColor: isLightMode ? '#D1D5DB' : '#979797',
                          },
                        ]}
                      >
                        <AppText
                          style={[
                            styles.dayText,
                            {
                              color: state === 'disabled'
                                ? (isLightMode ? '#AAAAAA' : '#555')
                                : theme.text,
                            },
                            isSelected && !isToday && {
                              color: isLightMode ? Colors.black : Colors.black,
                            },
                          ]}
                        >
                          {date?.day}
                        </AppText>
                      </TouchableOpacity>
                    );
                  }}
                  enableSwipeMonths={true}
                />
              </View>
            </>
          ) : null}

          {/* Workout Section */}
          <View
            style={[
              styles.workoutSection,
              { backgroundColor: isLightMode ? 'rgba(0, 0, 0, 0.05)' : 'rgba(255, 255, 255, 0.08)' },
              {
                paddingBottom: moderateScale(16),
              },
            ]}
          >
            <View style={styles.workoutHeaderRow}>
              {isCalendarVisible ? (
                <View style={styles.workoutHeader}>
                  <AppText
                    style={[styles.workoutDateText, { color: theme.text }]}
                  >
                    {getDateDisplayText()}
                  </AppText>
                </View>
              ) : (
                <View style={styles.collapsedHeaderContainer}>
                  <View style={styles.calendarHeader}>
                    <TouchableOpacity></TouchableOpacity>
                    <View
                      style={{ flexDirection: 'row', alignItems: 'center' }}
                    >
                      <TouchableOpacity
                        onPress={handlePrevDay}
                        style={styles.monthArrowBtn}
                      >
                        <AppText style={styles.monthArrowText}>←</AppText>
                      </TouchableOpacity>
                      <AppText
                        style={[styles.monthText, { color: theme.text }]}
                      >
                        {getDateDisplayText()}
                      </AppText>
                      <TouchableOpacity
                        onPress={handleNextDay}
                        style={[styles.monthArrowBtn]}
                      >
                        <AppText style={styles.monthArrowText}>→</AppText>
                      </TouchableOpacity>
                    </View>
                    <View></View>
                  </View>
                </View>
              )}
              <TouchableOpacity
                style={styles.ToggleDownIcon}
                onPress={() => {
                  const newCalendarVisible = !isCalendarVisible;
                  setIsCalendarVisible(newCalendarVisible);
                  if (!newCalendarVisible) {
                    setAllWorkoutsExpanded(true);
                  } else {
                    setAllWorkoutsExpanded(false);
                  }
                }}
              >
                <AppIcons
                  name={isCalendarVisible ? 'chevron-up' : 'chevron-down'}
                  type="Entypo"
                  color={theme.text}
                  size={20}
                />
              </TouchableOpacity>
            </View>

            {isWorkoutExpanded && (
              <View style={styles.workoutContent}>
                {dayWorkoutsLoading ? (
                  <View style={styles.loaderContainer}>
                    <ActivityIndicator size="large" color={Colors.red1} />
                  </View>
                ) : dayWorkouts.length > 0 ? (
                  dayWorkouts.map((workout: any) => {
                    const isExpanded = expandedWorkoutId === workout.id;
                    const wd = workout.workout_data;
                    return (
                      <View key={workout.id}>
                        <View
                          style={styles.workoutCard}
                        >
                          <View style={styles.workoutTextContainer}>
                            <AppText
                              style={[styles.workoutTitle, { color: theme.text }]}
                            >
                              {workout.workout_title}
                            </AppText>
                            <AppText
                              style={[
                                styles.workoutDescription,
                                { color: isLightMode ? '#666666' : '#757474' },
                              ]}
                            >
                              {workout.workout_description}
                            </AppText>
                            {wd?.total_duration_minutes && (
                              <AppText
                                style={[
                                  styles.workoutMeta,
                                  { color: isLightMode ? '#888888' : '#999999' },
                                ]}
                              >
                                {wd.total_duration_minutes} min  •  {wd.estimated_calories_burned} cal
                              </AppText>
                            )}
                          </View>
                          <View style={styles.workoutActions}>
                            <TouchableOpacity style={styles.actionButton}>
                              <AppIcons
                                name={workout.is_favorite ? "heart" : "hearto"}
                                type="AntDesign"
                                color={Colors.redcolor2}
                                size={18}
                              />
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.actionButton}>
                              <AppIcons
                                name="sharealt"
                                type="AntDesign"
                                color={isLightMode ? '#666666' : '#999999'}
                                size={18}
                              />
                            </TouchableOpacity>
                            {!(isExpanded || allWorkoutsExpanded) && (
                              <View style={[styles.actionDivider, { backgroundColor: isLightMode ? 'rgba(0, 0, 0, 0.15)' : 'rgba(255, 255, 255, 0.30)' }]} />
                            )}
                          </View>
                        </View>

                        {(isExpanded || allWorkoutsExpanded) && wd && (
                          <View style={styles.workoutDetailContainer}>
                            {/* Warm Up */}
                            {wd.warm_up?.exercises?.length > 0 && (
                              <View style={styles.workoutPhaseSection}>
                                <AppText style={[styles.phaseTitle, { color: '#10B981' }]}>
                                  Warm Up ({wd.warm_up.duration_minutes} min)
                                </AppText>
                                {wd.warm_up.exercises.map((ex: any, i: number) => (
                                  <View key={i} style={styles.exerciseRow}>
                                    <AppText style={[styles.exerciseName, { color: theme.text }]}>
                                      {ex.name}
                                    </AppText>
                                    <AppText style={[styles.exerciseDetail, { color: isLightMode ? '#666666' : '#999999' }]}>
                                      {ex.duration_seconds}s — {ex.description}
                                    </AppText>
                                  </View>
                                ))}
                              </View>
                            )}

                            {/* Main Workout */}
                            {wd.main_workout?.exercises?.length > 0 && (
                              <View style={styles.workoutPhaseSection}>
                                <AppText style={[styles.phaseTitle, { color: Colors.redcolor2 }]}>
                                  Main Workout
                                </AppText>
                                {wd.main_workout.exercises.map((ex: any, i: number) => (
                                  <View key={i} style={styles.exerciseRow}>
                                    <View style={styles.exerciseHeader}>
                                      <AppText style={[styles.exerciseName, { color: theme.text }]}>
                                        {ex.name}
                                      </AppText>
                                      {ex.sets && (
                                        <AppText style={[styles.exerciseSets, { color: isLightMode ? '#888888' : '#999999' }]}>
                                          {ex.sets} x {ex.reps}
                                        </AppText>
                                      )}
                                    </View>
                                    <AppText style={[styles.exerciseDetail, { color: isLightMode ? '#666666' : '#999999' }]}>
                                      {ex.description}
                                    </AppText>
                                    <View style={styles.exerciseMetaRow}>
                                      {ex.muscle_group && (
                                        <AppText style={[styles.exerciseMeta, { color: isLightMode ? '#888888' : '#777777' }]}>
                                          {ex.muscle_group}{ex.equipment && ex.equipment !== 'None' ? `  •  ${ex.equipment}` : ''}
                                        </AppText>
                                      )}
                                      {ex.rest_seconds > 0 && (
                                        <AppText style={[styles.exerciseRest, { color: isLightMode ? '#888888' : '#777777' }]}>
                                          Rest: {ex.rest_seconds}s
                                        </AppText>
                                      )}
                                    </View>
                                  </View>
                                ))}
                              </View>
                            )}

                            {/* Cool Down */}
                            {wd.cool_down?.exercises?.length > 0 && (
                              <View style={styles.workoutPhaseSection}>
                                <AppText style={[styles.phaseTitle, { color: '#3B82F6' }]}>
                                  Cool Down ({wd.cool_down.duration_minutes} min)
                                </AppText>
                                {wd.cool_down.exercises.map((ex: any, i: number) => (
                                  <View key={i} style={styles.exerciseRow}>
                                    <AppText style={[styles.exerciseName, { color: theme.text }]}>
                                      {ex.name}
                                    </AppText>
                                    <AppText style={[styles.exerciseDetail, { color: isLightMode ? '#666666' : '#999999' }]}>
                                      {ex.duration_seconds}s — {ex.description}
                                    </AppText>
                                  </View>
                                ))}
                              </View>
                            )}
                          </View>
                        )}
                      </View>
                    );
                  })
                ) : (
                  <AppText
                    style={[
                      styles.workoutDescription,
                      { color: isLightMode ? '#666666' : '#757474', textAlign: 'center', paddingVertical: moderateScale(10) },
                    ]}
                  >
                    No workouts scheduled for this day
                  </AppText>
                )}
              </View>
            )}
          </View>
        </ScrollView>
      ) : (
        // =============================================
        // Training Plan Tab (selectedTab === 1)
        // Shows plan view if plan exists, otherwise form view
        // =============================================
        currentPlanLoading ? (
          <View style={styles.detailLoadingContainer}>
            <ActivityIndicator size="large" color="#10B981" />
            <AppText style={[styles.goalText, { color: theme.text, marginTop: moderateScale(12) }]}>
              Checking for existing plan...
            </AppText>
          </View>
        ) : showPlan ? (
          renderPlanView()
        ) : showForm ? (
          renderFormView()
        ) : (
          <View style={styles.introContainer}>
            <AppText style={[styles.introTitle, { color: theme.text }]}>
              Create A Training Plan Tailored To Your Lifestyle And Goals.
            </AppText>
            <AppText style={[styles.introSubtitle, { color: theme.text }]}>
              Simply Add Your Fitness Goals, Training Preferences, Any Injuries Or Limitations.
            </AppText>
            <AppText style={[styles.introSubtitle, { color: theme.text }]}>
              HAi Will Take Care Of The Rest.
            </AppText>
            <TouchableOpacity
              style={styles.introButton}
              onPress={() => setShowForm(true)}
              activeOpacity={0.8}
            >
              <AppText style={styles.introButtonText}>
                Create new personalized meal plan!
              </AppText>
            </TouchableOpacity>
          </View>
        )
      )}
    </AppView>
  );
}

const styles = StyleSheet.create({
  // =============================================
  // Base / shared styles
  // =============================================
  container: {
    flex: 1,
  },
  title: {
    fontFamily: Fonts.DrukWideBold,
    fontSize: moderateScale(13),
    textAlign: 'center',
    marginTop: Platform.OS === 'ios' ? moderateScale(10) : moderateScale(4),
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: moderateScale(12),
    borderRadius: moderateScale(12),
    alignSelf: 'center',
    marginTop: moderateScale(10),
    marginHorizontal: moderateScale(20),
    padding: moderateScale(5),
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    minHeight: moderateScale(44),
    overflow: 'hidden',
  },
  activeTabGradient: {
    width: '100%',
    height: moderateScale(48),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  inactiveTabContent: {
    width: '100%',
    paddingVertical: moderateScale(12),
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabText: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitBold,
  },
  flexOne: {
    flex: 1,
  },
  scrollContentPadding: {
    paddingBottom: 120,
    paddingHorizontal: moderateScale(16),
  },

  // =============================================
  // Calendar styles (existing)
  // =============================================
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: moderateScale(8),
    marginTop: moderateScale(20),
    paddingLeft: 20,
  },
  monthArrowBtn: {
    paddingHorizontal: moderateScale(12),
  },
  monthArrowText: {
    color: Colors.redcolor2,
    fontSize: moderateScale(18),
    fontFamily: Fonts.OutfitBold,
  },
  monthText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(16),
  },
  calendarWrapper: {
    marginBottom: moderateScale(12),
  },
  dayContainer: {
    width: moderateScale(36),
    height: moderateScale(36),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: moderateScale(18),
    flexDirection: 'row',
  },
  todayContainer: {
    borderWidth: 1.5,
    borderColor: Colors.redcolor2,
  },
  selectedDayContainer: {
    backgroundColor: '#979797',
  },
  dayText: {
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(14),
  },
  dateNavigationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: moderateScale(16),
    width: '100%',
  },
  dateNavArrow: {
    paddingHorizontal: moderateScale(16),
  },
  dateNavArrowText: {
    color: Colors.red1,
    fontSize: moderateScale(20),
    fontFamily: Fonts.OutfitBold,
  },
  dateNavigationText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(14),
  },

  // =============================================
  // Calendar workout section styles (existing)
  // =============================================
  workoutSection: {
    borderRadius: moderateScale(16),
    marginTop: moderateScale(8),
    overflow: 'hidden',
    paddingBottom: moderateScale(16),
    paddingLeft: 10,
  },
  workoutHeaderRow: {
    position: 'relative',
  },
  workoutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: moderateScale(14),
    paddingHorizontal: moderateScale(16),
  },
  collapsedHeaderContainer: {
    flex: 1,
    paddingRight: moderateScale(40),
  },
  workoutDateText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(16),
    textAlign: 'center',
  },
  ToggleDownIcon: {
    position: 'absolute',
    right: moderateScale(15),
    top: moderateScale(10),
    width: 50,
    height: 40,
    alignItems: 'flex-end',
    justifyContent: 'center',
    zIndex: 10,
  },
  workoutContent: {
    paddingHorizontal: moderateScale(16),
    paddingBottom: moderateScale(16),
  },
  workoutCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  workoutTextContainer: {
    flex: 1,
    paddingRight: moderateScale(12),
  },
  workoutTitle: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(14),
    marginBottom: moderateScale(6),
  },
  workoutDescription: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(14),
    lineHeight: moderateScale(18),
  },
  workoutActions: {
    alignItems: 'center',
    gap: moderateScale(8),
  },
  actionButton: {
    padding: moderateScale(4),
  },
  actionDivider: {
    position: 'absolute',
    right: -moderateScale(14),
    top: 30,
    bottom: 0,
    height:40,
    width: 5,
    borderRadius: 3,
    marginTop:-20
  },
  dayInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  workoutDot: {
    width: moderateScale(5),
    height: moderateScale(5),
    borderRadius: moderateScale(2.5),
    backgroundColor: '#10B981',
    marginTop: moderateScale(2),
  },
  workoutMeta: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(12),
    marginTop: moderateScale(4),
  },
  workoutDetailContainer: {
    paddingTop: moderateScale(8),
    paddingBottom: moderateScale(4),
  },
  workoutPhaseSection: {
    marginBottom: moderateScale(14),
  },
  phaseTitle: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(13),
    marginBottom: moderateScale(8),
  },
  exerciseRow: {
    marginBottom: moderateScale(10),
    paddingLeft: moderateScale(8),
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  exerciseName: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(13),
  },
  exerciseSets: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(12),
  },
  exerciseDetail: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(12),
    marginTop: moderateScale(2),
    lineHeight: moderateScale(16),
  },
  exerciseMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: moderateScale(2),
  },
  exerciseMeta: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(11),
  },
  exerciseRest: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(11),
  },
  loaderContainer: {
    padding: 20,
    alignItems: 'center',
  },
  toggleCalendarBtn: {
    alignSelf: 'center',
    marginTop: moderateScale(12),
    paddingVertical: moderateScale(8),
    paddingHorizontal: moderateScale(16),
  },
  toggleCalendarText: {
    color: Colors.red1,
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(12),
  },

  // =============================================
  // Intro screen styles
  // =============================================
  introContainer: {
    flex: 1,
    // justifyContent: 'center',
    // alignItems: 'center',
    paddingHorizontal: moderateScale(30),
    paddingTop:30,
  },
  introTitle: {
    fontSize: moderateScale(20),
    fontFamily: Fonts.SyneMedium,
    textAlign: 'center',
    lineHeight: moderateScale(25),
    textTransform: 'capitalize',
    marginBottom: moderateScale(20),
  },
  introSubtitle: {
    fontSize: moderateScale(19),
    fontFamily: Fonts.SyneMedium,
    textAlign: 'center',
    lineHeight: moderateScale(25),
    textTransform: 'capitalize',
    marginBottom: moderateScale(16),
  },
  introButton: {
    backgroundColor: '#C74B50',
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(16),
    marginTop: moderateScale(20),
    width: '100%',
    alignItems: 'center',
  },
  introButtonText: {
    color: Colors.white,
    fontSize: moderateScale(15),
    fontFamily: Fonts.OutfitSemiBold,
    textAlign: 'center',
  },

  // =============================================
  // Fitness Plan form styles (from FitnessPlannerFormOne)
  // =============================================
  detailLoadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: moderateScale(100),
  },
  planScrollContent: {
    padding: moderateScale(16),
    paddingBottom: moderateScale(100),
  },
  editFitnessPlanTitle: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(16),
    color: Colors.redcolor2,
    textAlign: 'center',
    marginTop: -5,
    marginBottom: 5,
  },
  sectionContainer: {
    marginBottom: moderateScale(16),
    zIndex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: moderateScale(8),
  },
  SetWidthFlex: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '80%',
    justifyContent: 'space-between',
    paddingRight: moderateScale(15),
  },
  sectionTitle: {
    fontFamily: Fonts.SyneSemiBold,
    fontSize: moderateScale(16),
    marginTop: Platform.OS === 'ios' ? moderateScale(10) : moderateScale(4),
  },
  requiredText: {
    color: Colors.redcolor2,
    fontFamily: Fonts.SyneMedium,
    fontSize: moderateScale(9),
    top: moderateScale(9),
    opacity: 0.7,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(8),
  },
  dropdownInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: moderateScale(25),
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(9),
    width: '80%',
  },
  placeholderText: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(12),
    flex: 1,
    marginRight: moderateScale(8),
  },
  addBtn: {
    marginLeft: moderateScale(8),
    borderRadius: moderateScale(12),
    height: moderateScale(31),
    width: moderateScale(60),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnText: {
    color: Colors.white,
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(14),
  },
  dropdownList: {
    borderRadius: moderateScale(12),
    marginBottom: moderateScale(8),
    overflow: 'hidden',
  },
  dropdownScroll: {
    maxHeight: moderateScale(180),
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(12),
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  dropdownItemText: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(13),
    flex: 1,
  },
  noOptionsText: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(13),
    textAlign: 'center',
    paddingVertical: moderateScale(16),
  },
  expandableCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderRadius: moderateScale(20),
    paddingHorizontal: moderateScale(16),
    paddingTop: moderateScale(10),
    paddingBottom: moderateScale(12),
    minHeight: moderateScale(70),
  },
  expandableContent: {
    flex: 1,
  },
  itemText: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(13),
    flex: 1,
  },
  selectedItemsContainer: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: moderateScale(8),
  },
  selectedItemChip: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectedItemText: {
    color: Colors.white,
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(12),
    marginRight: moderateScale(4),
  },
  removeIcon: {
    color: Colors.white,
    fontSize: moderateScale(16),
    fontWeight: 'bold',
  },
  submitButton: {
    backgroundColor: '#757474',
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(16),
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: moderateScale(20),
  },
  submitButtontwo: {
    backgroundColor: '#757474',
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(10),
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: moderateScale(20),
    width:'70%'
  },
  submitButtonText: {
    color: Colors.white,
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(16),
  },

  // =============================================
  // Plan view styles (from FitnessPlannerFormOne)
  // =============================================
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: moderateScale(5),
  },
  planHeaderTitle: {
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(18),
  },
  editText: {
    color: Colors.red1,
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(12),
    paddingRight: 10,
  },
  planCard: {
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(13),
    paddingHorizontal: moderateScale(8),
    marginBottom: moderateScale(12),
  },
  planCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  planCardTitle: {
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(14),
  },
  planCardContent: {
    marginTop: moderateScale(5),
    paddingLeft: 20,
  },
  planSubtitle: {
    fontFamily: Fonts.SyneSemiBold,
    fontSize: moderateScale(15),
    marginBottom: moderateScale(8),
    color: Colors.white,
    paddingLeft: 10,
  },
  planItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: moderateScale(6),
  },
  CheckView: {
    width: moderateScale(20),
    height: moderateScale(20),
    borderRadius: moderateScale(4),
    backgroundColor: '#0dc71d',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: moderateScale(8),
  },
  CrossView: {
    width: moderateScale(20),
    height: moderateScale(20),
    borderRadius: moderateScale(4),
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkIcon: {
    fontSize: moderateScale(12),
    marginRight: moderateScale(8),
  },
  planItemText: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(12),
    flex: 1,
  },
  planSectionTitle: {
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(14),
    color: Colors.white,
    marginBottom: moderateScale(8),
  },
  goalText: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(12),
    marginBottom: moderateScale(6),
  },
  goalDescription: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(11),
    lineHeight: moderateScale(16),
  },
  targetText: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(12),
    marginBottom: moderateScale(8),
  },
  targetValue: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(12),
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: moderateScale(4),
    paddingLeft: moderateScale(8),
  },
  bulletPoint: {
    color: Colors.white,
    fontSize: moderateScale(14),
    marginRight: moderateScale(8),
  },
  bulletText: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(11),
    flex: 1,
  },
  bulletLabel: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(11),
  },
  noteText: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(11),
    marginTop: moderateScale(8),
    lineHeight: moderateScale(16),
  },
  recommendedText: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(12),
    marginBottom: moderateScale(8),
  },

  // Day card styles (from FitnessPlannerFormOne)
  dayCard: {
    borderRadius: moderateScale(15),
    paddingVertical: moderateScale(12),
    marginBottom: moderateScale(8),
    width: '100%',
    paddingLeft: 10,
    paddingRight: 15,
  },
  dayCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  dayCardTitle: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(15),
  },
  dayCardContent: {
    marginTop: moderateScale(12),
    paddingBottom: 400,
    paddingHorizontal: 15,
    marginBottom:100,
  },
  dayContentText: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(13),
  },

  // Plan workout row styles (renamed to avoid conflicts with calendar workout styles)
  planWorkoutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  planWorkoutTextContainer: {
    flex: 1,
    paddingRight: moderateScale(12),
  },
  planWorkoutTitle: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(14),
  },
  planWorkoutDescription: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(12),
    lineHeight: moderateScale(18),
  },
  planWorkoutActions: {
    alignItems: 'center',
    gap: moderateScale(5),
  },
  planActionButton: {
    padding: moderateScale(4),
  },

  // Generate button styles (from FitnessPlannerFormOne)
  generateButton: {
    backgroundColor: '#757474',
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(16),
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: moderateScale(20),
  },
  generateButtonText: {
    color: Colors.white,
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(16),
  },
  SecondLastParegraph: {
    color: '#757474',
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(11),
    paddingTop: 5,
  },
  SetButtonWidth: {
    width:'100%',
    alignSelf:'center',
    flexDirection:'row',
    justifyContent:'center',
    marginBottom:30,
  },

  // =============================================
  // Old "Create" tab styles (kept for backward compatibility but no longer primary)
  // =============================================
  createWrapperContent: {
    padding: moderateScale(16),
    paddingBottom: moderateScale(120),
    alignItems: 'center',
    paddingTop: 0,
  },
  createTextContainer: {
    width: '100%',
    gap: 20,
    marginTop: moderateScale(20),
    paddingHorizontal: moderateScale(16),
  },
  createText: {
    textAlign: 'center',
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(20),
    marginVertical: 4,
  },
  createBtnTouchable: {
    width: '100%',
    alignSelf: 'center',
    marginVertical: moderateScale(30),
    paddingVertical: moderateScale(16),
    paddingHorizontal: moderateScale(16),
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.red1,
  },
  createBtnText: {
    color: Colors.white,
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitBold,
    textAlign: 'center',
  },
});
