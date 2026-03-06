import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  StatusBar,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { AppIcons, AppText, AppView } from '@components/shared';
import { Colors, Fonts } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import LinearGradient from 'react-native-linear-gradient';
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
  ArrowBottom,
} from '@svgs/index';
import MentalHealthHeaderBar from '@components/custom/MentalHealthHeaderBar';
import { useNavigation } from '@react-navigation/native';

type TimePeriod = '7D' | '4W' | '3M' | '6M' | '12M';

interface CalendarDay {
  day: number;
  isCurrentMonth: boolean;
  isSelected?: boolean;
}

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// ============ COLOR CONSTANTS ============
const VITALS_COLORS = {
  // Background Colors
  background: {
    cardLight: '#F1F5F9',
    cardLightSecondary: '#E2E8F0',
    cardDark: 'rgba(31, 41, 55, 0.80)',
    cardDarkSecondary: 'rgba(17, 24, 39, 0.80)',
    cardDarkSolid: 'rgba(45, 56, 70, 0.50)',
    calendarLight: '#F8FAFC',
    calendarDark: '#1A2332',
    calendarHeaderLight: '#F1F5F9',
    calendarHeaderDark: '#1F2937',
    periodDark: '#1F2937',
    activePeriodLight: '#3B82F6',
    activePeriodDark: '#070910',
    selectedDay: '#3B82F6',
  },

  // Text Colors
  text: {
    primary: '#1F2937',
    secondary: '#6B7280',
    secondaryDark: '#9CA3AF',
    dayLight: '#374151',
    dayDark: '#E5E7EB',
  },

  // Border Colors
  border: {
    dark: 'rgba(31, 41, 55, 0.80)',
    light: '#E5E7EB',
    lightSecondary: '#E2E8F0',
  },

  // Heart Rate Colors
  heartRate: {
    primary: '#EF4444',
    cardBorder: 'rgba(239, 68, 68, 0.20)',
    cardBorderLight: 'rgba(239, 68, 68, 0.15)',
    cardGradientDark: ['rgba(239, 68, 68, 0.10)', 'rgba(236, 72, 153, 0.10)'],
    cardGradientLight: ['rgba(239, 68, 68, 0.08)', 'rgba(236, 72, 153, 0.08)'],
    barGradient: ['#EF4444', 'rgba(239, 68, 68, 0.30)'],
    liveBg: 'rgba(239, 68, 68, 0.15)',
  },

  // Status Colors
  status: {
    active: '#34D399',
    lastReading: '#9CA3AF',
  },

  // Plus Vitals Icon
  plusVitals: {
    dark: 'rgba(255, 255, 255, 0.2)',
  },

  // Navigation Colors
  navigation: {
    arrow: '#CA3C3D',
  },

  // Vitals Section Icon Backgrounds
  vitalsIcon: {
    heart: 'rgba(239, 68, 68, 0.15)',
    hrv: 'rgba(168, 85, 247, 0.15)',
    respiratory: 'rgba(34, 197, 94, 0.15)',
    spo2: 'rgba(59, 130, 246, 0.15)',
    bodyTemp: 'rgba(249, 115, 22, 0.15)',
    vo2max: 'rgba(20, 184, 166, 0.15)',
  },
};

// Legacy constants for backward compatibility
const GRADIENT_COLORS = {
  vitalsSectionBg1: VITALS_COLORS.background.cardLight,
  vitalsSectionBg2: VITALS_COLORS.background.cardLightSecondary,
};

const ICON_BG_COLORS = {
  Heartcolor: VITALS_COLORS.vitalsIcon.heart,
  vitalColor1: VITALS_COLORS.vitalsIcon.heart,
  vitalColor2: VITALS_COLORS.vitalsIcon.hrv,
  vitalColor3: VITALS_COLORS.vitalsIcon.respiratory,
  vitalColor4: VITALS_COLORS.vitalsIcon.spo2,
  vitalColor5: VITALS_COLORS.vitalsIcon.bodyTemp,
  vitalColor6: VITALS_COLORS.vitalsIcon.vo2max,
};

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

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

