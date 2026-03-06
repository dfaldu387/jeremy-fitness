import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  StatusBar,
  TouchableOpacity,
  Platform,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { AppIcons, AppText, AppView } from '@components/shared';
import { Colors, Fonts } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import MentalHealthHeaderBar from '@components/custom/MentalHealthHeaderBar';

// Helper function to parse color and blend for iOS fallback
const parseColor = (color: string): { r: number; g: number; b: number; a: number } => {
  // Handle rgba format
  const rgbaMatch = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
  if (rgbaMatch) {
    return {
      r: parseInt(rgbaMatch[1], 10),
      g: parseInt(rgbaMatch[2], 10),
      b: parseInt(rgbaMatch[3], 10),
      a: rgbaMatch[4] ? parseFloat(rgbaMatch[4]) : 1,
    };
  }
  // Handle hex format
  const hexMatch = color.match(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/);
  if (hexMatch) {
    let hex = hexMatch[1];
    if (hex.length === 3) {
      hex = hex.split('').map(c => c + c).join('');
    }
    return {
      r: parseInt(hex.substring(0, 2), 16),
      g: parseInt(hex.substring(2, 4), 16),
      b: parseInt(hex.substring(4, 6), 16),
      a: 1,
    };
  }
  return { r: 241, g: 245, b: 249, a: 1 }; // Default light gray
};

const blendColors = (color1: string, color2: string): string => {
  const c1 = parseColor(color1);
  const c2 = parseColor(color2);
  const r = Math.round((c1.r + c2.r) / 2);
  const g = Math.round((c1.g + c2.g) / 2);
  const b = Math.round((c1.b + c2.b) / 2);
  const a = (c1.a + c2.a) / 2;
  if (a < 1) {
    return `rgba(${r}, ${g}, ${b}, ${a.toFixed(2)})`;
  }
  return `rgb(${r}, ${g}, ${b})`;
};

// Cross-platform gradient wrapper that falls back to solid color on iOS
interface GradientBoxProps {
  colors: string[];
  start?: { x: number; y: number };
  end?: { x: number; y: number };
  style?: ViewStyle | (ViewStyle | false | undefined)[];
  children?: React.ReactNode;
  onLayout?: (event: any) => void;
}

const GradientBox: React.FC<GradientBoxProps> = ({
  colors,
  start = { x: 0, y: 0 },
  end = { x: 1, y: 1 },
  style,
  children,
  onLayout,
}) => {
  // Use LinearGradient on Android, fallback to solid background on iOS
  if (Platform.OS === 'android') {
    return (
      <LinearGradient
        colors={colors}
        start={start}
        end={end}
        style={style}
        onLayout={onLayout}
      >
        {children}
      </LinearGradient>
    );
  }

  // iOS fallback - blend colors for better appearance
  const fallbackColor = colors.length >= 2
    ? blendColors(colors[0], colors[1])
    : colors[0] || 'transparent';

  return (
    <View style={[style, { backgroundColor: fallbackColor }]} onLayout={onLayout}>
      {children}
    </View>
  );
};

// Small gradient segment for zone progress bar
interface GradientSegmentProps {
  colors: [string, string];
  start?: { x: number; y: number };
  end?: { x: number; y: number };
  style?: ViewStyle | ViewStyle[] | (ViewStyle | false | undefined)[];
}

const GradientSegment: React.FC<GradientSegmentProps> = ({
  colors,
  start = { x: 0, y: 0 },
  end = { x: 1, y: 0 },
  style,
}) => {
  if (Platform.OS === 'android') {
    return (
      <LinearGradient
        colors={colors}
        start={start}
        end={end}
        style={style}
      />
    );
  }

  // iOS fallback - use blended color
  const fallbackColor = blendColors(colors[0], colors[1]);
  return <View style={[style, { backgroundColor: fallbackColor }]} />;
};
import {
  Heartbpmsvg,
  HeartHrv12,
  PlusVitalsSvg,
  SecondTabSvg,
  Hertone,
  Hrvsvgline,
  RespiratorySvg,
  SpoSvg,
  BodyTempSvg,
  VOmaxSvg,
  ArrowTop,
  BloodOxygens,
  TrainingLoad,
  GymIcon,
  ActiveDays,
  BedSleep,
  StayProgess,
  ActivityRecovery,
  BioMtraicHeartSvg,
  BioMtraicHeartGray,
} from '@svgs/index';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';

const screenWidth = Dimensions.get('window').width;
import FitnessToolsHeader from '@components/custom/FitnessToolsHeader';

type TimePeriod = '7D' | '4W' | '3M' | '6M' | '12M';

interface CalendarDay {
  day: number;
  isCurrentMonth: boolean;
  isSelected?: boolean;
}

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const GRADIENT_COLORS = {
  vitalsSectionBg1: '#F1F5F9',
  vitalsSectionBg2: '#E2E8F0',
};

const ICON_BG_COLORS = {
  Heartcolor: 'rgba(239, 68, 68, 0.15)',
  vitalColor1: 'rgba(239, 68, 68, 0.15)',
  vitalColor2: 'rgba(168, 85, 247, 0.15)',
  vitalColor3: 'rgba(34, 197, 94, 0.15)',
  vitalColor4: 'rgba(59, 130, 246, 0.15)',
  vitalColor5: 'rgba(249, 115, 22, 0.15)',
  vitalColor6: 'rgba(20, 184, 166, 0.15)',
};
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export default function BiometricsTabScreen() {
  const { theme, mode } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();

  // State for date selection
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('7D');
  const [showCalendar, setShowCalendar] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date(2025, 8, 9)); // Sept 9, 2025
  const [calendarMonth, setCalendarMonth] = useState(new Date(2025, 8, 1)); // Sept 2025
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // Chart Data - Easy to update from API
  const [rhrData, setRhrData] = useState({
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{ data: [62, 65, 63, 64, 62, 63, 62] }],
  });

  const [spo2Data, setSpo2Data] = useState({
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{ data: [97, 98, 98, 97, 99, 98, 98] }],
  });

  // Training Load Data
  const [trainingLoadData, setTrainingLoadData] = useState({
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{ data: [280, 260, 290, 300, 320, 350, 340] }],
  });

  // HRV Data
  const [hrvData, setHrvData] = useState({
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{ data: [54, 52, 56, 58, 57, 59, 58] }],
  });

  // Recovery Data
  const [recoveryData, setRecoveryData] = useState({
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{ data: [65, 62, 60, 58, 62, 55, 58] }],
  });

  // Energy Data
  const [energyData, setEnergyData] = useState({
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{ data: [62, 58, 60, 55, 58, 62, 60] }],
  });

  // Active Days Data - values represent activity level (0 = inactive, 1 = active)
  const [activeDaysData, setActiveDaysData] = useState({
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{ data: [1, 3, 5, 1, 2, 0, 0] }],
  });

  // Heart Rate Recovery Data
  const [heartRateRecoveryData, setHeartRateRecoveryData] = useState({
    labels: ['0', '1', '2', '3', '4', '5'],
    datasets: [{ data: [168, 145, 125, 110, 100, 92] }],
  });

  // Heart Rate Zones Data - Easy to update from API
  const [heartRateZonesData, setHeartRateZonesData] = useState({
    avgBpm: 162,
    sliderPosition: 65, // percentage position (0-100)
    zones: [
      { name: 'Zone 1 - Recovery', range: '50-60% HRmax (100-120 BPM)', time: '40m', percent: '19%', colors: ['#3B82F6', '#2563EB'], indicatorColor: '#3B82F6' },
      { name: 'Zone 2 - Aerobic', range: '60-70% HRmax (120-140 BPM)', time: '75m', percent: '36%', colors: ['#22C55E', '#16A34A'], indicatorColor: '#22C55E' },
      { name: 'Zone 3 - Tempo', range: '70-80% HRmax (140-160 BPM)', time: '55m', percent: '26%', colors: ['#F6BC41', '#FFB00C'], indicatorColor: '#FBBF24' },
      { name: 'Zone 4 - Threshold', range: '80-90% HRmax (160-180 BPM)', time: '30m', percent: '14%', colors: ['#F97316', '#EA580C'], indicatorColor: '#F97316', highlight: true },
      { name: 'Zone 5 - Maximum', range: '90-100% HRmax (180-200 BPM)', time: '10m', percent: '5%', colors: ['#E52A2A', '#E30B0B'], indicatorColor: '#EF4444' },
    ],
    totalActiveTime: '3hr 43 min',
  });

  // Body Temperature Data
  const [bodyTempData, setBodyTempData] = useState({
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{ data: [65, 62, 64, 60, 58, 62, 61] }],
  });

  // Sleep Data
  const [sleepData, setSleepData] = useState({
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{ data: [6.5, 7, 7.5, 7, 6.5, 8, 7.5] }],
  });

  // Selected zone index for highlight
  const [selectedZoneIndex, setSelectedZoneIndex] = useState<number | null>(3); // Default Zone 4 selected

  // Responsive chart width
  const [chartWidth, setChartWidth] = useState(screenWidth - moderateScale(60));

  const onCardLayout = (event: any) => {
    const { width } = event.nativeEvent.layout;
    setChartWidth(width - moderateScale(20));
  };

  // Theme-aware colors
  const cardBg = mode === 'light' ? '#F1F5F9' : 'rgba(31, 41, 55, 0.80)';
  const textColor = mode === 'light' ? '#1F2937' : Colors.white;
  const subtextColor = mode === 'light' ? '#6B7280' : '#6B7280';
  const subtextColorblack = mode === 'light' ? '#6B7280' : Colors.white;
  const periodBg = mode === 'light' ? '#E2E8F0' : '#1F2937';
  const activePeriodBg = mode === 'light' ? '#CBD5E1' : '#374151';
    const activePeriodBgtwo = mode === 'light' ? '#CBD5E1' : '#070910';
  const activePeriodText = mode === 'light' ? '#1F2937' : Colors.white;
  const calendarButtonBg = mode === 'light' ? '#CBD5E1' : '#070910';
  const calendarBg = mode === 'light' ? '#F8FAFC' : '#1A2332';
  const calendarHeaderBg = mode === 'light' ? '#F1F5F9' : '#1F2937';
  const dayTextColor = mode === 'light' ? '#374151' : '#E5E7EB';
  const dayHeaderColor = mode === 'light' ? '#9CA3AF' : '#6B7280';

  const timePeriods: TimePeriod[] = ['7D', '4W', '3M', '6M', '12M'];

  // Get week date range
  const getWeekRange = (date: Date): string => {
    const startOfWeek = new Date(date);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day;
    startOfWeek.setDate(diff);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);

    const startMonth = MONTHS[startOfWeek.getMonth()].substring(0, 3);
    const endMonth = MONTHS[endOfWeek.getMonth()].substring(0, 3);
    const year = endOfWeek.getFullYear();

    if (startMonth === endMonth) {
      return `${startMonth}. ${startOfWeek.getDate()} - ${endOfWeek.getDate()}, ${year}`;
    }
    return `${startMonth}. ${startOfWeek.getDate()} - ${endOfWeek.getDate()}, ${year}`;
  };

  // Navigate week
  const navigateWeek = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7));
    setCurrentDate(newDate);
  };

  // Generate calendar days
  const generateCalendarDays = useCallback((): CalendarDay[] => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);
    const daysInMonth = lastDayOfMonth.getDate();
    const startingDay = firstDayOfMonth.getDay();

    const days: CalendarDay[] = [];

    // Previous month days
    const prevMonth = new Date(year, month, 0);
    const prevMonthDays = prevMonth.getDate();
    for (let i = startingDay - 1; i >= 0; i--) {
      days.push({
        day: prevMonthDays - i,
        isCurrentMonth: false,
      });
    }

    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      const isSelected = selectedDate?.getDate() === i &&
        selectedDate?.getMonth() === month &&
        selectedDate?.getFullYear() === year;
      days.push({
        day: i,
        isCurrentMonth: true,
        isSelected,
      });
    }

    // Next month days
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      days.push({
        day: i,
        isCurrentMonth: false,
      });
    }

    return days;
  }, [calendarMonth, selectedDate]);

  // Navigate calendar month
  const navigateMonth = (direction: 'prev' | 'next') => {
    const newMonth = new Date(calendarMonth);
    newMonth.setMonth(newMonth.getMonth() + (direction === 'next' ? 1 : -1));
    setCalendarMonth(newMonth);
  };

  // Handle date selection
  const handleDateSelect = (day: number, isCurrentMonth: boolean) => {
    if (!isCurrentMonth) return;

    const newDate = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), day);
    setSelectedDate(newDate);
    setCurrentDate(newDate);
    setShowCalendar(false);
  };

  const calendarDays = generateCalendarDays();
  const isDarkMode = mode === 'dark';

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
      <AppText style={[styles.title, { color: theme.text }]}>Biometrics</AppText>
      {/* Title with Icon */}
      <View style={styles.titleContainer}>
        <TouchableOpacity
          style={styles.healthIconContainer}
          onPress={() => navigation.navigate('VitalsScreen')}
          activeOpacity={0.7}
        >
          <PlusVitalsSvg
            color={isDarkMode ? Colors.white : 'gray'}
            height={moderateScale(24)}
            width={moderateScale(24)}
          />
        </TouchableOpacity>

        <View style={styles.rightIconContainer}>
          {isDarkMode ?  <BioMtraicHeartSvg  /> :  <BioMtraicHeartGray  />}
        </View>
      </View>

      {/* Date Range Selector */}
      <View style={styles.dateRangeContainer}>
        <TouchableOpacity onPress={() => navigateWeek('prev')}>
          <AppIcons name="arrow-left-long" type="FontAwesome6" size={20} color={Colors.redcolor2} />
        </TouchableOpacity>
        <AppText style={[styles.dateRangeText, { color: mode === 'light' ? textColor : Colors.white }]}>
          {/* {getWeekRange(currentDate)} */}
          Sep. 6 - 12, 2025
        </AppText>
        <TouchableOpacity onPress={() => navigateWeek('next')}>
          <AppIcons name="arrow-right-long" type="FontAwesome6" size={20} color={Colors.redcolor2} />
        </TouchableOpacity>
      </View>

      {/* Time Period Selector */}
      {mode === 'dark' ? (
        <View style={styles.poperpadding}>
          <GradientBox
            colors={['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.periodSelectorContainer, styles.darkBorder]}
          >
            {timePeriods.map((period) => (
              <TouchableOpacity
                key={period}
                onPress={() => {
                  setSelectedPeriod(period);
                  setShowCalendar(false);
                }}
                style={[
                  styles.periodButton,
                  selectedPeriod === period && !showCalendar && { backgroundColor: activePeriodBgtwo },
                ]}
              >
                <AppText
                  style={[
                    styles.periodText,
                    { color: selectedPeriod === period && !showCalendar ? activePeriodText : subtextColorblack },
                  ]}
                >
                  {period}
                </AppText>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              onPress={() => setShowCalendar(!showCalendar)}
              style={[styles.calendarButton, showCalendar && { backgroundColor: calendarButtonBg }]}
            >
              <AppIcons name="calendar" type="FontAwesome" size={18} color={showCalendar ? activePeriodText : Colors.white} />
            </TouchableOpacity>
          </GradientBox>
        </View>
      ) : (
        <View style={[styles.periodSelectorContainer, { backgroundColor: periodBg,}]}>
          {timePeriods.map((period) => (
            <TouchableOpacity
              key={period}
              onPress={() => {
                setSelectedPeriod(period);
                setShowCalendar(false);
              }}
              style={[
                styles.periodButton,
                selectedPeriod === period && !showCalendar && { backgroundColor: activePeriodBgtwo },
              ]}
            >
              <AppText
                style={[
                  styles.periodText,
                  { color: selectedPeriod === period && !showCalendar ? activePeriodText : '#1F2937' },
                ]}
              >
                {period}
              </AppText>
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            onPress={() => setShowCalendar(!showCalendar)}
            style={[
              styles.periodButton,
              showCalendar && { backgroundColor: calendarButtonBg },
            ]}>
            <AppIcons name="calendar" type="Feather" size={19} color={showCalendar ? activePeriodText : '#1F2937'} />
          </TouchableOpacity>
        </View>
      )}

      {/* Calendar Overlay */}
      {showCalendar && (
        <View style={[styles.calendarOverlay,{marginTop:-10}]}>
          {mode === 'dark' ? (
            <GradientBox
              colors={['rgba(31, 41, 55, 0.95)', 'rgba(17, 24, 39, 0.95)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.calendarModalContainer, styles.darkBorder]}
            >
              <View style={styles.calendarHeaderRow}>
                <TouchableOpacity onPress={() => navigateMonth('prev')}>
                  <AppIcons name="arrow-left" type="Feather" size={20} color={'#CA3C3D'} />
                </TouchableOpacity>
                <AppText style={[styles.dateRangeText, { color: Colors.white }]}>
                  {MONTHS[calendarMonth.getMonth()].substring(0, 4)} {calendarMonth.getFullYear()}
                </AppText>
                <TouchableOpacity onPress={() => navigateMonth('next')}>
                  <AppIcons name="arrow-right" type="Feather" size={20} color={Colors.redbutton} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setShowCalendar(false)}
                  style={styles.calendarCloseButtonInline}
                >
                  <AppIcons name="chevron-up" type="Entypo" size={20} color={Colors.white} />
                </TouchableOpacity>
              </View>

              {/* Days of Week Header */}
              <View style={styles.daysOfWeekContainer}>
                {DAYS_OF_WEEK.map((day) => (
                  <View key={day} style={styles.dayOfWeekCell}>
                    <AppText style={[styles.dayOfWeekText, { color: dayHeaderColor }]}>
                      {day}
                    </AppText>
                  </View>
                ))}
              </View>

              {/* Calendar Grid */}
              <View style={styles.calendarGrid}>
                {calendarDays.map((item, index) => (
                  <TouchableOpacity
                    key={index}
                    onPress={() => handleDateSelect(item.day, item.isCurrentMonth)}
                    style={[
                      styles.calendarDayCell,
                      item.isSelected && styles.selectedDayCell,
                    ]}
                  >
                    <AppText
                      style={[
                        styles.calendarDayText,
                        { color: item.isCurrentMonth ? dayTextColor : dayHeaderColor },
                        item.isSelected && styles.selectedDayText,
                      ]}
                    >
                      {item.day < 10 ? `0${item.day}` : item.day}
                    </AppText>
                  </TouchableOpacity>
                ))}
              </View>
            </GradientBox>
          ) : (
            <View style={[styles.calendarModalContainer, { backgroundColor: calendarBg }]}>
              {/* <View style={styles.calendarHeaderRow}>
                <TouchableOpacity onPress={() => navigateMonth('prev')}>
                  <AppIcons name="chevron-left" type="Feather" size={20} color={subtextColor} />
                </TouchableOpacity>
                <AppText style={[styles.calendarMonthText, { color: textColor, flex: 1, textAlign: 'center' }]}>
                  {MONTHS[calendarMonth.getMonth()].substring(0, 4)} {calendarMonth.getFullYear()}
                </AppText>
                <TouchableOpacity onPress={() => navigateMonth('next')}>
                  <AppIcons name="chevron-right" type="Feather" size={20} color={subtextColor} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setShowCalendar(false)}
                  style={styles.calendarCloseButtonInline}
                >
                  <AppIcons name="chevron-up" type="Feather" size={20} color={subtextColor} />
                </TouchableOpacity>
              </View> */}
  <View style={styles.calendarHeaderRow}>
                <TouchableOpacity onPress={() => navigateMonth('prev')}>
                  <AppIcons name="arrow-left" type="Feather" size={20} color={'#CA3C3D'} />
                </TouchableOpacity>
                <AppText style={[styles.dateRangeText, { color: Colors.black }]}>
                  {MONTHS[calendarMonth.getMonth()].substring(0, 4)} {calendarMonth.getFullYear()}
                </AppText>
                <TouchableOpacity onPress={() => navigateMonth('next')}>
                  <AppIcons name="arrow-right" type="Feather" size={20} color={Colors.redbutton} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setShowCalendar(false)}
                  style={styles.calendarCloseButtonInline}
                >
                  <AppIcons name="chevron-up" type="Entypo" size={20} color={Colors.black} />
                </TouchableOpacity>
              </View>

              {/* Days of Week Header */}
              <View style={styles.daysOfWeekContainer}>
                {DAYS_OF_WEEK.map((day) => (
                  <View key={day} style={styles.dayOfWeekCell}>
                    <AppText style={[styles.dayOfWeekText, { color: dayHeaderColor }]}>
                      {day}
                    </AppText>
                  </View>
                ))}
              </View>

              {/* Calendar Grid */}
              <View style={styles.calendarGrid}>
                {calendarDays.map((item, index) => (
                  <TouchableOpacity
                    key={index}
                    onPress={() => handleDateSelect(item.day, item.isCurrentMonth)}
                    style={[
                      styles.calendarDayCell,
                      item.isSelected && styles.selectedDayCell,
                    ]}
                  >
                    <AppText
                      style={[
                        styles.calendarDayText,
                        { color: item.isCurrentMonth ? dayTextColor : dayHeaderColor },
                        item.isSelected && styles.selectedDayText,
                      ]}
                    >
                      {item.day < 10 ? `0${item.day}` : item.day}
                    </AppText>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </View>
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent,{paddingTop:0,}]}
      >
        {/* Resting Heart Rate Graph Card */}
        <GradientBox
          colors={isDarkMode ? ['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)'] : ['#F1F5F9', '#E2E8F0']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.graphCard, isDarkMode ? styles.graphCardDarkBorder : styles.lightShadow]}
          onLayout={onCardLayout}
        >
          {/* Header Row */}
          <View style={styles.graphCardHeader}>
            <View style={styles.graphCardLeft}>
              <View style={[styles.graphIconBg, { backgroundColor: 'rgba(239, 68, 68, 0.10)' }]}>
                <AppIcons name="heartbeat" type="FontAwesome" size={20} color="#F87171" />
              </View>
              <View>
                <AppText style={[styles.graphCardTitle, { color: theme.text }]}>Resting Heart Rate</AppText>
                <AppText style={[styles.graphCardSubtitle, { color: subtextColor }]}>RHR</AppText>
              </View>
            </View>
            <View style={styles.graphCardRight}>
              <AppText style={[styles.graphCardValue, { color: '#F87171' }]}>
                {rhrData.datasets[0].data[rhrData.datasets[0].data.length - 1]}bpm
                {/* <AppText style={styles.graphCardUnit}>bpm</AppText> */}
              </AppText>
              <View style={styles.graphCardChangeRow}>
                <AppIcons name="arrow-down" type="Feather" size={12} color="#34D399" />
                <AppText style={[styles.graphCardChange, { color: '#34D399' }]}> -2bpm</AppText>
              </View>
            </View>
          </View>

          {/* Line Chart */}
          <View style={styles.chartContainer}>

            <LineChart
              data={rhrData}
              width={chartWidth}
              height={moderateScale(160)}
              yAxisSuffix=""
              yAxisInterval={1}
              segments={3}
              transparent={true}
              chartConfig={{
                backgroundColor: 'transparent',
                backgroundGradientFrom: 'transparent',
                backgroundGradientTo: 'transparent',
                backgroundGradientFromOpacity: 0,
                backgroundGradientToOpacity: 0,
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(248, 113, 113, ${opacity})`,
                labelColor: () => subtextColor,
                propsForDots: {
                  r: '4',
                  strokeWidth: '2',
                  stroke: '#F87171',
                  fill: '#F87171',
                },
                propsForBackgroundLines: {
                  strokeDasharray: '',
                  stroke: isDarkMode ? 'rgba(55, 65, 81, 0.5)' : '#E5E7EB',
                  strokeWidth: 1,
                },
                fillShadowGradientFrom: '#F87171',
                fillShadowGradientTo: isDarkMode ? 'rgba(31, 41, 55, 0.1)' : 'rgba(248, 113, 113, 0.05)',
                fillShadowGradientFromOpacity: 0.3,
                fillShadowGradientToOpacity: 0.05,
                useShadowColorFromDataset: false,
              }}
              bezier
              style={styles.chartStyle}
              withInnerLines={true}
              withOuterLines={false}
              withVerticalLines={false}
              withHorizontalLines={true}
              withVerticalLabels={true}
              withHorizontalLabels={true}
              fromZero={true}
            />

          </View>
        </GradientBox>

        {/* Blood Oxygen Graph Card */}
        <GradientBox
          colors={isDarkMode ? ['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)'] : ['#F1F5F9', '#E2E8F0']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.graphCard, isDarkMode ? styles.graphCardDarkBorder : styles.lightShadow]}
        >
          {/* Header Row */}
          <View style={styles.graphCardHeader}>
            <View style={styles.graphCardLeft}>
              <View style={[styles.graphIconBg, { backgroundColor: 'rgba(6, 182, 212, 0.20)' }]}>
                <BloodOxygens width={20} height={20} />
              </View>
              <View>
                <AppText style={[styles.graphCardTitle, { color: theme.text }]}>Blood Oxygen</AppText>
                <AppText style={[styles.graphCardSubtitle, { color: subtextColor }]}>SpO₂</AppText>
              </View>
            </View>
            <View style={styles.graphCardRight}>
              <AppText style={[styles.graphCardValueTwo, { color: '#22D3EE' }]}>
                {spo2Data.datasets[0].data[spo2Data.datasets[0].data.length - 1]}%
              </AppText>
              <View style={styles.graphCardChangeRow}>
                <AppIcons name="arrow-down" type="Feather" size={12} color="#D33434" />
                <AppText style={[styles.graphCardChange, { color: '#D33434' }]}> -1%</AppText>
              </View>
            </View>
          </View>

          {/* Line Chart */}
          <View style={styles.chartContainer}>
            <LineChart
              data={spo2Data}
              width={chartWidth}
              height={moderateScale(160)}
              yAxisSuffix=""
              yAxisInterval={1}
              segments={3}
              transparent={true}
              chartConfig={{
                backgroundColor: 'transparent',
                backgroundGradientFrom: 'transparent',
                backgroundGradientTo: 'transparent',
                backgroundGradientFromOpacity: 0,
                backgroundGradientToOpacity: 0,
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(34, 211, 238, ${opacity})`,
                labelColor: () => subtextColor,
                propsForDots: {
                  r: '4',
                  strokeWidth: '2',
                  stroke: '#22D3EE',
                  fill: '#22D3EE',
                },
                propsForBackgroundLines: {
                  strokeDasharray: '',
                  stroke: isDarkMode ? 'rgba(55, 65, 81, 0.5)' : '#E5E7EB',
                  strokeWidth: 1,
                },
                fillShadowGradientFrom: '#22D3EE',
                fillShadowGradientTo: isDarkMode ? 'rgba(31, 41, 55, 0.1)' : 'rgba(34, 211, 238, 0.05)',
                fillShadowGradientFromOpacity: 0.3,
                fillShadowGradientToOpacity: 0.05,
                useShadowColorFromDataset: false,
              }}
              bezier
              style={styles.chartStyle}
              withInnerLines={true}
              withOuterLines={false}
              withVerticalLines={false}
              withHorizontalLines={true}
              withVerticalLabels={true}
              withHorizontalLabels={true}
              fromZero={true}
            />
          </View>
        </GradientBox>
        {/* Body Temperature Graph Card */}
        <GradientBox
          colors={isDarkMode ? ['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)'] : ['#F1F5F9', '#E2E8F0']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.graphCard, isDarkMode ? styles.graphCardDarkBorder : styles.lightShadow]}
        >
          {/* Header Row */}
          <View style={styles.graphCardHeader}>
            <View style={styles.graphCardLeft}>
              <View style={[styles.graphIconBg, { backgroundColor: 'rgba(249, 115, 22, 0.20)' }]}>
                <AppIcons name="thermometer" type="Feather" size={20} color="#F97316" />
              </View>
              <View>
                <AppText style={[styles.graphCardTitle, { color: theme.text }]}>Body Temperature</AppText>
                <AppText style={[styles.graphCardSubtitle, { color: subtextColor }]}>Temp °C</AppText>
              </View>
            </View>
            <View style={styles.graphCardRight}>
              <AppText style={[styles.graphCardValue, { color: '#F97316' }]}>
                36.8°C
              </AppText>
              <View style={styles.graphCardChangeRow}>
                <AppIcons name="arrow-up" type="Feather" size={12} color="#34D399" />
                <AppText style={[styles.graphCardChange, { color: '#34D399' }]}> +0.3°C</AppText>
              </View>
            </View>
          </View>

          {/* Line Chart */}
          <View style={styles.chartContainer}>
            <LineChart
              data={bodyTempData}
              width={chartWidth}
              height={moderateScale(160)}
              yAxisSuffix=""
              yAxisInterval={1}
              segments={3}
              transparent={true}
              chartConfig={{
                backgroundColor: 'transparent',
                backgroundGradientFrom: 'transparent',
                backgroundGradientTo: 'transparent',
                backgroundGradientFromOpacity: 0,
                backgroundGradientToOpacity: 0,
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(249, 115, 22, ${opacity})`,
                labelColor: () => subtextColor,
                propsForDots: {
                  r: '4',
                  strokeWidth: '2',
                  stroke: '#F97316',
                  fill: '#F97316',
                },
                propsForBackgroundLines: {
                  strokeDasharray: '',
                  stroke: isDarkMode ? 'rgba(55, 65, 81, 0.5)' : '#E5E7EB',
                  strokeWidth: 1,
                },
                fillShadowGradientFrom: '#F97316',
                fillShadowGradientTo: isDarkMode ? 'rgba(31, 41, 55, 0.1)' : 'rgba(249, 115, 22, 0.05)',
                fillShadowGradientFromOpacity: 0.3,
                fillShadowGradientToOpacity: 0.05,
                useShadowColorFromDataset: false,
              }}
              bezier
              style={styles.chartStyle}
              withInnerLines={true}
              withOuterLines={false}
              withVerticalLines={false}
              withHorizontalLines={true}
              withVerticalLabels={true}
              withHorizontalLabels={true}
              fromZero={true}
            />
          </View>
        </GradientBox>

        {/* Training Load Graph Card */}
        <GradientBox
          colors={isDarkMode ? ['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)'] : ['#F1F5F9', '#E2E8F0']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.graphCard, isDarkMode ? styles.graphCardDarkBorder : styles.lightShadow, { paddingBottom: 10 }]}
        >
          {/* Header Row */}
          <View style={styles.graphCardHeader}>
            <View style={styles.graphCardLeft}>
              <View style={[styles.graphIconBg, { backgroundColor: 'rgba(99, 102, 241, 0.20)' }]}>
                <TrainingLoad />
              </View>
              <View>
                <AppText style={[styles.graphCardTitle, { color: theme.text }]}>Training Load</AppText>
                <AppText style={[styles.graphCardSubtitle, { color: subtextColor }]}>Weekly Average</AppText>
              </View>
            </View>
            <View style={styles.graphCardRight}>
              <AppText style={[styles.graphCardValue, { color: '#818CF8' }]}>
                486
              </AppText>
              <View style={styles.graphCardChangeRow}>
                <AppIcons name="arrow-up" type="Feather" size={12} color="#F87171" />
                <AppText style={[styles.graphCardChange, { color: '#F87171' }]}> +12%</AppText>
              </View>
            </View>
          </View>

          {/* Line Chart */}
          <View style={styles.chartContainer}>
            <LineChart
              data={trainingLoadData}
              width={chartWidth}
              height={moderateScale(160)}
              yAxisSuffix=""
              yAxisInterval={1}
              segments={4}
              transparent={true}
              chartConfig={{
                backgroundColor: 'transparent',
                backgroundGradientFrom: 'transparent',
                backgroundGradientTo: 'transparent',
                backgroundGradientFromOpacity: 0,
                backgroundGradientToOpacity: 0,
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(129, 140, 248, ${opacity})`,
                labelColor: () => subtextColor,
                propsForDots: {
                  r: '4',
                  strokeWidth: '2',
                  stroke: '#818CF8',
                  fill: '#818CF8',
                },
                propsForBackgroundLines: {
                  strokeDasharray: '',
                  stroke: isDarkMode ? 'rgba(55, 65, 81, 0.5)' : '#E5E7EB',
                  strokeWidth: 1,
                },
                fillShadowGradientFrom: '#818CF8',
                fillShadowGradientTo: isDarkMode ? 'rgba(31, 41, 55, 0.1)' : 'rgba(129, 140, 248, 0.05)',
                fillShadowGradientFromOpacity: 0.3,
                fillShadowGradientToOpacity: 0.05,
                useShadowColorFromDataset: false,
              }}
              bezier
              style={styles.chartStyle}
              withInnerLines={true}
              withOuterLines={false}
              withVerticalLines={false}
              withHorizontalLines={true}
              withVerticalLabels={true}
              withHorizontalLabels={true}
              fromZero={true}
            // hidePointsAtIndex={[7]}
            />
          </View>

          {/* Bottom Stats Row */}
          <View style={styles.trainingStatsRow}>
            <View style={styles.trainingStat}>
              <AppText style={[styles.trainingStatLabel, { color: '#9CA3AF' }]}>Total Workouts</AppText>
              <AppText style={[styles.trainingStatValue, { color: theme.text }]}>6</AppText>
            </View>
            <View style={styles.trainingStat}>
              <AppText style={[styles.trainingStatLabel, { color: '#9CA3AF' }]}>Average</AppText>
              <AppText style={[styles.trainingStatValue, { color: theme.text }]}>486</AppText>
            </View>
            <View style={styles.trainingStat}>
              <AppText style={[styles.trainingStatLabel, { color: '#9CA3AF' }]}>Peak</AppText>
              <AppText style={[styles.trainingStatValue, { color: theme.text }]}>612</AppText>
            </View>
          </View>
        </GradientBox>

        {/* Heart Rate Variability Graph Card */}
        <GradientBox
          colors={isDarkMode ? ['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)'] : ['#F1F5F9', '#E2E8F0']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.graphCard, isDarkMode ? styles.graphCardDarkBorder : styles.lightShadow]}
        >
          {/* Header Row */}
          <View style={styles.graphCardHeader}>
            <View style={styles.graphCardLeft}>
              <View style={[styles.graphIconBg, { backgroundColor: 'rgba(168, 85, 247, 0.10)' }]}>
                <AppIcons name="activity" type="Feather" size={20} color="#C084FC" />
              </View>
              <View>
                <AppText style={[styles.graphCardTitle, { color: theme.text }]}>Heart Rate Variability</AppText>
                <AppText style={[styles.graphCardSubtitle, { color: subtextColor }]}>HRV</AppText>
              </View>
            </View>
            <View style={styles.graphCardRight}>
              <AppText style={[styles.graphCardValue, { color: '#A855F7' }]}>
                58ms
              </AppText>
              <View style={styles.graphCardChangeRow}>
                <AppIcons name="arrow-up" type="Feather" size={12} color="#34D399" />
                <AppText style={[styles.graphCardChange, { color: '#34D399' }]}> +4ms</AppText>
              </View>
            </View>
          </View>

          {/* Line Chart */}
          <View style={styles.chartContainer}>
            <LineChart
              data={hrvData}
              width={chartWidth}
              height={moderateScale(160)}
              yAxisSuffix=""
              yAxisInterval={1}
              segments={3}
              transparent={true}
              chartConfig={{
                backgroundColor: 'transparent',
                backgroundGradientFrom: 'transparent',
                backgroundGradientTo: 'transparent',
                backgroundGradientFromOpacity: 0,
                backgroundGradientToOpacity: 0,
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(168, 85, 247, ${opacity})`,
                labelColor: () => subtextColor,
                propsForDots: {
                  r: '4',
                  strokeWidth: '2',
                  stroke: '#A855F7',
                  fill: '#A855F7',
                },
                propsForBackgroundLines: {
                  strokeDasharray: '',
                  stroke: isDarkMode ? 'rgba(55, 65, 81, 0.5)' : '#E5E7EB',
                  strokeWidth: 1,
                },
                fillShadowGradientFrom: '#A855F7',
                fillShadowGradientTo: isDarkMode ? 'rgba(31, 41, 55, 0.1)' : 'rgba(168, 85, 247, 0.05)',
                fillShadowGradientFromOpacity: 0.3,
                fillShadowGradientToOpacity: 0.05,
                useShadowColorFromDataset: false,
              }}
              bezier
              style={styles.chartStyle}
              withInnerLines={true}
              withOuterLines={false}
              withVerticalLines={false}
              withHorizontalLines={true}
              withVerticalLabels={true}
              withHorizontalLabels={true}
              fromZero={true}
              hidePointsAtIndex={[7]}
            />
          </View>
        </GradientBox>

        {/* Sleep Graph Card */}
        <GradientBox
          colors={isDarkMode ? ['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)'] : ['#F1F5F9', '#E2E8F0']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.graphCard, isDarkMode ? styles.graphCardDarkBorder : styles.lightShadow]}
        >
          {/* Header Row */}
          <View style={styles.graphCardHeader}>
            <View style={styles.graphCardLeft}>
              <View style={[styles.graphIconBg, { backgroundColor: 'rgba(168, 85, 247, 0.20)' }]}>
                <AppIcons name="moon" type="Feather" size={20} color="#A855F7" />
              </View>
              <View>
                <AppText style={[styles.graphCardTitle, { color: theme.text }]}>Sleep</AppText>
                <AppText style={[styles.graphCardSubtitle, { color: subtextColor }]}>Total Duration</AppText>
              </View>
            </View>
            <View style={styles.graphCardRight}>
              <AppText style={[styles.graphCardValue, { color: '#A855F7' }]}>
                7h 32m
              </AppText>
              <View style={styles.graphCardChangeRow}>
                <AppIcons name="arrow-up" type="Feather" size={12} color="#34D399" />
                <AppText style={[styles.graphCardChange, { color: '#34D399' }]}> +5%</AppText>
              </View>
            </View>
          </View>

          {/* Bar Chart */}
          <View style={styles.barChartContainer}>
            <BarChart
              data={sleepData}
              width={chartWidth}
              height={moderateScale(180)}
              yAxisSuffix=""
              yAxisLabel=""
              fromZero={true}
              showValuesOnTopOfBars={false}
              withInnerLines={true}
              showBarTops={false}
              flatColor={true}
              chartConfig={{
                backgroundColor: 'transparent',
                backgroundGradientFrom: 'transparent',
                backgroundGradientTo: 'transparent',
                backgroundGradientFromOpacity: 0,
                backgroundGradientToOpacity: 0,
                decimalPlaces: 0,
                color: () => '#A855F7',
                fillShadowGradientFrom: '#A855F7',
                fillShadowGradientTo: '#A855F7',
                fillShadowGradientOpacity: 1,
                labelColor: () => subtextColor,
                barPercentage: 0.6,
                propsForBackgroundLines: {
                  strokeDasharray: '',
                  stroke: isDarkMode ? 'rgba(55, 65, 81, 0.5)' : '#E5E7EB',
                  strokeWidth: 1,
                },
                propsForLabels: {
                  fontSize: moderateScale(12),
                },
              }}
              style={styles.barChartStyle}
              withHorizontalLabels={true}
            />
          </View>
        </GradientBox>

        {/* Recovery Graph Card */}
        <GradientBox
          colors={isDarkMode ? ['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)'] : ['#F1F5F9', '#E2E8F0']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.graphCard, isDarkMode ? styles.graphCardDarkBorder : styles.lightShadow]}
        >
          {/* Header Row */}
          <View style={styles.graphCardHeader}>
            <View style={styles.graphCardLeft}>
              <View style={[styles.graphIconBg, { backgroundColor: 'rgba(52, 211, 153, 0.20)' }]}>
                <AppIcons name="battery-2-bar" type="MaterialIcons" size={20} color="#34D399" />
              </View>
              <View>
                <AppText style={[styles.graphCardTitle, { color: theme.text }]}>Recovery</AppText>
                <AppText style={[styles.graphCardSubtitle, { color: subtextColor }]}>Scored out of 100</AppText>
              </View>
            </View>
            <View style={styles.graphCardRight}>
              <AppText style={[styles.graphCardValue, { color: '#34D399' }]}>
                79<AppText style={[styles.graphCardUnit, { color: '#34D399' }]}>/100</AppText>
              </AppText>
              <View style={styles.graphCardChangeRow}>
                <AppIcons name="arrow-up" type="Feather" size={12} color="#34D399" />
                <AppText style={[styles.graphCardChange, { color: '#34D399' }]}> +2</AppText>
              </View>
            </View>
          </View>

          {/* Line Chart */}
          <View style={styles.chartContainer}>
            <LineChart
              data={recoveryData}
              width={chartWidth}
              height={moderateScale(160)}
              yAxisSuffix=""
              yAxisInterval={1}
              segments={3}
              transparent={true}
              chartConfig={{
                backgroundColor: 'transparent',
                backgroundGradientFrom: 'transparent',
                backgroundGradientTo: 'transparent',
                backgroundGradientFromOpacity: 0,
                backgroundGradientToOpacity: 0,
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(52, 211, 153, ${opacity})`,
                labelColor: () => subtextColor,
                propsForDots: {
                  r: '4',
                  strokeWidth: '2',
                  stroke: '#34D399',
                  fill: '#34D399',
                },
                propsForBackgroundLines: {
                  strokeDasharray: '',
                  stroke: isDarkMode ? 'rgba(55, 65, 81, 0.5)' : '#E5E7EB',
                  strokeWidth: 1,
                },
                fillShadowGradientFrom: '#34D399',
                fillShadowGradientTo: isDarkMode ? 'rgba(31, 41, 55, 0.1)' : 'rgba(52, 211, 153, 0.05)',
                fillShadowGradientFromOpacity: 0.3,
                fillShadowGradientToOpacity: 0.05,
                useShadowColorFromDataset: false,
              }}
              bezier
              style={styles.chartStyle}
              withInnerLines={true}
              withOuterLines={false}
              withVerticalLines={false}
              withHorizontalLines={true}
              withVerticalLabels={true}
              withHorizontalLabels={true}
              fromZero={true}
            />
          </View>
        </GradientBox>

        {/* Energy Graph Card */}
        <GradientBox
          colors={isDarkMode ? ['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)'] : ['#F1F5F9', '#E2E8F0']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.graphCard, isDarkMode ? styles.graphCardDarkBorder : styles.lightShadow]}
        >
          {/* Header Row */}
          <View style={styles.graphCardHeader}>
            <View style={styles.graphCardLeft}>
              <View style={[styles.graphIconBg, { backgroundColor: 'rgba(52, 211, 153, 0.20)' }]}>
                <AppIcons name="flash" type="Fontisto" size={20} color="#34D399" />
              </View>
              <View>
                <AppText style={[styles.graphCardTitle, { color: theme.text }]}>Energy</AppText>
                <AppText style={[styles.graphCardSubtitle, { color: subtextColor }]}>Scored out of 100</AppText>
              </View>
            </View>
            <View style={styles.graphCardRight}>
              <AppText style={[styles.graphCardValue, { color: '#34D399' }]}>
                89<AppText style={[styles.graphCardUnit, { color: '#34D399' }]}>/100</AppText>
              </AppText>
              <View style={styles.graphCardChangeRow}>
                <AppIcons name="arrow-up" type="Feather" size={12} color="#34D399" />
                <AppText style={[styles.graphCardChange, { color: '#34D399' }]}> +2</AppText>
              </View>
            </View>
          </View>

          {/* Line Chart */}
          <View style={styles.chartContainer}>
            <LineChart
              data={energyData}
              width={chartWidth}
              height={moderateScale(160)}
              yAxisSuffix=""
              yAxisInterval={1}
              segments={3}
              transparent={true}
              chartConfig={{
                backgroundColor: 'transparent',
                backgroundGradientFrom: 'transparent',
                backgroundGradientTo: 'transparent',
                backgroundGradientFromOpacity: 0,
                backgroundGradientToOpacity: 0,
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(52, 211, 153, ${opacity})`,
                labelColor: () => subtextColor,
                propsForDots: {
                  r: '4',
                  strokeWidth: '2',
                  stroke: '#34D399',
                  fill: '#34D399',
                },
                propsForBackgroundLines: {
                  strokeDasharray: '',
                  stroke: isDarkMode ? 'rgba(55, 65, 81, 0.5)' : '#E5E7EB',
                  strokeWidth: 1,
                },
                fillShadowGradientFrom: '#34D399',
                fillShadowGradientTo: isDarkMode ? 'rgba(31, 41, 55, 0.1)' : 'rgba(52, 211, 153, 0.05)',
                fillShadowGradientFromOpacity: 0.3,
                fillShadowGradientToOpacity: 0.05,
                useShadowColorFromDataset: false,
              }}
              bezier
              style={styles.chartStyle}
              withInnerLines={true}
              withOuterLines={false}
              withVerticalLines={false}
              withHorizontalLines={true}
              withVerticalLabels={true}
              withHorizontalLabels={true}
              fromZero={true}
            />
          </View>
        </GradientBox>

        {/* Active Days Card */}
        <GradientBox
          colors={isDarkMode ? ['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)'] : ['#F1F5F9', '#E2E8F0']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.graphCard, isDarkMode ? styles.graphCardDarkBorder : styles.lightShadow, { paddingBottom: moderateScale(16) }]}
        >
          {/* Header Row */}
          <View style={styles.graphCardHeader}>
            <View style={styles.graphCardLeft}>
              <View style={[styles.graphIconBg, { backgroundColor: 'rgba(168, 85, 247, 0.20)' }]}>
                <ActiveDays />
              </View>
              <View>
                <AppText style={[styles.graphCardTitle, { color: theme.text }]}>Active Days</AppText>
                <AppText style={[styles.graphCardSubtitle, { color: subtextColor }]}>RHR</AppText>
              </View>
            </View>
            <View style={styles.graphCardRight}>
              <AppText style={[styles.graphCardValueTwo, { color: '#A855F7' }]}>
                5/7 days
              </AppText>
              <View style={styles.graphCardChangeRow}>
                <AppIcons name="arrow-down" type="Feather" size={12} color="#F87171" />
                <AppText style={[styles.graphCardChange, { color: '#F87171' }]}> -1 day</AppText>
              </View>
            </View>
          </View>

          {/* Active Days Bar Chart */}
          <View style={styles.barChartContainer}>
            <BarChart
              data={activeDaysData}
              width={chartWidth}
              height={moderateScale(150)}
              yAxisSuffix=""
              yAxisLabel=""
              fromZero={true}
              showValuesOnTopOfBars={false}
              withInnerLines={false}
              showBarTops={false}
              flatColor={true}
              chartConfig={{
                backgroundColor: 'transparent',
                backgroundGradientFrom: 'transparent',
                backgroundGradientTo: 'transparent',
                backgroundGradientFromOpacity: 0,
                backgroundGradientToOpacity: 0,
                decimalPlaces: 0,
                color: () => '#A855F7',
                fillShadowGradientFrom: '#A855F7',
                fillShadowGradientTo: '#A855F7',
                fillShadowGradientOpacity: 1,
                labelColor: () => subtextColor,
                barPercentage: 0.6,
                propsForBackgroundLines: {
                  strokeWidth: 0,
                },
                propsForLabels: {
                  fontSize: moderateScale(12),
                },
              }}
              style={styles.barChartStyle}
              withHorizontalLabels={false}
            />
          </View>

          {/* Bottom Stats Row */}
          <View style={styles.activeStatsRow}>
            <View style={styles.activeStat}>
              <AppText style={[styles.activeStatLabel, { color: '#9CA3AF' }]}>Avg Calories</AppText>
              <AppText style={[styles.activeStatValue, { color: '#FF6B4A' }]}>1,850</AppText>
            </View>
            <View style={[styles.activeStat, styles.activeStatBorder]}>
              <AppText style={[styles.activeStatLabel, { color: '#9CA3AF' }]}>Avg Time</AppText>
              <AppText style={[styles.activeStatValue, { color: theme.text }]}>45m</AppText>
            </View>
            <View style={styles.activeStat}>
              <AppText style={[styles.activeStatLabel, { color: '#9CA3AF' }]}>Total Time</AppText>
              <AppText style={[styles.activeStatValue, { color: theme.text }]}>3h 45m</AppText>
            </View>
          </View>
        </GradientBox>

        {/* Heart Rate Recovery Graph Card */}
        <GradientBox
          colors={isDarkMode ? ['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)'] : ['#F1F5F9', '#E2E8F0']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.graphCard, isDarkMode ? styles.graphCardDarkBorder : styles.lightShadow, { paddingBottom: moderateScale(16) }]}
        >
          {/* Header Row */}
          <View style={styles.hrrHeader}>
            <View style={styles.graphCardLeft}>
              <View style={[styles.graphIconBg, { backgroundColor: 'rgba(52, 211, 153, 0.20)' }]}>
                <AppIcons name="trending-down" type="Feather" size={20} color="#34D399" />
              </View>
              <View>
                <AppText style={[styles.graphCardTitle, { color: theme.text }]}>Heart Rate Recovery</AppText>
                <AppText style={[styles.graphCardSubtitle, { color: subtextColor }]}>Monday, Sep. 2, 2025</AppText>
              </View>
            </View>
            <View style={styles.hrrBadge}>
              <AppText style={styles.hrrBadgeText}>Good</AppText>
            </View>
          </View>

          {/* Line Chart */}
          <View style={styles.chartContainer}>
            <LineChart
              data={heartRateRecoveryData}
              width={chartWidth}
              height={moderateScale(180)}
              yAxisSuffix=""
              yAxisInterval={1}
              segments={4}
              transparent={true}
              chartConfig={{
                backgroundColor: 'transparent',
                backgroundGradientFrom: 'transparent',
                backgroundGradientTo: 'transparent',
                backgroundGradientFromOpacity: 0,
                backgroundGradientToOpacity: 0,
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(52, 211, 153, ${opacity})`,
                labelColor: () => subtextColor,
                propsForDots: {
                  r: '0',
                  strokeWidth: '0',
                },
                propsForBackgroundLines: {
                  strokeDasharray: '',
                  stroke: isDarkMode ? 'rgba(55, 65, 81, 0.5)' : '#E5E7EB',
                  strokeWidth: 1,
                },
                fillShadowGradientFrom: '#34D399',
                fillShadowGradientTo: isDarkMode ? 'rgba(31, 41, 55, 0.1)' : 'rgba(52, 211, 153, 0.05)',
                fillShadowGradientFromOpacity: 0.3,
                fillShadowGradientToOpacity: 0.05,
                useShadowColorFromDataset: false,
                strokeWidth: 3,
              }}
              bezier
              style={styles.chartStyle}
              withInnerLines={true}
              withOuterLines={false}
              withVerticalLines={false}
              withHorizontalLines={true}
              withVerticalLabels={true}
              withHorizontalLabels={true}
              fromZero={false}
            />
          </View>

          {/* Bottom Stats Row */}
          <View style={styles.hrrStatsRow}>
            <View style={styles.hrrStat}>
              <AppText style={[styles.hrrStatLabel, { color: subtextColor }]}>Peak HR</AppText>
              <AppText style={[styles.hrrStatValue, { color: theme.text }]}>168</AppText>
            </View>
            <View style={[styles.hrrStat, styles.hrrStatBorder]}>
              <AppText style={[styles.hrrStatLabel, { color: subtextColor }]}>1 Min</AppText>
              <AppText style={[styles.hrrStatValue, { color: '#34D399' }]}>-42</AppText>
            </View>
            <View style={[styles.hrrStat, styles.hrrStatBorderLeft]}>
              <AppText style={[styles.hrrStatLabel, { color: subtextColor }]}>2 Min</AppText>
              <AppText style={[styles.hrrStatValue, { color: '#34D399' }]}>-68</AppText>
            </View>
          </View>
        </GradientBox>

        {/* Heart Rate Zones Card */}
        <GradientBox
          colors={isDarkMode ? ['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)'] : ['#F1F5F9', '#E2E8F0']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.graphCard, isDarkMode ? styles.graphCardDarkBorder : styles.lightShadow, { paddingBottom: moderateScale(20) }]}
        >
          {/* Header Row */}
          <View style={styles.graphCardHeader}>
            <View style={styles.graphCardLeft}>
              <View style={[styles.graphIconBg, { backgroundColor: 'rgba(251, 191, 36, 0.20)' }]}>
                <AppIcons name="layers" type="Feather" size={20} color="#FBBF24" />
              </View>
              <View>
                <AppText style={[styles.graphCardTitle, { color: theme.text }]}>Heart Rate Zones</AppText>
                <AppText style={[styles.graphCardSubtitle, { color: subtextColor }]}>Weekly Average</AppText>
              </View>
            </View>
          </View>

          {/* AVG Heart Rate Zone */}
          <View style={styles.avgHrZoneContainer}>
            <AppText style={[styles.avgHrZoneLabel, { color: '#9CA3AF' }]}>AVG HEART RATE ZONE</AppText>
            <AppText style={[styles.avgHrZoneValue, { color: '#F77115' }]}>{heartRateZonesData.avgBpm} BPM</AppText>
          </View>

          {/* Zone Progress Bar */}
          <View style={styles.zoneProgressContainer}>
            <View style={styles.zoneProgressBar}>
              {heartRateZonesData.zones.map((zone, index) => (
                <GradientSegment
                  key={index}
                  colors={zone.colors as [string, string]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[
                    styles.zoneSegment,
                    { flex: 1 },
                    index === heartRateZonesData.zones.length - 1 && {
                      borderTopRightRadius: moderateScale(4),
                      borderBottomRightRadius: moderateScale(4),
                    },
                  ]}
                />
              ))}
            </View>
            {/* Slider Indicator */}
            <View style={[styles.zoneSlider, { left: `${heartRateZonesData.sliderPosition}%` }]}>
              <View style={styles.zoneSliderThumb} />
            </View>
          </View>

          {/* Zone Labels */}
          <View style={styles.zoneLabelsRow}>
            {heartRateZonesData.zones.map((_, index) => (
              <AppText key={index} style={[styles.zoneLabel, { color: subtextColor }]}>Z{index + 1}</AppText>
            ))}
          </View>

          {/* Zone Details */}
          <View style={styles.zoneDetailsContainer}>
            {heartRateZonesData.zones.map((zone, index) => {
              const isSelected = selectedZoneIndex === index;
              return (
                <TouchableOpacity
                  key={index}
                  onPress={() => setSelectedZoneIndex(index)}
                  activeOpacity={0.7}
                  style={[
                    styles.zoneDetailRow,
                    isSelected && styles.zoneDetailRowSelected,
                  ]}
                >
                  <View style={[styles.zoneIndicator, { backgroundColor: zone.indicatorColor }]} />
                  <View style={styles.zoneDetailText}>
                    <AppText style={[styles.zoneDetailTitle, { color: theme.text }]}>{zone.name}</AppText>
                    <AppText style={[styles.zoneDetailSubtitle, { color: subtextColor }]}>{zone.range}</AppText>
                  </View>
                  <View style={styles.zoneDetailValues}>
                    <AppText style={[styles.zoneDetailTime, { color: isSelected ? zone.indicatorColor : theme.text }]}>{zone.time}</AppText>
                    <AppText style={[styles.zoneDetailPercent, { color: isSelected ? zone.indicatorColor : subtextColor }]}>{zone.percent}</AppText>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Total Active Time */}
          <View style={styles.totalActiveTimeRow}>
            <AppText style={[styles.totalActiveLabel, { color: subtextColor }]}>Total Active Time</AppText>
            <AppText style={[styles.totalActiveValue, { color: theme.text }]}>{heartRateZonesData.totalActiveTime}</AppText>
          </View>
        </GradientBox>

        {/* Recommendations Section */}
        <View style={styles.recommendationsSection}>
          <AppText style={[styles.recommendationsTitle, { color: theme.text }]}>Recommendations</AppText>

          {/* Recommendation 1 - Prioritize Sleep */}
          <GradientBox
            colors={isDarkMode ? ['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)'] : ['#F1F5F9', '#E2E8F0']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.recommendationCard, isDarkMode ? styles.darkBorder : styles.lightShadow]}>
            <View style={[styles.recommendationIcon, { backgroundColor: '#05966933' }]}>
              <BedSleep />
            </View>
            <View style={styles.recommendationContent}>
              <AppText style={[styles.recommendationCardTitle, { color: theme.text }]}>Prioritize Sleep</AppText>
              <AppText style={[styles.recommendationCardSubtitle, { color: subtextColor }]}>Aim for 8 hours tonight to boost recovery</AppText>
            </View>
          </GradientBox>

          {/* Recommendation 2 - Stay Hydrated */}
          <GradientBox
            colors={isDarkMode ? ['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)'] : ['#F1F5F9', '#E2E8F0']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.recommendationCard, isDarkMode ? styles.darkBorder : styles.lightShadow]}
          >
            <View style={[styles.recommendationIcon, { backgroundColor: '#2563EB33' }]}>
              <StayProgess />
            </View>
            <View style={styles.recommendationContent}>
              <AppText style={[styles.recommendationCardTitle, { color: theme.text }]}>Stay Hydrated</AppText>
              <AppText style={[styles.recommendationCardSubtitle, { color: subtextColor }]}>Drink 2.5L of water throughout the day</AppText>
            </View>
          </GradientBox>

          {/* Recommendation 3 - Active Recovery */}
          <GradientBox
            colors={isDarkMode ? ['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)'] : ['#F1F5F9', '#E2E8F0']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.recommendationCard, isDarkMode ? styles.darkBorder : styles.lightShadow]}
          >
            <View style={[styles.recommendationIcon, { backgroundColor: '#9333EA33' }]}>
              <ActivityRecovery />
            </View>
            <View style={styles.recommendationContent}>
              <AppText style={[styles.recommendationCardTitle, { color: theme.text }]}>Active Recovery</AppText>
              <AppText style={[styles.recommendationCardSubtitle, { color: subtextColor }]}>Light yoga or stretching for 20 minutes</AppText>
            </View>
          </GradientBox>
        </View>
      </ScrollView>
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: moderateScale(10),
    paddingHorizontal: moderateScale(20),
    position: 'relative',
    marginBottom: moderateScale(10),
  },
  healthIconContainer: {
    position: 'absolute',
    left: moderateScale(20),
  },
  titleTextContainer: {
    alignItems: 'center',
  },
  title: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.DrukWideBold,
    textAlign: 'center',
    marginTop: Platform.OS === 'ios' ? moderateScale(10) : moderateScale(0),
    letterSpacing: 1,
  },
  rightIconContainer: {
    position: 'absolute',
    right: moderateScale(20),
  },
  dateRangeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: moderateScale(20),
    gap: moderateScale(12),
  },
  dateRangeText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.SyneBold,
  },
  periodSelectorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    width: '100%',
    marginTop: moderateScale(5),
    borderRadius: moderateScale(24),
    paddingVertical: moderateScale(5),
    paddingHorizontal: moderateScale(10),
  },
  darkBorder: {
    borderWidth: 1,
    borderColor: 'rgba(31, 41, 55, 0.80)',
  },
  statusIndicatorsCard: {
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(8),
    paddingHorizontal: moderateScale(12),
    marginTop: moderateScale(10),
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(8),
  },
  statusIndicatorsRow: {
    flexDirection: 'row',
    gap: moderateScale(40),
    marginBottom: moderateScale(12),
  },
  statusIndicators: {
    flexDirection: 'row',
    marginTop: moderateScale(12),
    gap: moderateScale(14),
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: moderateScale(4),
    marginRight: moderateScale(6),
  },
  statusText: {
    fontFamily: 'Inter',
    fontSize: moderateScale(14),
  },
  lastMealText: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(11),
    marginTop: moderateScale(6),
  },
  activitySection: {
    marginHorizontal: moderateScale(16),
    marginTop: moderateScale(40),
  },
  poperpadding: {
    paddingHorizontal: moderateScale(21),
    paddingBottom:10,
  },
  periodButton: {
    flex: 1,
    paddingVertical: moderateScale(10),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: moderateScale(8),
    height: moderateScale(42),
  },
  periodText: {
    fontSize: moderateScale(15),
    fontFamily: Fonts.OutfitSemiBold,
  },
  calendarButton: {
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(14),
    borderRadius: moderateScale(8),
    marginLeft: moderateScale(4),
    height: moderateScale(42),
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingHorizontal: moderateScale(20),
    paddingTop: moderateScale(10),
    paddingBottom: moderateScale(100),
  },
  calendarOverlay: {
    paddingHorizontal: moderateScale(20),
    paddingTop: 5,
    marginBottom:15,
  },
  calendarHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: moderateScale(16),
    paddingHorizontal: moderateScale(16),
    gap: moderateScale(12),
  },
  calendarCloseButtonInline: {
    position: 'absolute',
    right: moderateScale(16),
    top: moderateScale(5),
    padding: moderateScale(4),
  },
  calendarModalContainer: {
    width: '100%',
    borderRadius: moderateScale(24),
    overflow: 'hidden',
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: moderateScale(16),
    paddingHorizontal: moderateScale(16),
  },
  calendarMonthText: {
    flex: 1,
    textAlign: 'center',
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitSemiBold,
  },
  calendarCloseButton: {
    padding: moderateScale(4),
    position: 'absolute',
    right: moderateScale(20),
    top: moderateScale(5),
  },
  daysOfWeekContainer: {
    flexDirection: 'row',
    paddingHorizontal: moderateScale(8),
    paddingBottom: moderateScale(8),
  },
  dayOfWeekCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: moderateScale(8),
  },
  dayOfWeekText: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.SyneBold,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: moderateScale(8),
    paddingBottom: 0,
  },
  calendarDayCell: {
    width: '14.28%',
    height: moderateScale(40),
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedDayCell: {
    backgroundColor: '#3B82F6',
    borderRadius: moderateScale(20),
  },
  calendarDayText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.SyneBold,
  },
  selectedDayText: {
    color: Colors.white,
  },
  contentPlaceholder: {
    borderRadius: moderateScale(16),
    padding: moderateScale(40),
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
  },
  // Vitals Section Styles
  vitalsSection: {
    borderRadius: moderateScale(20),
    padding: moderateScale(16),
    borderWidth: 1,
    borderColor: 'rgba(31, 41, 55, 0.80)',
    paddingBottom: moderateScale(10),
  },
  vitalsSectionLight: {
    borderColor: 'rgba(0, 0, 0, 0.08)',
  },
  heartRateCard: {
    flexDirection: 'row',
    borderRadius: moderateScale(16),
    padding: moderateScale(16),
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.20)',
    marginBottom: moderateScale(16),
    marginTop: moderateScale(10),
  },
  heartRateLeft: {
    flex: 1,

  },
  heartRateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(12),
  },
  heartIconBg: {
    width: moderateScale(28),
    height: moderateScale(28),
    borderRadius: moderateScale(8),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: moderateScale(8),
  },
  heartRateTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heartRateLabel: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitSemiBold,
    marginRight: moderateScale(8),
  },
  heartRateLiveContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    paddingHorizontal: moderateScale(6),
    paddingVertical: moderateScale(2),
    borderRadius: moderateScale(4),
  },
  heartRateDot: {
    width: moderateScale(6),
    height: moderateScale(6),
    borderRadius: moderateScale(3),
    backgroundColor: '#EF4444',
    marginRight: moderateScale(4),
  },
  heartRateLiveText: {
    fontSize: moderateScale(10),
    fontFamily: Fonts.OutfitBold,
    color: '#EF4444',
  },
  heartRateGraph: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: moderateScale(60),
    gap: moderateScale(4),
  },
  heartRateBar: {
    width: moderateScale(8),
    borderRadius: moderateScale(4),
  },
  heartRateRight: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: moderateScale(16),
  },
  heartRateValue: {
    fontSize: moderateScale(36),
    fontFamily: Fonts.OutfitBold,
  },
  heartRateUnit: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitMedium,
  },
  vitalsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  vitalCard: {
    width: '48%',
    borderRadius: moderateScale(12),
    padding: moderateScale(12),
    marginBottom: moderateScale(10),
  },
  vitalCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(8),
  },
  vitalIconBg: {
    width: moderateScale(24),
    height: moderateScale(24),
    borderRadius: moderateScale(6),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: moderateScale(8),
  },
  vitalLabel: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitMedium,
  },
  vitalValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: moderateScale(4),
  },
  vitalValue: {
    fontSize: moderateScale(24),
    fontFamily: Fonts.OutfitBold,
    marginRight: moderateScale(4),
  },
  vitalUnit: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitMedium,
  },
  vitalChange: {
    fontSize: moderateScale(10),
    fontFamily: Fonts.OutfitMedium,
  },
  // Graph Card Styles
  graphCard: {
    borderRadius: moderateScale(20),
    padding: moderateScale(21),
    marginBottom: moderateScale(16),
  },
  graphCardDarkBorder: {
    borderWidth: 1,
    borderColor: 'rgba(31, 41, 55, 0.80)',
  },
  lightShadow: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  graphCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: moderateScale(16),
  },
  graphCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  graphIconBg: {
    width: moderateScale(44),
    height: moderateScale(44),
    borderRadius: moderateScale(12),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: moderateScale(12),
  },
  graphCardTitle: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.InterBold,
  },
  graphCardSubtitle: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.InterMidum,
    marginTop: moderateScale(2),
  },
  graphCardRight: {
    alignItems: 'flex-end',
  },
  graphCardValue: {
    fontSize: moderateScale(20),
    fontFamily: Fonts.InterBold,
  },
  graphCardValueTwo: {
    fontSize: moderateScale(20),
    fontFamily: Fonts.InterBold,
  },
  graphCardUnit: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.InterBold,
  },
  graphCardChangeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: moderateScale(2),
  },
  graphCardChange: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.InterMidum,
  },
  chartStyle: {
    marginLeft: moderateScale(-8),
    marginTop: moderateScale(10),
    backgroundColor: 'transparent',
    marginRight: moderateScale(20),
  },
  chartContainer: {
    backgroundColor: 'transparent',
    overflow: 'visible',
    marginHorizontal: moderateScale(-10),
    paddingRight: moderateScale(10),
  },
  // Training Load Stats Styles
  trainingStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: moderateScale(16),
    paddingTop: moderateScale(0),
    paddingLeft: moderateScale(40),
    paddingRight: moderateScale(20),
  },
  trainingStat: {
    // alignItems: 'center',
    // justifyContent:'center',
    // flex: 1,
  },
  trainingStatLabel: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.InterMidum,
    marginBottom: moderateScale(4),
  },
  trainingStatValue: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.InterBold,
    textAlign: 'left',
  },
  // Active Days Styles
  barChartContainer: {
    backgroundColor: 'transparent',
    overflow: 'hidden',
    marginHorizontal: moderateScale(-10),
    marginTop: moderateScale(10),
  },
  barChartStyle: {
    marginLeft: moderateScale(-40),
    backgroundColor: 'transparent',
  },
  activeStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: moderateScale(16),
    paddingTop: moderateScale(16),
    borderTopWidth: 1,
    borderTopColor: 'rgba(55, 65, 81, 0.3)',
  },
  activeStat: {
    flex: 1,
    alignItems: 'center',
  },
  activeStatBorder: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderLeftColor: 'rgba(55, 65, 81, 0.3)',
    borderRightColor: 'rgba(55, 65, 81, 0.3)',
  },
  activeStatLabel: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.InterMidum,
    marginBottom: moderateScale(4),
  },
  activeStatValue: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.InterBold,
  },
  // Heart Rate Recovery Styles
  hrrHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: moderateScale(16),
  },
  hrrBadge: {
    borderWidth: 2,
    borderColor: '#34D399',
    width: moderateScale(55),
    height: moderateScale(55),
    borderRadius: moderateScale(27.5),
    justifyContent: 'center',
    alignItems: 'center',
  },
  hrrBadgeText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.InterBold,
    color: '#34D399',
  },
  hrrStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: moderateScale(16),
    paddingTop: moderateScale(16),
    borderTopWidth: 1,
    borderTopColor: 'rgba(55, 65, 81, 0.3)',
  },
  hrrStat: {
    flex: 1,
    alignItems: 'center',
  },
  hrrStatBorder: {
    borderLeftWidth: 1,
    borderLeftColor: 'rgba(55, 65, 81, 0.3)',
  },
  hrrStatBorderLeft: {
    borderLeftWidth: 1,
    borderLeftColor: 'rgba(55, 65, 81, 0.3)',
  },
  hrrStatLabel: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.InterMidum,
    marginBottom: moderateScale(0),
  },
  hrrStatValue: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.InterBold,
  },
  // Heart Rate Zones Styles
  avgHrZoneContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: moderateScale(16),
  },
  avgHrZoneLabel: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.InterMidum,
    letterSpacing: 0.5,
  },
  avgHrZoneValue: {
    fontSize: moderateScale(24),
    fontFamily: Fonts.InterBold,
  },
  zoneProgressContainer: {
    position: 'relative',
    marginBottom: moderateScale(8),
  },
  zoneProgressBar: {
    flexDirection: 'row',
    height: moderateScale(12),
    borderRadius: moderateScale(6),
    overflow: 'hidden',
  },
  zoneSegment: {
    height: '100%',
  },
  zoneSlider: {
    position: 'absolute',
    top: moderateScale(-4),
    marginLeft: moderateScale(-10),
  },
  zoneSliderThumb: {
    width: moderateScale(16),
    height: moderateScale(16),
    borderRadius: moderateScale(10),
    top:2,
    // backgroundColor: '#FFFFFF',
    borderWidth: 3,
    borderColor: Colors.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  zoneLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(8),
    marginBottom: moderateScale(20),
  },
  zoneLabel: {
    fontSize: moderateScale(11),
    fontFamily: Fonts.InterMidum,
  },
  zoneDetailsContainer: {
    marginTop: moderateScale(8),
  },
  zoneDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(12),
    marginHorizontal: moderateScale(-12),
    borderRadius: moderateScale(12),
  },
  zoneDetailRowSelected: {
    backgroundColor: 'rgba(249, 115, 22, 0.05)',
  },
  zoneIndicator: {
    width: moderateScale(4),
    height: moderateScale(40),
    borderRadius: moderateScale(2),
    marginRight: moderateScale(12),
  },
  zoneDetailText: {
    flex: 1,
  },
  zoneDetailTitle: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.InterBold,
    marginBottom: moderateScale(2),
  },
  zoneDetailSubtitle: {
    fontSize: moderateScale(11),
    fontFamily: Fonts.InterMidum,
  },
  zoneDetailValues: {
    alignItems: 'flex-end',
  },
  zoneDetailTime: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.InterBold,
  },
  zoneDetailPercent: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.InterMidum,
  },
  totalActiveTimeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: moderateScale(16),
    paddingTop: moderateScale(16),
    borderTopWidth: 1,
    borderTopColor: 'rgba(55, 65, 81, 0.3)',
  },
  totalActiveLabel: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.InterMidum,
  },
  totalActiveValue: {
    fontSize: moderateScale(24),
    fontFamily: Fonts.InterBold,
  },
  // Recommendations Styles
  recommendationsSection: {
    marginTop: moderateScale(24),
    marginBottom: moderateScale(20),
  },
  recommendationsTitle: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.InterBold,
    marginBottom: moderateScale(16),
  },
  recommendationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: moderateScale(16),
    borderRadius: moderateScale(16),
    marginBottom: moderateScale(12),
  },
  recommendationIcon: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(10),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: moderateScale(12),
  },
  recommendationContent: {
    flex: 1,
  },
  recommendationCardTitle: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.InterBold,
    marginBottom: moderateScale(2),
  },
  recommendationCardSubtitle: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.InterMidum,
  },
});