export default function VitalsScreen() {
  const { theme, mode } = useTheme();
  const insets = useSafeAreaInsets();
  const isDarkMode = mode === 'dark';
const navigation = useNavigation<any>();
  // State for date selection
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('7D');
  const [showCalendar, setShowCalendar] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date(2025, 8, 9)); // Sept 9, 2025
  const [calendarMonth, setCalendarMonth] = useState(new Date(2025, 8, 1)); // Sept 2025
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // Theme-aware colors matching BiometricsTabScreen
  const cardBg = mode === 'light' ? '#F1F5F9' : 'rgba(31, 41, 55, 0.80)';
  const textColor = mode === 'light' ? '#1F2937' : Colors.white;
  const subtextColor = mode === 'light' ? '#6B7280' : '#6B7280';
  const periodBg = mode === 'light' ? '#E2E8F0' : '#1F2937';
  const activePeriodBg = mode === 'light' ? '#CBD5E1' : '#374151';
  const activePeriodText = mode === 'light' ? '#1F2937' : Colors.white;
  const calendarButtonBg = mode === 'light' ? '#CBD5E1' : '#374151';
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

  const VitalsSection = () => (
    <GradientCard
      colors={isDarkMode ? [VITALS_COLORS.background.cardDark, VITALS_COLORS.background.cardDarkSecondary] : [GRADIENT_COLORS.vitalsSectionBg1, GRADIENT_COLORS.vitalsSectionBg2]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={[styles.vitalsSection, !isDarkMode && styles.vitalsSectionLight]}
      contentStyle={styles.vitalsSectionContent}
    >
      {/* Heart Rate Card */}
      <GradientCard
        colors={isDarkMode ? VITALS_COLORS.heartRate.cardGradientDark : VITALS_COLORS.heartRate.cardGradientLight}
        style={[styles.heartRateCard, !isDarkMode && { borderColor: VITALS_COLORS.heartRate.cardBorderLight }]}
        contentStyle={styles.heartRateCardContent}
      >
        <View style={styles.heartRateLeft}>
          <View style={styles.heartRateHeader}>
            <View style={[styles.heartIconBg, { backgroundColor: ICON_BG_COLORS.Heartcolor }]}>
              <Hertone width={moderateScale(14)} height={moderateScale(14)} />
            </View>
            <View style={styles.heartRateTitleContainer}>
              <AppText style={[styles.heartRateLabel, { color: theme.heartrate }]}>Heart Rate</AppText>
              <View style={styles.heartRateLiveContainer}>
                <View style={styles.heartRateDot} />
                <AppText style={styles.heartRateLiveText}>LIVE</AppText>
              </View>
            </View>
          </View>
          <View style={styles.heartRateGraph}>
            {[30, 45, 35, 50, 75, 40, 55, 50, 65, 60].map((height, index) => (
              <View
                key={index}
                style={[styles.heartRateBarWrapper, { height: moderateScale(height * 0.8) }]}
              >
                <LinearGradient
                  colors={VITALS_COLORS.heartRate.barGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={StyleSheet.absoluteFillObject}
                />
              </View>
            ))}
          </View>
        </View>
        <View style={styles.heartRateRight}>
          <AppText style={[styles.heartRateValue, { color: theme.text }]}>72</AppText>
          <AppText style={[styles.heartRateUnit, { color: subtextColor }]}>BPM</AppText>
        </View>
      </GradientCard>

      {/* Vitals Grid */}
      <View style={styles.vitalsGrid}>
        <View style={[styles.vitalCard, { backgroundColor: isDarkMode ? VITALS_COLORS.background.cardDarkSolid : theme.homeSubBg }]}>
          <View style={styles.vitalCardHeader}>
            <View style={[styles.vitalIconBg, { backgroundColor: ICON_BG_COLORS.vitalColor1 }]}>
              <Hertone />
            </View>
            <AppText style={[styles.vitalLabel, { color: theme.heartrate }]}>RHR</AppText>
          </View>
          <View style={styles.vitalValueRow}>
            <AppText style={[styles.vitalValue, { color: theme.text }]}>58</AppText>
            <AppText style={[styles.vitalUnit, { color: subtextColor }]}>BPM</AppText>
          </View>
          <AppText style={[styles.vitalChange, { color: Colors.tertiary88 }]}><ArrowTop /> +1 BPM  <AppText style={{ color: subtextColor }}>24hr change</AppText></AppText>
        </View>

        <View style={[styles.vitalCard, { backgroundColor: isDarkMode ? VITALS_COLORS.background.cardDarkSolid : theme.homeSubBg }]}>
          <View style={styles.vitalCardHeader}>
            <View style={[styles.vitalIconBg, { backgroundColor: ICON_BG_COLORS.vitalColor2 }]}>
              <Hrvsvgline />
            </View>
            <AppText style={[styles.vitalLabel, { color: theme.heartrate }]}>HRV</AppText>
          </View>
          <View style={styles.vitalValueRow}>
            <AppText style={[styles.vitalValue, { color: theme.text }]}>64</AppText>
            <AppText style={[styles.vitalUnit, { color: subtextColor }]}>MS</AppText>
          </View>
          <AppText style={[styles.vitalChange, { color: Colors.danger88 }]}><ArrowBottom /> -0.5 MS  <AppText style={{ color: subtextColor }}>24hr change</AppText></AppText>
        </View>

        <View style={[styles.vitalCard, { backgroundColor: isDarkMode ? VITALS_COLORS.background.cardDarkSolid : theme.homeSubBg }]}>
          <View style={styles.vitalCardHeader}>
            <View style={[styles.vitalIconBg, { backgroundColor: ICON_BG_COLORS.vitalColor3 }]}>
              <RespiratorySvg />
            </View>
            <AppText style={[styles.vitalLabel, { color: theme.heartrate }]}>Respiratory</AppText>
          </View>
          <View style={styles.vitalValueRow}>
            <AppText style={[styles.vitalValue, { color: theme.text }]}>16</AppText>
            <AppText style={[styles.vitalUnit, { color: subtextColor }]}>BPM</AppText>
          </View>
          <AppText style={[styles.vitalChange, { color: Colors.danger88 }]}><ArrowBottom /> -2 BPM  <AppText style={{ color: subtextColor }}>24hr change</AppText></AppText>
        </View>

        <View style={[styles.vitalCard, { backgroundColor: isDarkMode ? VITALS_COLORS.background.cardDarkSolid : theme.homeSubBg }]}>
          <View style={styles.vitalCardHeader}>
            <View style={[styles.vitalIconBg, { backgroundColor: ICON_BG_COLORS.vitalColor4 }]}>
              <SpoSvg />
            </View>
            <AppText style={[styles.vitalLabel, { color: theme.heartrate }]}>SpO₂</AppText>
          </View>
          <View style={styles.vitalValueRow}>
            <AppText style={[styles.vitalValue, { color: theme.text }]}>98</AppText>
            <AppText style={[styles.vitalUnit, { color: subtextColor }]}>%</AppText>
          </View>
          <AppText style={[styles.vitalChange, { color: Colors.tertiary88 }]}><ArrowTop /> +1%  <AppText style={{ color: subtextColor }}>24hr change</AppText></AppText>
        </View>

        <View style={[styles.vitalCard, { backgroundColor: isDarkMode ? VITALS_COLORS.background.cardDarkSolid : theme.homeSubBg }]}>
          <View style={styles.vitalCardHeader}>
            <View style={[styles.vitalIconBg, { backgroundColor: ICON_BG_COLORS.vitalColor5 }]}>
              <BodyTempSvg />
            </View>
            <AppText style={[styles.vitalLabel, { color: theme.heartrate }]}>Body Temp</AppText>
          </View>
          <View style={styles.vitalValueRow}>
            <AppText style={[styles.vitalValue, { color: theme.text }]}>96</AppText>
            <AppText style={[styles.vitalUnit, { color: subtextColor }]}>°F</AppText>
          </View>
          <AppText style={[styles.vitalChange, { color: Colors.tertiary88 }]}><ArrowTop /> +1°F  <AppText style={{ color: subtextColor }}>24hr change</AppText></AppText>
        </View>

        <View style={[styles.vitalCard, { backgroundColor: isDarkMode ? VITALS_COLORS.background.cardDarkSolid : theme.homeSubBg }]}>
          <View style={styles.vitalCardHeader}>
            <View style={[styles.vitalIconBg, { backgroundColor: ICON_BG_COLORS.vitalColor6 }]}>
              <VOmaxSvg />
            </View>
            <AppText style={[styles.vitalLabel, { color: theme.text }]}>VO₂max</AppText>
          </View>
          <View style={styles.vitalValueRow}>
            <AppText style={[styles.vitalValue, { color: theme.text }]}>42</AppText>
            <AppText style={[styles.vitalUnit, { color: subtextColor }]}>mL/kg/min</AppText>
          </View>
          <AppText style={[styles.vitalChange, { color: Colors.tertiary88 }]}><ArrowTop /> +2  <AppText style={{ color: subtextColor }}>24hr change</AppText></AppText>
        </View>
      </View>
      <View style={[styles.statusIndicatorsCard, { backgroundColor: theme.Lastreading }]}>
        <View style={[styles.statusDot, { backgroundColor: VITALS_COLORS.status.active }]} />
        <AppText style={[styles.statusText, { color: VITALS_COLORS.status.lastReading }]}>Last reading • 6:42 AM</AppText>
      </View>
    </GradientCard>
  );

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
      <AppText style={[styles.title, { color: theme.text }]}>Vitals</AppText>
      {/* Title with Icon */}
      <View style={styles.titleContainer}>
        <View style={styles.healthIconContainer}>
          <PlusVitalsSvg
            color={theme.text1}
            height={moderateScale(24)}
            width={moderateScale(24)}
          />
        </View>

        <View style={styles.rightIconContainer}>
          <AppIcons
            type={"FontAwesome"}
            name={"heartbeat"}
            color={theme.text1}
            size={30}
          />
        </View>
      </View>

      {/* Date Range Selector */}
      <View style={styles.dateRangeContainer}>
        <TouchableOpacity onPress={() => navigateWeek('prev')}>
          <AppIcons name="arrow-left" type="Feather" size={20} color={'#CA3C3D'} />
        </TouchableOpacity>
        <AppText style={[styles.dateRangeText, { color: mode === 'light' ? textColor : Colors.white }]}>
          {getWeekRange(currentDate)}
        </AppText>
        <TouchableOpacity onPress={() => navigateWeek('next')}>
          <AppIcons name="arrow-right" type="Feather" size={20} color={Colors.redbutton} />
        </TouchableOpacity>
      </View>

      {/* Time Period Selector */}
      {mode === 'dark' ? (
        <View style={styles.poperpadding}>
          <View style={[styles.periodSelectorContainer, styles.darkBorder]}>
            <LinearGradient
              colors={['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFillObject}
            />
            {timePeriods.map((period) => (
              <TouchableOpacity
                key={period}
                onPress={() => {
                  setSelectedPeriod(period);
                  setShowCalendar(false);
                }}
                style={[
                  styles.periodButton,
                  selectedPeriod === period && !showCalendar && { backgroundColor: activePeriodBg },
                ]}
              >
                <AppText
                  style={[
                    styles.periodText,
                    { color: selectedPeriod === period && !showCalendar ? activePeriodText : subtextColor },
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
          </View>
        </View>
      ) : (
        <View style={styles.poperpadding}>
          <View style={[styles.periodSelectorContainer, { backgroundColor: periodBg }]}>
            {timePeriods.map((period) => (
              <TouchableOpacity
                key={period}
                onPress={() => {
                  setSelectedPeriod(period);
                  setShowCalendar(false);
                }}
                style={[
                  styles.periodButton,
                  selectedPeriod === period && !showCalendar && { backgroundColor: activePeriodBg },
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
        </View>
      )}

      {/* Calendar Overlay */}
      {showCalendar && (
        <View style={styles.calendarOverlay}>
          {mode === 'dark' ? (
            <View style={[styles.calendarModalContainer, styles.darkBorder]}>
              <LinearGradient
                colors={['rgba(31, 41, 55, 0.95)', 'rgba(17, 24, 39, 0.95)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFillObject}
              />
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
            </View>
          ) : (
            <View style={[styles.calendarModalContainer, { backgroundColor: calendarBg }]}>
              <View style={styles.calendarHeaderRow}>
                <TouchableOpacity onPress={() => navigateMonth('prev')}>
                  <AppIcons name="arrow-left" type="Feather" size={20} color={'#CA3C3D'} />
                </TouchableOpacity>
                <AppText style={[styles.dateRangeText, { color: textColor }]}>
                  {MONTHS[calendarMonth.getMonth()].substring(0, 4)} {calendarMonth.getFullYear()}
                </AppText>
                <TouchableOpacity onPress={() => navigateMonth('next')}>
                  <AppIcons name="arrow-right" type="Feather" size={20} color={Colors.redbutton} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setShowCalendar(false)}
                  style={styles.calendarCloseButtonInline}
                >
                  <AppIcons name="chevron-up" type="Entypo" size={20} color={subtextColor} />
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
        contentContainerStyle={[
          styles.scrollContent,

        ]}
      >
        <VitalsSection />
      </ScrollView>
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradientCardWrapper: {
    overflow: 'hidden',
  },
  vitalsSectionContent: {
    padding: moderateScale(16),
    paddingBottom: moderateScale(10),
  },
  heartRateCardContent: {
    flexDirection: 'row',
    padding: moderateScale(16),
  },
  heartRateBarWrapper: {
    width: moderateScale(8),
    borderRadius: moderateScale(4),
    overflow: 'hidden',
  },
  darkBorder: {
    borderWidth: 1,
    borderColor: 'rgba(31, 41, 55, 0.80)',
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
    fontFamily: Fonts.SyneMedium,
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
    overflow: 'hidden',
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
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitMedium,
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
    backgroundColor: VITALS_COLORS.background.selectedDay,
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
    borderWidth: 1,
    borderColor: 'rgba(31, 41, 55, 0.80)',
  },
  vitalsSectionLight: {
    borderColor: VITALS_COLORS.border.light,
  },
  heartRateCard: {
    borderRadius: moderateScale(16),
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
    backgroundColor: VITALS_COLORS.heartRate.liveBg,
    paddingHorizontal: moderateScale(6),
    paddingVertical: moderateScale(2),
    borderRadius: moderateScale(4),
  },
  heartRateDot: {
    width: moderateScale(6),
    height: moderateScale(6),
    borderRadius: moderateScale(3),
    backgroundColor: VITALS_COLORS.heartRate.primary,
    marginRight: moderateScale(4),
  },
  heartRateLiveText: {
    fontSize: moderateScale(10),
    fontFamily: Fonts.OutfitBold,
    color: VITALS_COLORS.heartRate.primary,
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
});
