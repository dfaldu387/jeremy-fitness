import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  FlatList,
  Modal,
  Platform,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { AppIcons, AppText, AppView } from '@components/shared';
import { Colors, Fonts, screenHeight, screenWidth } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import { LineChart } from 'react-native-chart-kit';
import images from '@images/index';
import { useNavigation } from '@react-navigation/native';
import {
  WeightScale, FitnessDashBoardsv, MoonsNewSvg, HeartSvgNew, HrvHeart, Hrvsvgline, Hertone, FuelSvg, TrainingLoadSvg, FeelingSvg, Starsvg, StartButtonSvgs, EnergyRound, Heartbpmsvg, RespiratorySvg, SpoSvg, BodyTempSvg, VOmaxSvg, ArrowTop, ArrowBottom,
  ClockSvg, ActiveCalories, GoalSvg, RecommendSvg, RecommendSvg2, YogaSvg1, Yogaflowsvg, ResistanceSvg, MorningRun, Yogaflow,
  GymIcon,
  Dumbbell
} from '@svgs/index';
import LinearGradient from 'react-native-linear-gradient';
import FitnessToolsHeader from '@components/custom/FitnessToolsHeader';

// Gradient Card Component - Uses absolute positioning for iOS compatibility
const GradientCard = ({
  colors,
  children,
  style,
  contentStyle,
  start = { x: 0, y: 0 },
  end = { x: 1, y: 1 },
  locations,
}: {
  colors: string[];
  children: React.ReactNode;
  style?: any;
  contentStyle?: any;
  start?: { x: number; y: number };
  end?: { x: number; y: number };
  locations?: number[];
}) => (
  <View style={[{ borderRadius: 16, overflow: 'hidden' }, style]}>
    <LinearGradient
      colors={colors}
      start={start}
      end={end}
      locations={locations}
      style={StyleSheet.absoluteFillObject}
    />
    <View style={contentStyle}>
      {children}
    </View>
  </View>
);

// Gradient Icon Component - For circular/rounded icon backgrounds
const GradientIcon = ({
  colors,
  children,
  size = 44,
  borderRadius,
  style,
}: {
  colors: string[];
  children: React.ReactNode;
  size?: number;
  borderRadius?: number;
  style?: any;
}) => (
  <View style={[{
    width: moderateScale(size),
    height: moderateScale(size),
    borderRadius: borderRadius ?? moderateScale(size / 2),
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  }, style]}>
    <LinearGradient
      colors={colors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={StyleSheet.absoluteFillObject}
    />
    {children}
  </View>
);

// Static Color Constants - Theme Aware
const getGradientColors = (isDark: boolean) => ({
  // Daily Check-In Card - Orange tint for both modes
  dailyCheckInBg1: isDark ? 'rgba(234, 88, 12, 0.2)' : 'rgba(255, 237, 213, 0.95)',
  dailyCheckInBg2: isDark ? 'rgba(217, 119, 6, 0.2)' : 'rgba(254, 243, 199, 0.95)',
  dailyCheckInIcon1: '#F97316',
  dailyCheckInIcon2: '#F59E0B',
  startCheckIn1: '#EA580C',
  startCheckIn2: '#D97706',

  // Energy Recovery Card - Light gray for light mode
  energyRecoveryBg1: isDark ? 'rgba(31, 41, 55, 0.8)' : '#FFFFFF',
  energyRecoveryBg2: isDark ? 'rgba(17, 24, 39, 0.8)' : '#F8FAFC',

  // Start Workout Button
  startWorkout1: '#10B981',
  startWorkout2: '#14B8A6',

  // Insights Card - Purple/pink tint for both modes
  insightsBg1: isDark ? 'rgba(147, 51, 234, 0.20)' : 'rgba(243, 232, 255, 0.95)',
  insightsBg2: isDark ? 'rgba(219, 39, 119, 0.20)' : 'rgba(252, 231, 243, 0.95)',
  insightsIcon1: '#A855F7',
  insightsIcon2: '#EC4899',

  // Program Cards - HIIT
  hiitGradient1: '#F97316',
  hiitGradient2: '#FB923C',
  hiitGradient3: '#FDBA74',

  // Program Cards - Yoga
  yogaGradient1: '#A5B4FC',
  yogaGradient2: '#C7D2FE',
  yogaGradient3: '#DDD6FE',

  // Program Content Background
  programContentBg: isDark ? 'rgba(31, 41, 55, 0.9)' : '#FFFFFF',

  // Key Driver Cards Background
  keyDriverBg: isDark ? Colors.gray17 : '#F8FAFC',

  // Vitals Section Background - Light gray for light mode
  vitalsSectionBg1: isDark ? 'rgba(31, 41, 55, 0.80)' : '#FFFFFF',
  vitalsSectionBg2: isDark ? 'rgba(17, 24, 39, 0.80)' : '#F8FAFC',

  // Activity Card Background - Light gray for light mode
  activityCardBg1: isDark ? 'rgba(31, 41, 55, 0.80)' : '#FFFFFF',
  activityCardBg2: isDark ? 'rgba(17, 24, 39, 0.80)' : '#F8FAFC',

  // Recent Card Background - Light gray for light mode
  recentCardBg1: isDark ? 'rgba(31, 41, 55, 0.80)' : '#FFFFFF',
  recentCardBg2: isDark ? 'rgba(17, 24, 39, 0.80)' : '#F8FAFC',

  // Status Indicator Background
  statusIndicatorBg: isDark ? 'rgba(31, 41, 55, 0.64)' : 'rgba(241, 245, 249, 0.95)',
});

const ICON_BG_COLORS = {
  // Key Driver Cards
  sleepQuality: 'rgba(139, 92, 246, 0.3)',
  restingHR: 'rgba(239, 68, 68, 0.3)',
  hrv: 'rgba(59, 130, 246, 0.3)',
  fuel: 'rgba(249, 115, 22, 0.3)',
  trainingLoad: 'rgba(59, 130, 246, 0.3)',
  feeling: 'rgba(249, 115, 22, 0.3)',
  KeyDrive1: 'rgba(168, 85, 247, 0.10)',
  KeyDrive2: 'rgba(239, 68, 68, 0.10)',
  KeyDrive3: 'rgba(16, 185, 129, 0.10)',
  KeyDrive4: 'rgba(214, 129, 0, 0.10)',
  KeyDrive5: 'rgba(6, 182, 212, 0.10)',
  KeyDrive6: 'rgba(255, 189, 78, 0.10)',

  // Vitals Section
  vitalRHR: 'rgba(239, 68, 68, 0.2)',
  Heartcolor: 'rgba(239, 68, 68, 0.20)',

  vitalHRV: 'rgba(168, 85, 247, 0.2)',
  vitalRespiratory: 'rgba(34, 197, 94, 0.2)',
  vitalSpO2: 'rgba(59, 130, 246, 0.2)',
  vitalBodyTemp: 'rgba(249, 115, 22, 0.2)',
  vitalVO2max: 'rgba(16, 185, 129, 0.2)',

  vitalColor1: 'rgba(248, 113, 113, 0.20)',
  vitalColor2: 'rgba(168, 85, 247, 0.20)',
  vitalColor3: 'rgba(6, 182, 212, 0.20)',
  vitalColor4: 'rgba(59, 130, 246, 0.20)',
  vitalColor5: 'rgba(245, 158, 11, 0.20)',
  vitalColor6: 'rgba(34, 211, 238, 0.20)',

  // Activity Section
  activeMinutes: 'rgba(245, 158, 11, 0.20)',
  steps: 'rgba(59, 130, 246, 0.20)',
  activeCalories: 'rgba(255, 107, 74, 0.20)',

  // Recent Workouts
  morningRun: 'rgba(16, 185, 129, 0.2)',
  resistanceTraining: 'rgba(249, 115, 22, 0.2)',
  yogaFlow: 'rgba(168, 85, 247, 0.2)',
};

const BADGE_COLORS = {
  scoreBadgeBg: '#10B98133',
  scoreBadgeBorder: '#10B9814D',
  goIntenseBg: 'rgba(16, 185, 129, 0.15)',
};

// Fixed text color for dark backgrounds (always white)
const DARK_BG_TEXT = Colors.white;
const DARK_BG_SUBTEXT = 'rgba(255, 255, 255, 0.7)';

const foodData = [
  {
    id: '1',
    name: 'HIIT - 30 min Upper Body',
    weight: '411 Kcal Burned',
    calories: '22-01-2024',
    image: images.foodImage,
  },
];

export default function FitnessDashboard() {
  const { theme, mode } = useTheme();
  const isDarkMode = mode === 'dark';
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [tooltipOpacity] = useState(new Animated.Value(0));
  const [showCheckInModal, setShowCheckInModal] = useState(false);
  const [checkInValues, setCheckInValues] = useState({
    feeling: 5,
    fatigue: 1,
    energy: 0,
    soreness: 3,
  });

  // Get theme-aware gradient colors
  const GRADIENT_COLORS = getGradientColors(isDarkMode);

  // Theme-aware subtext color for labels and secondary text - use theme.text1 for proper contrast
  const subtextColor = theme.text2gray;
  const subtextColor2 = theme.heartrate;
  const subtextColor3 = Colors.digitgray;


  function getContrastColor(hexColor) {
    const color = hexColor.replace('#', '');
    const r = parseInt(color.substr(0, 2), 16);
    const g = parseInt(color.substr(2, 2), 16);
    const b = parseInt(color.substr(4, 2), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5 ? Colors.black : Colors.white;
  }

  const chartConfig = {
    backgroundGradientFrom: theme.appBackground2,
    backgroundGradientTo: theme.appBackground2,
    color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
    labelColor: (opacity = 1) => getContrastColor(theme.appBackground2),
    strokeWidth: 2,
    decimalPlaces: 0,
    propsForDots: {
      r: '5',
      strokeWidth: '2',
      stroke: Colors.red1,
    },
  };

  const chartData = {
    labels: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    datasets: [
      {
        data: [2000, 1800, 2456, 1900, 2200, 2100, 2300],
        color: () => Colors.red1,
        strokeWidth: 2,
      },
    ],
  };

  const handleDataPointClick = data => {
    setSelectedIndex(data.index);

    Animated.timing(tooltipOpacity, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setTimeout(() => {
        Animated.timing(tooltipOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start();
      }, 1500);
    });
  };

  const renderFoodItem = ({ item }) => (
    <View style={[styles.foodLogCard, { backgroundColor: theme.homeSubBg }]}>
      <View style={styles.foodItemRow}>
        <View style={styles.foodImage} />
        <View style={styles.foodDetails}>
          <AppText style={[styles.foodLogTitle, { color: theme.text }]}>
            {item.name}
          </AppText>
          <View style={styles.foodMetrics}>
            <AppText style={[styles.foodLogWeight, { color: Colors.red1 }]}>
              {item.weight}
            </AppText>
            <AppText style={[styles.foodLogCalories, { color: theme.text }]}>
              {item.calories}
            </AppText>
          </View>
        </View>
      </View>

    </View>
  );

  const MacroItem = ({ label, value, change, indicatorColor }) => (
    <View style={styles.macroItemRow}>
      <View style={styles.macroLeftSection}>
        <View style={styles.macroLabelRow}>
          <View
            style={[styles.colorIndicator, { backgroundColor: indicatorColor }]}
          />
          <AppText style={styles.macroLabel}>{label}</AppText>
        </View>
        <View style={styles.macroValueRow}>
          <AppText style={styles.macroValue}>{value}</AppText>
          <AppText style={[styles.macroUnit, { color: theme.text }]}>
            Hrs:Min
          </AppText>
        </View>
      </View>
      <AppText style={[styles.macroChange, { color: theme.green }]}>
        {change}
      </AppText>
    </View>
  );

  const StatItem = ({ title }) => (
    <View style={styles.statItem}>
      <View style={styles.leftGroup}>
        <View style={styles.redBar} />
        <AppText style={styles.statTitle} numberOfLines={1}>
          {title}
        </AppText>
      </View>
      <AppText style={styles.statValue}>lbs</AppText>
    </View>
  );

  const StatusIndicator = ({ label, value, level, color }: { label: string; value: string; level: number; color: string }) => {
    const bars = [1, 2, 3, 4, 5];
    const inactiveBarColor = isDarkMode ? '#A8A8A8' : 'rgba(0, 0, 0, 0.15)';
    return (
      <View style={[styles.statusIndicatorContainer, { backgroundColor: isDarkMode ? 'rgba(31, 41, 55, 0.64)' : 'rgba(0, 0, 0, 0.08)' }]}>
        <View style={styles.statusLabelRow}>
          <AppText style={[styles.statusLabel, { color: isDarkMode ? 'rgba(255, 255, 255, 0.7)' : Colors.gray10 }]}>{label}</AppText>
          <AppText style={[styles.statusValue, { color }]}>{value}</AppText>
        </View>
        <View style={styles.dotsRow}>
          {bars.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                { backgroundColor: index < level ? color : inactiveBarColor }
              ]}
            />
          ))}
        </View>
      </View>
    );
  };

  const DailyCheckInCard = () => (
    <GradientCard
      colors={[GRADIENT_COLORS.dailyCheckInBg1, GRADIENT_COLORS.dailyCheckInBg2]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={styles.dailyCheckInCardWrapper}
      contentStyle={styles.dailyCheckInCardContent}
    >
      <View style={styles.dailyCheckInHeader}>
        <GradientIcon
          colors={[GRADIENT_COLORS.dailyCheckInIcon1, GRADIENT_COLORS.dailyCheckInIcon2]}
          size={44}
          borderRadius={moderateScale(22)}
          style={{ marginRight: moderateScale(10) }}
        >
          <FitnessDashBoardsv width={moderateScale(22)} height={moderateScale(22)} />
        </GradientIcon>
        <View style={styles.dailyCheckInTitleContainer}>
          <AppText style={[styles.dailyCheckInTitle, { color: theme.text }]}>Daily Check-In</AppText>
          <AppText style={[styles.dailyCheckInSubtitle, { color: theme.text }]}>How do you feel?   <AppText style={[styles.dailyCheckInDescription, { color: subtextColor }]}>Self-reported status</AppText></AppText>
        </View>
      </View>

      <View style={styles.statusGrid}>
        <View style={styles.statusRow}>
          <StatusIndicator label="Feeling" value="Great" level={5} color={Colors.tertiary5} />
          <StatusIndicator label="Fatigue" value="Low" level={2} color={Colors.tertiary5} />
        </View>
        <View style={styles.statusRow}>
          <StatusIndicator label="Energy" value="Low" level={1} color={Colors.error5} />
          <StatusIndicator label="Soreness" value="Mild" level={3} color={Colors.yellowF59E0B} />
        </View>
      </View>

      <TouchableOpacity onPress={() => setShowCheckInModal(true)}>
        <GradientCard
          colors={[GRADIENT_COLORS.startCheckIn1, GRADIENT_COLORS.startCheckIn2]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.startCheckInButtonWrapper}
          contentStyle={styles.startCheckInButtonContent}
        >
          <AppText style={styles.startCheckInButtonText}>Start Check-In</AppText>
        </GradientCard>
      </TouchableOpacity>
    </GradientCard>
  );

  // Check-In Modal Rating Row Component - Always uses dark theme colors
  const CheckInRatingRow = ({ label, value, onValueChange, lowColor }: { label: string; value: number; onValueChange: (val: number) => void; lowColor: string }) => {
    const dots = [0, 1, 2, 3, 4];
    const ratingContainerBg =  isDarkMode ? 'rgba(55, 65, 81, 0.50)' : '#FFFFFF';
    const inactiveDotColor = '#A8A8A8';
    const labelColor = isDarkMode ? Colors.white: Colors.black;
    const lowHighLabelColor = isDarkMode ? '#9CA3AF': Colors.black;

    return (
      <View style={[styles.checkInRatingContainer, { backgroundColor: ratingContainerBg }]}>
        <AppText style={[styles.checkInRatingLabel, { color: labelColor }]}>{label}</AppText>
        <View style={styles.checkInDotsContainer}>
          {dots.map((index) => (
            <TouchableOpacity
              key={index}
              onPress={() => onValueChange(index)}
              style={[
                styles.checkInDot,
                {
                  backgroundColor: index <= value ? lowColor : inactiveDotColor,
                },
              ]}
            />
          ))}
        </View>
        <View style={styles.checkInLabelsRow}>
          <AppText style={[styles.checkInLowHighLabel, { color: lowHighLabelColor }]}>Low</AppText>
          <AppText style={[styles.checkInLowHighLabel, { color: lowHighLabelColor }]}>High</AppText>
        </View>
      </View>
    );
  };

  // Daily Check-In Modal Component
  const DailyCheckInModal = () => {
    // Modal always uses dark theme colors (same as dark mode)
    const modalGradientColors = ['#826d58', '#826d58'];
    const modalBorderColor = 'rgba(249, 115, 22, 0.30)';
    const titleColor = Colors.white;
    const subtitleColor = Colors.white;
    const descriptionColor = '#9CA3AF';

    return (
      <Modal
        visible={showCheckInModal}
        transparent
        animationType="fade"
        statusBarTranslucent={Platform.OS === 'android'}
        onRequestClose={() => setShowCheckInModal(false)}
      >
        <View style={styles.checkInModalOverlay}>
          <View style={styles.checkInModalContainer}>
            <View style={[styles.checkInModalContentWrapper, { borderColor: modalBorderColor }]}>
              {/* <LinearGradient
                colors={modalGradientColors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={StyleSheet.absoluteFillObject}
              /> */}
              <ScrollView
                style={styles.checkInModalScrollView}
                contentContainerStyle={styles.checkInModalContentInner}
                showsVerticalScrollIndicator={false}
                bounces={false}
              >
                {/* Header */}
                <View style={styles.checkInModalHeader}>
                  <GradientIcon
                    colors={['#F97316', '#F59E0B']}
                    size={48}
                    borderRadius={moderateScale(24)}
                    style={{ marginRight: moderateScale(12) }}
                  >
                    <FitnessDashBoardsv width={moderateScale(24)} height={moderateScale(24)} />
                  </GradientIcon>
                  <View style={styles.checkInModalTitleContainer}>
                    <AppText style={[styles.checkInModalTitle, { color: titleColor }]}>Daily Check-In</AppText>
                    <View style={styles.checkInModalSubtitleRow}>
                      <AppText style={[styles.checkInModalSubtitle, { color: subtitleColor }]}>How do you feel?</AppText>
                      <AppText style={[styles.checkInModalDescription, { color: descriptionColor }]}>  Self-reported status</AppText>
                    </View>
                  </View>
                </View>

                {/* Rating Rows */}
                <CheckInRatingRow
                  label="Feeling"
                  value={checkInValues.feeling}
                  onValueChange={(val) => setCheckInValues(prev => ({ ...prev, feeling: val }))}
                  lowColor="#10B981"
                />
                <CheckInRatingRow
                  label="Fatigue"
                  value={checkInValues.fatigue}
                  onValueChange={(val) => setCheckInValues(prev => ({ ...prev, fatigue: val }))}
                  lowColor="#10B981"
                />
                <CheckInRatingRow
                  label="Energy"
                  value={checkInValues.energy}
                  onValueChange={(val) => setCheckInValues(prev => ({ ...prev, energy: val }))}
                  lowColor="#EF4444"
                />
                <CheckInRatingRow
                  label="Soreness"
                  value={checkInValues.soreness}
                  onValueChange={(val) => setCheckInValues(prev => ({ ...prev, soreness: val }))}
                  lowColor="#F59E0B"
                />

                {/* Check-In Button */}
                <TouchableOpacity
                  style={styles.checkInModalButton}
                  onPress={() => setShowCheckInModal(false)}
                >
                  <View style={styles.checkInModalButtonWrapper}>
                    <LinearGradient
                      colors={['#EA580C', '#D97706']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={StyleSheet.absoluteFillObject}
                    />
                    <AppText style={styles.checkInModalButtonText}>Check-In</AppText>
                  </View>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  const ScoreProgressBar = ({ score, total = 100, color = Colors.graycolor }: { score: number; total?: number; color?: string }) => {
    const progress = (score / total) * 100;
    return (
      <View style={styles.scoreProgressBarContainer}>
        <View style={[styles.scoreProgressBarFill, { width: `${progress}%`, backgroundColor: color }]} />
      </View>
    );
  };

  const ScoreDotsBar = ({ score, total = 100, color = Colors.tertiary5 }: { score: number; total?: number; color?: string }) => {
    const dots = Array(12).fill(0);
    const filledDots = Math.round((score / total) * 12);
    return (
      <View style={styles.scoreDotsContainer}>
        {dots.map((_, index) => (
          <View
            key={index}
            style={[
              styles.scoreDot,
              { backgroundColor: index < filledDots ? color : Colors.graycolor },
            ]}
          />
        ))}
      </View>
    );
  };

  // Theme-aware text colors for Energy Recovery section and KeyDriverCard
  const energyTextColor = isDarkMode ? DARK_BG_TEXT : theme.text;
  const energySubtextColor = isDarkMode ? DARK_BG_SUBTEXT : subtextColor;
  const keyDriverBgColor = isDarkMode ? '#1F2937' : theme.homeSubBg;

  const KeyDriverCard = ({
    icon,
    iconBgColor,
    title,
    subtitle,
    value,
    valueUnit,
    statusText,
    statusIcon,
    statusColor,
    baselineText,
    progressGradient,
    progressValue,
  }: {
    icon: React.ReactNode;
    iconBgColor: string;
    title: string;
    subtitle: string;
    value: string;
    valueUnit?: string;
    statusText: string;
    statusIcon?: React.ReactNode;
    statusColor: string;
    baselineText: string;
    progressGradient: [string, string];
    progressValue: number;
  }) => (
    <View style={[styles.keyDriverCard, { backgroundColor: keyDriverBgColor }]}>
      {/* Top Row */}
      <View style={styles.keyDriverTopRow}>
        <View style={[styles.keyDriverIconContainer, { backgroundColor: iconBgColor }]}>
          {icon}
        </View>
        <View style={styles.keyDriverMiddle}>
          <AppText style={[styles.keyDriverTitle, { color: energyTextColor }]}>{title}</AppText>
          <AppText style={[styles.keyDriverSubtitle, { color: energySubtextColor }]}>{subtitle}</AppText>
        </View>
        <View style={styles.keyDriverRight}>
          <View style={styles.keyDriverValueRow}>
            <AppText style={[styles.keyDriverValue, { color: energyTextColor }]}>{value}</AppText>
            {valueUnit && <AppText style={[styles.keyDriverValueUnit, { color: energySubtextColor }]}>{valueUnit}</AppText>}
          </View>
          <View style={styles.keyDriverStatusRow}>
            {statusIcon}
            <AppText style={[styles.keyDriverStatus, { color: statusColor }]}>{statusText}</AppText>
          </View>
        </View>
      </View>
      {/* Progress Bar and Baseline Text - Same Row */}
      <View style={styles.keyDriverBottomRow}>
        <View style={[styles.keyDriverProgressContainer, { backgroundColor: isDarkMode ? Colors.gray19 : Colors.gray4 }]}>
          <View style={[styles.keyDriverProgressFill, { width: `${progressValue}%` }]}>
            <LinearGradient
              colors={progressGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFillObject}
            />
          </View>
        </View>
        <AppText style={[styles.keyDriverBaseline, { color: energySubtextColor }]}>{baselineText}</AppText>
      </View>
    </View>
  );

  const EnergyRecoveryContent = () => (
    <>
      {/* Header */}
      <AppText style={[styles.energyRecoveryTitle, { color: energyTextColor }]}>Energy + Recovery</AppText>
      <AppText style={[styles.energyRecoveryDate, { color: energySubtextColor }]}>Sunday, November 10</AppText>

      {/* Energy Score */}
      <View style={styles.scoreSection}>
        <AppText style={[styles.scoreLabel, { color: energyTextColor }]}>Energy Score</AppText>
        <View style={styles.scoreValueRow}>
          <AppText style={[styles.scoreValueLarge, { color: Colors.greencolor }]}>87</AppText>
          <AppText style={[styles.scoreValueTotal, { color: isDarkMode ? Colors.digitgray : Colors.gray10 }]}>   /100</AppText>
          <View style={styles.scoreBadgeContainer}>
            <View style={styles.scoreBadge}>
              <View style={styles.scoreBadgeDot} />
              <AppText style={styles.scoreBadgeText}>High</AppText>
            </View>
          </View>
        </View>
        <ScoreProgressBar score={87} color={Colors.greencolor} />
      </View>

      {/* Recovery Score */}
      <View style={styles.scoreSection}>
        <AppText style={[styles.scoreLabel, { color: energyTextColor }]}>Recovery Score</AppText>
        <View style={styles.scoreValueRow}>
          <AppText style={[styles.scoreValueLarge, { color: Colors.greencolor }]}>91</AppText>
          <AppText style={[styles.scoreValueTotal, { color: isDarkMode ? Colors.digitgray : Colors.gray10, top: moderateScale(10) }]}>   /100</AppText>
          <View style={styles.scoreBadgeContainer}>
            <View style={styles.scoreBadge}>
              <View style={styles.scoreBadgeDot} />
              <AppText style={styles.scoreBadgeText}>High</AppText>
            </View>
          </View>
        </View>
        <ScoreDotsBar score={91} color={Colors.greencolor} />
      </View>

      {/* Go Intense Button */}
      <View style={styles.goIntenseContainer}>
        <View style={styles.goIntenseBadge}>
          <View style={styles.goIntenseDot} />
          <AppText style={styles.goIntenseText}>Go Intense</AppText>
        </View>
      </View>

      {/* Description */}
      <View style={styles.TextCenter}>
        <AppText style={[styles.energyDescription, { color: energySubtextColor }]}>
          You're primed for peak performance today.{'\n'}Your body is ready for intense training.
        </AppText>
      </View>

      {/* Key Drivers */}
      <AppText style={[styles.keyDriversTitle, { color: energySubtextColor }]}>Key Drivers</AppText>

      <KeyDriverCard
        icon={<MoonsNewSvg width={moderateScale(20)} height={moderateScale(20)} />}
        iconBgColor={ICON_BG_COLORS.KeyDrive1}
        title="Sleep Quality"
        subtitle="Duration & Quality"
        value="7h 42m"
        statusText="Good"
        statusIcon={<Starsvg width={moderateScale(12)} height={moderateScale(12)} />}
        statusColor={Colors.yellowF59E0B}
        baselineText="Goal: 8h"
        progressGradient={['#A855F7', '#C084FC']}
        progressValue={85}
      />

      <KeyDriverCard
        icon={<Hertone width={moderateScale(20)} height={moderateScale(20)} />}
        iconBgColor={ICON_BG_COLORS.KeyDrive2}
        title="Resting HR"
        subtitle="Resting Heart Rate"
        value="58 bpm"
        valueUnit=""
        statusText="↓   -3 bpm"
        statusColor={Colors.tertiary5}
        baselineText="Baseline: 61bpm"
        progressGradient={['#EF4444', '#F87171']}
        progressValue={70}
      />

      <KeyDriverCard
        icon={<AppIcons name='heartbeat'
          type='FontAwesome' size={15} color={Colors.tertiary5} />}
        iconBgColor={ICON_BG_COLORS.KeyDrive3}
        title="HRV"
        subtitle="Heart Rate Variability"
        value="68 ms"
        valueUnit=""
        statusText="↑   +11%"
        statusColor={Colors.tertiary5}
        baselineText="Baseline: 60ms"
        progressGradient={['#10B981', '#1AE5A2']}
        progressValue={75}
      />

      <KeyDriverCard
        icon={<FuelSvg width={moderateScale(20)} height={moderateScale(20)} />}
        iconBgColor={ICON_BG_COLORS.KeyDrive4}
        title="Fuel"
        subtitle="Glycogen Availability"
        value="90 "
        valueUnit=" /100"
        statusText="↑   +8%"
        statusColor={Colors.tertiary5}
        baselineText="Baseline: 83/100"
        progressGradient={['#D68100', '#FCC168']}
        progressValue={90}
      />

      <KeyDriverCard
        icon={<Dumbbell fill={Colors.primary5} width={moderateScale(20)} height={moderateScale(20)} />}
        iconBgColor={ICON_BG_COLORS.KeyDrive5}
        title="Training Load"
        subtitle="Previous Load & HRR"
        value="245"
        statusText="Optimal"
        statusColor={Colors.tertiary5}
        baselineText="Baseline: 220"
        progressGradient={['#06B6D4', '#63D0E2']}
        progressValue={80}
      />

      <KeyDriverCard
        icon={<FeelingSvg width={moderateScale(20)} height={moderateScale(20)} />}
        iconBgColor={ICON_BG_COLORS.KeyDrive6}
        title="Feeling"
        subtitle="Self Reported"
        value="95 "
        valueUnit="  /100"
        statusText="↑    +5%"
        statusColor={Colors.tertiary5}
        baselineText="Baseline: 91/100"
        progressGradient={['#FFBD4E', '#FFDDA9']}
        progressValue={95}
      />

      {/* Start New Workout Button */}
      <View style={styles.startWorkoutShadow}>
        <TouchableOpacity style={styles.startWorkoutButton}>
          <View style={styles.startWorkoutGradientWrapper}>
            <LinearGradient
              colors={['#10B981', '#14B8A6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFillObject}
            />
            <View style={styles.startWorkoutContent}>
              <View style={styles.playIcon}>
                <StartButtonSvgs width={moderateScale(20)} height={moderateScale(20)} />
              </View>
              <AppText style={styles.startWorkoutText}>Start New Workout</AppText>
            </View>
          </View>
        </TouchableOpacity>
      </View>
    </>
  );

  const EnergyRecoveryCard = () => (
    isDarkMode ? (
      <GradientCard
        colors={['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)']}
        locations={[0, 0.7071]}
        style={styles.energyRecoveryCardWrapper}
        contentStyle={styles.energyRecoveryCardContent}
      >
        <EnergyRecoveryContent />
      </GradientCard>
    ) : (
      <View style={[styles.energyRecoveryCardWrapper, { backgroundColor: theme.homeSubBg, borderRadius: 16, overflow: 'hidden' }]}>
        <View style={styles.energyRecoveryCardContent}>
          <EnergyRecoveryContent />
        </View>
      </View>
    )
  );

  // Energy & Recovery Insights Card
  const InsightsCard = () => (
    <GradientCard
      colors={[GRADIENT_COLORS.insightsBg1, GRADIENT_COLORS.insightsBg2]}
      style={[styles.insightsCardWrapper, !isDarkMode && { borderColor: 'rgba(168, 85, 247, 0.3)' }]}
      contentStyle={styles.insightsCardContent}
    >
      <GradientIcon
        colors={[GRADIENT_COLORS.insightsIcon1, GRADIENT_COLORS.insightsIcon2]}
        size={36}
        borderRadius={moderateScale(12)}
        style={{ marginRight: moderateScale(10) }}
      >
        <EnergyRound />
      </GradientIcon>
      <View style={styles.insightsContent}>
        <AppText style={[styles.insightsTitle, { color: theme.text }]}>Energy & Recovery Insights</AppText>
        <AppText style={[styles.insightsText, { color: subtextColor }]}>
          You've had 5 low recovery days this Month. Consider inserting a recovery day to optimize your training load.
        </AppText>
      </View>
    </GradientCard>
  );

  // Vitals Section
  const VitalsSection = () => (
    <GradientCard
      colors={isDarkMode ? ['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)'] : [GRADIENT_COLORS.vitalsSectionBg1, GRADIENT_COLORS.vitalsSectionBg2]}
      locations={[0, 0.7071]}
      style={[styles.vitalsSectionWrapper, !isDarkMode && styles.vitalsSectionLight]}
      contentStyle={styles.vitalsSectionContent}
    >
      {/* Heart Rate Card */}
      <GradientCard
        colors={isDarkMode ? ['rgba(239, 68, 68, 0.10)', 'rgba(236, 72, 153, 0.10)'] : ['rgba(254, 226, 226, 0.95)', 'rgba(252, 231, 243, 0.95)']}
        style={[styles.heartRateCardWrapper, !isDarkMode && { borderColor: 'rgba(239, 68, 68, 0.25)' }]}
        contentStyle={styles.heartRateCardContent}
      >
        <View style={styles.heartRateLeft}>
          <View style={styles.heartRateHeader}>
            <View style={[styles.heartIconBg, { backgroundColor: ICON_BG_COLORS.Heartcolor }]}>
              <Hertone width={14} height={14} />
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
            {[30, 45, 35, 50, 75, 40, 55, 50, 65, 60,].map((height, index) => (
              <LinearGradient
                key={index}
                colors={['#EF4444', 'rgba(239, 68, 68, 0.30)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={[
                  styles.heartRateBar,
                  { height: moderateScale(height * 0.8) },
                ]}
              />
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
        <View style={[styles.vitalCard, { backgroundColor: isDarkMode ? 'rgba(45, 56, 70, 0.50)' : theme.homeSubBg }]}>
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

        <View style={[styles.vitalCard, { backgroundColor: isDarkMode ? 'rgba(45, 56, 70, 0.50)' : theme.homeSubBg }]}>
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

        <View style={[styles.vitalCard, { backgroundColor: isDarkMode ? 'rgba(45, 56, 70, 0.50)' : theme.homeSubBg }]}>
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

        <View style={[styles.vitalCard, { backgroundColor: isDarkMode ? 'rgba(45, 56, 70, 0.50)' : theme.homeSubBg }]}>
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

        <View style={[styles.vitalCard, { backgroundColor: isDarkMode ? 'rgba(45, 56, 70, 0.50)' : theme.homeSubBg }]}>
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

        <View style={[styles.vitalCard, { backgroundColor: isDarkMode ? 'rgba(45, 56, 70, 0.50)' : theme.homeSubBg }]}>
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
          <AppText style={[styles.vitalChange, { color: Colors.tertiary88 }]}><ArrowTop /> +2 mL/kg/min  <AppText style={{ color: subtextColor }}>24hr change</AppText></AppText>
        </View>
      </View>

      {/* Status Indicators */}
      <View style={[styles.statusIndicatorsCard, { backgroundColor: theme.Lastreading }]}>
        <View style={[styles.statusDot, { backgroundColor: '#34D399' }]} />
        <AppText style={[styles.statusText, { color: subtextColor2 }]}>Last reading • 6:42 AM</AppText>
      </View>
    </GradientCard>
  );

  // Today's Activity Section
  const TodaysActivitySection = () => (
    <View style={styles.activitySection}>
      <AppText style={[styles.sectionTitle, { color: theme.text }]}>Today's Activity</AppText>

      <View style={styles.activityGrid}>
        <GradientCard
          colors={[GRADIENT_COLORS.activityCardBg1, GRADIENT_COLORS.activityCardBg2]}
          style={[styles.activityCardWrapper, !isDarkMode && styles.activityCardLight]}
          contentStyle={styles.activityCardContent}
        >
          <View style={[styles.activityIconBg, { backgroundColor: ICON_BG_COLORS.activeMinutes }]}>
            <ClockSvg />
          </View>
          <View style={styles.activityInfo}>
            <AppText style={[styles.activityLabel, { color: isDarkMode ? subtextColor3 : '#64748B' }]}>Active</AppText>
            <AppText style={[styles.activitySubLabel, { color: isDarkMode ? subtextColor3 : '#64748B' }]}>Minutes</AppText>
          </View>
          <View style={styles.activityValueContainer}>
            <AppText style={[styles.activityValue, { color: theme.text }]}>42</AppText>
            <AppText style={[styles.activityUnit, { color: isDarkMode ? subtextColor3 : '#64748B' }]}>min</AppText>
          </View>
        </GradientCard>

        <GradientCard
          colors={[GRADIENT_COLORS.activityCardBg1, GRADIENT_COLORS.activityCardBg2]}
          style={[styles.activityCardWrapper, !isDarkMode && styles.activityCardLight]}
          contentStyle={styles.activityCardContent}
        >
          <View style={[styles.activityIconBg, { backgroundColor: ICON_BG_COLORS.steps }]}>
            <GoalSvg />
          </View>
          <View style={styles.activityInfo}>
            <AppText style={[styles.activityLabel, { color: isDarkMode ? subtextColor3 : '#64748B' }]}>10,000 Goal</AppText>
          </View>
          <View style={styles.activityValueContainer}>
            <AppText style={[styles.activityValue, { color: theme.text }]}>8,432</AppText>
            <AppText style={[styles.activityUnit, { color: isDarkMode ? subtextColor3 : '#64748B' }]}>Steps</AppText>
          </View>
        </GradientCard>

        <GradientCard
          colors={[GRADIENT_COLORS.activityCardBg1, GRADIENT_COLORS.activityCardBg2]}
          style={[styles.activityCardWrapper, !isDarkMode && styles.activityCardLight]}
          contentStyle={styles.activityCardContent}
        >
          <View style={[styles.activityIconBg, { backgroundColor: ICON_BG_COLORS.activeCalories }]}>
            <ActiveCalories />
          </View>
          <View style={styles.activityInfo}>
            <AppText style={[styles.activityLabel, { color: isDarkMode ? subtextColor3 : '#64748B' }]}>Active</AppText>
            <AppText style={[styles.activitySubLabel, { color: isDarkMode ? subtextColor3 : '#64748B' }]}>Calories</AppText>
          </View>
          <View style={styles.activityValueContainer}>
            <AppText style={[styles.activityValue, { color: theme.text }]}>487</AppText>
            <AppText style={[styles.activityUnit, { color: isDarkMode ? subtextColor3 : '#64748B' }]}>kcal</AppText>
          </View>
        </GradientCard>
      </View>
    </View>
  );

  // Recommended Programs Section
  // Theme-aware background and text colors for program cards
  const programContentBgColor = isDarkMode ? GRADIENT_COLORS.programContentBg : theme.homeSubBg;
  const programTextColor = isDarkMode ? DARK_BG_TEXT : theme.text;
  const programSubtextColor = isDarkMode ? DARK_BG_SUBTEXT : subtextColor;

  const RecommendedProgramsSection = () => (
    <View style={styles.programsSection}>
      <AppText style={[styles.sectionTitlePadded, { color: theme.text }]}>Recommended Programs</AppText>

      {/* HIIT Cardio Workout Card */}
      <View style={[styles.programCard, { backgroundColor: programContentBgColor }]}>
        <View style={styles.programImageWrapper}>
          <LinearGradient
            colors={['#FF7A4E', '#FFB08A']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />
          <View style={styles.programIconContainer}>
            <RecommendSvg color={'#fea188'} />
          </View>
        </View>
        <View style={styles.programContent}>
          <AppText style={[styles.programTitle, { color: programTextColor }]}>HIIT Cardio Workout</AppText>
          <AppText style={[styles.programSubtitle, { color: programSubtextColor }]}>20 min • High Intensity</AppText>
          <View style={styles.programCalorieRow}>
            <YogaSvg1 />
            <AppText style={[styles.programCalorieText, { color: programSubtextColor }]}>420 cal</AppText>
          </View>
        </View>
      </View>

      {/* Yoga Flow Card */}
      <View style={[styles.programCard, { backgroundColor: programContentBgColor }]}>
        <View style={styles.programImageWrapper}>
          <LinearGradient
            colors={[GRADIENT_COLORS.yogaGradient1, GRADIENT_COLORS.yogaGradient2, GRADIENT_COLORS.yogaGradient3]}
            start={{ x: 0, y: 1 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFillObject}
          />
          <View style={styles.programIconContainer}>
            <Yogaflow />
          </View>
        </View>
        <View style={styles.programContent}>
          <AppText style={[styles.programTitle, { color: programTextColor }]}>Yoga Flow</AppText>
          <AppText style={[styles.programSubtitle, { color: programSubtextColor }]}>45 min • Low Intensity</AppText>
          <View style={styles.programCalorieRow}>
            <YogaSvg1 />
            <AppText style={[styles.programCalorieText, { color: programSubtextColor }]}>180 cal</AppText>
          </View>
        </View>
      </View>
    </View>
  );

  // Recent Workouts Section
  const RecentWorkoutsSection = () => (
    <View style={styles.recentSection}>
      <View style={styles.recentHeader}>
        <AppText style={[styles.sectionTitle, { color: theme.text }]}>Recent Workouts</AppText>
        <TouchableOpacity>
          <AppText style={[styles.historyLink, { color: Colors.greencolor }]}>History</AppText>
        </TouchableOpacity>
      </View>

      <GradientCard
        colors={isDarkMode ? ['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)'] : [GRADIENT_COLORS.recentCardBg1, GRADIENT_COLORS.recentCardBg2]}
        locations={[0, 0.7071]}
        style={[styles.recentCardWrapper, !isDarkMode && styles.recentCardLight]}
        contentStyle={styles.recentCardContent}
      >
        <GradientIcon colors={['#10B981', '#0D9488']} size={44} borderRadius={16}>
          <MorningRun />
        </GradientIcon>
        <View style={styles.recentInfo}>
          <AppText style={[styles.recentTitle, { color: theme.text }]}>Morning Run</AppText>
          <AppText style={[styles.recentSubtitle, { color: isDarkMode ? subtextColor3 : '#64748B' }]}>5.2 km • 28 min • 312 kcal</AppText>
        </View>
        <View style={styles.recentTime}>
          <AppText style={[styles.recentTimeLabel, { color: isDarkMode ? subtextColor3 : '#64748B' }]}>Today</AppText>
          <AppText style={[styles.recentTimeValue, { color: Colors.greencolor }]}>7:30 AM</AppText>
        </View>
      </GradientCard>

      <GradientCard
        colors={isDarkMode ? ['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)'] : [GRADIENT_COLORS.recentCardBg1, GRADIENT_COLORS.recentCardBg2]}
        locations={[0, 0.7071]}
        style={[styles.recentCardWrapper, !isDarkMode && styles.recentCardLight]}
        contentStyle={styles.recentCardContent}
      >
        <GradientIcon colors={['#A855F7', '#9333EA']} size={44} borderRadius={16}>
          <ResistanceSvg />
        </GradientIcon>
        <View style={styles.recentInfo}>
          <AppText style={[styles.recentTitle, { color: theme.text }]}>Resistance Training</AppText>
          <AppText style={[styles.recentSubtitle, { color: isDarkMode ? subtextColor3 : '#64748B' }]}>45 min • 387 kcal</AppText>
        </View>
        <View style={styles.recentTime}>
          <AppText style={[styles.recentTimeLabel, { color: isDarkMode ? subtextColor3 : '#64748B' }]}>Yesterday</AppText>
          <AppText style={[styles.recentTimeValue, { color: Colors.greencolor }]}>6:00 PM</AppText>
        </View>
      </GradientCard>

      <GradientCard
        colors={isDarkMode ? ['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)'] : [GRADIENT_COLORS.recentCardBg1, GRADIENT_COLORS.recentCardBg2]}
        locations={[0, 0.7071]}
        style={[styles.recentCardWrapper, !isDarkMode && styles.recentCardLight]}
        contentStyle={styles.recentCardContent}
      >
        <GradientIcon colors={['#EC4899', '#DB2777']} size={44} borderRadius={16}>
          <Yogaflowsvg />
        </GradientIcon>
        <View style={styles.recentInfo}>
          <AppText style={[styles.recentTitle, { color: theme.text }]}>Yoga Flow</AppText>
          <AppText style={[styles.recentSubtitle, { color: isDarkMode ? subtextColor3 : '#64748B' }]}>8 poses • 30 min • 124 kcal</AppText>
        </View>
        <View style={styles.recentTime}>
          <AppText style={[styles.recentTimeLabel, { color: isDarkMode ? subtextColor3 : '#64748B' }]}>Nov 8</AppText>
          <AppText style={[styles.recentTimeValue, { color: Colors.greencolor }]}>8:00 AM</AppText>
        </View>
      </GradientCard>
    </View>
  );

  return (
    <AppView
      style={[
        styles.container,
        { backgroundColor: theme.homeBg, paddingTop: insets.top },
      ]}>
      <FitnessToolsHeader showBackButton={true} />
      <AppText style={[styles.title, { color: theme.text }]}>Fitness Dashboard</AppText>
      <AppText style={[styles.subtitle]}>Sunday, November 10</AppText>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 120 }}>
        <View style={styles.headerRow}>
          <TouchableOpacity>
            <AppText style={styles.editText}>Edit</AppText>
          </TouchableOpacity>
        </View>

        <DailyCheckInCard />
        <EnergyRecoveryCard />
        <InsightsCard />
        <View style={styles.sectionHeader}>
          <AppText style={[styles.sectionTitle, { color: theme.text }]}>Vitals</AppText>
          <AppText style={[styles.sectionDate, { color: theme.text }]}>Sunday, November 10</AppText>
        </View>
        <VitalsSection />
        <TodaysActivitySection />
        <RecommendedProgramsSection />
        <RecentWorkoutsSection />
      </ScrollView>

      {/* Daily Check-In Modal */}
      <DailyCheckInModal />
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingRight: moderateScale(16),
    marginBottom: moderateScale(8),
  },
  title: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.DrukWideBold,
    textAlign: 'center',
   marginTop: Platform.OS === 'ios' ? moderateScale(10) : moderateScale(0),
    marginBottom: moderateScale(0),
  },
  editText: {
    color: Colors.redcolor2,
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitSemiBold,
    marginTop: moderateScale(10),
  },
  card: {
    marginHorizontal: moderateScale(16),
    borderRadius: moderateScale(20),
    padding: moderateScale(12),
    marginBottom: moderateScale(14),
  },
  cardTitle: {
    color: Colors.white,
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(16),
  },
  weekText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(14),
    paddingRight: moderateScale(4),
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chartWrapper: {
    position: 'relative',
    alignItems: 'center',
    marginTop: moderateScale(6),
    overflow: 'hidden',
  },
  chart: {
    borderRadius: moderateScale(8),
    alignSelf: 'center',
  },
  weightRow: {
    flexDirection: 'row',
    marginHorizontal: moderateScale(16),
    marginBottom: moderateScale(14),
  },
  weightCardLeft: {
    flex: 1,
    backgroundColor: Colors.red1,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: moderateScale(20),
    marginRight: moderateScale(8),
    height: moderateScale(150),
    maxWidth: '25%',
  },
  subtitle: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
    textAlign: 'center',
    color: Colors.black6,
  },
  weightCardRight: {
    flex: 1.5,
    borderRadius: moderateScale(14),
    padding: moderateScale(10),
    justifyContent: 'center',
  },
  weightValue: {
    color: Colors.white,
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(18),
    marginTop: moderateScale(4),
  },
  weightLabel: {
    color: Colors.white,
    fontFamily: Fonts.OutfitMedium,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: moderateScale(20),
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  redBar: {
    height: moderateScale(15),
    width: moderateScale(6),
    borderRadius: 4,
    backgroundColor: Colors.red1,
    marginRight: moderateScale(8),
  },
  statTitle: {
    color: Colors.white,
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(14),
    fontWeight: '600',
    flexShrink: 1,
  },
  statValue: {
    color: Colors.white,
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(14),
    marginLeft: moderateScale(10),
    textAlign: 'right',
    width: moderateScale(40),
  },
  foodTitle: {
    color: Colors.white,
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(20),
    fontWeight: '600',
    textAlign: 'left',
    paddingLeft: moderateScale(20),
  },
  macroCard: {
    borderRadius: moderateScale(20),
    paddingVertical: moderateScale(24),
    paddingHorizontal: moderateScale(16),
    marginHorizontal: moderateScale(16),
    marginBottom: moderateScale(14),
  },
  macroContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  macroCircleContainer: {
    width: moderateScale(160),
    alignItems: 'center',
    justifyContent: 'center',
  },
  macroCircle: {
    width: moderateScale(120),
    height: moderateScale(120),
    borderRadius: moderateScale(65),
    borderWidth: 8,
    borderColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  macroTextWrapper: {
    position: 'absolute',
    zIndex: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  macroTitleInside: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(14),
    textAlign: 'center',
    paddingHorizontal: 8,
  },
  arc: {
    position: 'absolute',
    width: moderateScale(150),
    height: moderateScale(150),
    borderRadius: moderateScale(75),
    borderWidth: 8,
    borderColor: 'transparent',
    borderTopColor: 'transparent',
    borderLeftColor: 'transparent',
  },
  macroStatsRight: {
    flex: 1,
    marginLeft: moderateScale(10),
    justifyContent: 'center',
  },
  macroItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: moderateScale(6),
  },
  macroLabel: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(12),
    color: Colors.gray9,
  },
  macroValue: {
    color: Colors.white,
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(16),
    marginVertical: moderateScale(2),
    paddingLeft: moderateScale(14),
  },
  macroChange: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(13),
    top: moderateScale(10),
  },
  foodCardWrapper: {
    marginTop: moderateScale(12),
    gap: moderateScale(10),
    paddingHorizontal: moderateScale(16),
    paddingBottom: moderateScale(120),
  },
  foodLogCard: {
    width: '100%',
    backgroundColor: Colors.whiteOverlay10,
    borderRadius: 16,
    alignItems: 'center',
    paddingHorizontal: moderateScale(12),
    alignSelf: 'center',
  },
  foodLogTitle: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(14),
    flex: 1,
  },
  foodLogWeight: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(12),
  },
  foodLogCalories: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(10),
  },
  weekView: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fontInt: {
    color: Colors.red1,
    fontSize: moderateScale(20),
    fontFamily: Fonts.OutfitBold,
  },
  colorIndicator: {
    width: moderateScale(6),
    height: moderateScale(15),
    borderRadius: moderateScale(6),
    marginRight: moderateScale(8),
  },
  macroLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(4),
  },
  macroItemColumn: {
    marginVertical: moderateScale(8),
  },
  dayBadge: {
    position: 'absolute',
    top: moderateScale(12),
    right: moderateScale(12),
    backgroundColor: Colors.transparent,
    paddingHorizontal: moderateScale(8),
    paddingVertical: moderateScale(4),
    borderRadius: moderateScale(6),
    zIndex: 10,
  },
  dayText: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(14),
  },
  macroChangeTop: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(13),
    marginVertical: moderateScale(2),
  },
  dayBadgeContainer: {
    position: 'absolute',
    top: moderateScale(28),
    right: moderateScale(16),
    alignItems: 'flex-end',
    zIndex: 10,
  },
  macroLeftSection: {
    flex: 1,
  },
  foodItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingVertical: moderateScale(10),
  },
  foodImage: {
    height: moderateScale(50),
    width: moderateScale(50),
    backgroundColor: Colors.red1,
    borderRadius: moderateScale(6),
  },
  foodDetails: {
    marginLeft: moderateScale(10),
    flex: 1,
  },
  foodMetrics: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  macroValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  macroUnit: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(10),
    marginLeft: moderateScale(10),
    marginTop: moderateScale(4),
  },
  tooltip: {
    position: 'absolute',
    transform: [{ translateX: -30 }],
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  tooltipText: {
    color: Colors.black,
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(12),
  },
  exerciseLogHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: moderateScale(8),
  },
  dailyCheckInCardWrapper: {
    marginHorizontal: moderateScale(12),
    borderWidth: 1,
    borderColor: 'rgba(249, 115, 22, 0.30)',
    marginBottom: moderateScale(12),
  },
  dailyCheckInCardContent: {
    paddingHorizontal: moderateScale(21),
    paddingTop: moderateScale(20),
    paddingBottom: moderateScale(16),
  },
  dailyCheckInHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(12),
  },
  dailyCheckInTitleContainer: {
    flex: 1,
  },
  dailyCheckInTitle: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(16),
  },
  dailyCheckInSubtitle: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(13),
    marginTop: moderateScale(1),
  },
  dailyCheckInDescription: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(11),
    marginTop: moderateScale(1),
  },
  statusGrid: {
    marginBottom: moderateScale(8),
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: moderateScale(10),
    gap: moderateScale(8),
    
  },
  statusIndicatorContainer: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'flex-start',
    borderRadius: moderateScale(12),
    paddingTop: moderateScale(10),
    paddingRight: moderateScale(15),
    paddingBottom: moderateScale(15),
    paddingLeft: moderateScale(15),
  },
  statusLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: moderateScale(13),
  },
  statusLabel: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(13),
  },
  statusValue: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(13),
  },
  dotsRow: {
    flexDirection: 'row',
    gap: moderateScale(4),
    width: '100%',
  },
  dot: {
    flex: 1,
    height: moderateScale(4),
    borderRadius: moderateScale(2),
  },
  startCheckInButtonWrapper: {
    borderRadius: moderateScale(10),
    marginBottom: moderateScale(5),
  },
  startCheckInButtonContent: {
    paddingVertical: moderateScale(16),
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  startCheckInButtonText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(16),
    letterSpacing: 0,
    textAlign: 'center',
    color: Colors.white,
  },
  // Energy + Recovery Card Styles
  energyRecoveryCardWrapper: {
    marginHorizontal: moderateScale(12),
    borderWidth: 0.33,
    borderColor: 'rgba(55, 65, 81, 0.30)',
  },
  energyRecoveryCardContent: {
    paddingHorizontal: moderateScale(14),
    paddingTop: moderateScale(16),
    paddingBottom: moderateScale(14),
  },
  energyRecoveryTitle: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(20),
    marginBottom: moderateScale(2),
  },
  energyRecoveryDate: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(12),
    marginBottom: moderateScale(16),
  },
  scoreSection: {
    marginBottom: moderateScale(16),
  },
  scoreLabel: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(14),
    marginBottom: moderateScale(4),
  },
  scoreValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(8),
  },
  scoreValueLarge: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(42),
    lineHeight: moderateScale(46),
  },
  scoreValueTotal: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(14),
    color: Colors.gray9,
    top: moderateScale(10),
  },
  scoreBadgeContainer: {
    flex: 1,
    alignItems: 'flex-end',
  },
  scoreBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BADGE_COLORS.scoreBadgeBg,
    borderRadius: moderateScale(16),
    paddingHorizontal: moderateScale(10),
    height: moderateScale(28),
    borderWidth: 1,
    borderColor: BADGE_COLORS.scoreBadgeBorder,
  },
  scoreBadgeDot: {
    width: moderateScale(6),
    height: moderateScale(6),
    borderRadius: moderateScale(3),
    backgroundColor: Colors.tertiary5,
    marginRight: moderateScale(5),
    opacity: 0.7,
  },
  scoreBadgeText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(12),
    color: Colors.tertiary5,
    fontWeight: '600',
  },
  scoreProgressBarContainer: {
    height: moderateScale(6),
    backgroundColor: Colors.graycolor,
    borderRadius: moderateScale(3),
    overflow: 'hidden',
  },
  scoreProgressBarFill: {
    height: '100%',
    borderRadius: moderateScale(3),
  },
  scoreDotsContainer: {
    flexDirection: 'row',
    gap: moderateScale(3),
  },
  scoreDot: {
    flex: 1,
    height: moderateScale(6),
    borderRadius: moderateScale(3),
  },
  goIntenseContainer: {
    alignItems: 'center',
    marginBottom: moderateScale(12),
    marginTop: moderateScale(8),
  },
  goIntenseBadge: {
    flexDirection: 'row',
    width: moderateScale(130),
    paddingTop: moderateScale(9),
    paddingBottom: moderateScale(9),
    paddingLeft: moderateScale(13),
    paddingRight: moderateScale(10),
    alignItems: 'center',
    gap: moderateScale(8),
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.30)',
    backgroundColor: 'rgba(16, 185, 129, 0.20)',
    marginTop: moderateScale(10),
  },
  goIntenseDot: {
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: moderateScale(3345),
    backgroundColor: Colors.tertiary5,
    marginRight: moderateScale(10),
    marginLeft:moderateScale(2),
    opacity: 0.7,
  },
  goIntenseText: {
    fontFamily: Fonts.InterSemiBold,
    fontSize: moderateScale(12),
    color: Colors.tertiary5,
  },
  energyDescription: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(14),
    lineHeight: moderateScale(18),
    marginBottom: moderateScale(20),
  },
  TextCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingLeft: moderateScale(10),
  },
  keyDriversTitle: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(12),
    marginBottom: moderateScale(5),
  },
  keyDriverCard: {
    borderRadius: 16,
    borderWidth: 0,
    borderColor: '#E5E7EB',
    paddingHorizontal: moderateScale(14),
    paddingTop: moderateScale(12),
    paddingBottom: moderateScale(10),
    marginBottom: moderateScale(8),
  },
  keyDriverTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(8),
  },
  keyDriverIconContainer: {
    width: moderateScale(40),
    height: moderateScale(40),
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
    borderRadius: 12,
  },
  keyDriverMiddle: {
    flex: 1,
    marginLeft: moderateScale(10),
  },
  keyDriverTitle: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(14),
  },
  keyDriverSubtitle: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(14),
    marginTop: moderateScale(1),
  },
  keyDriverRight: {
    alignItems: 'flex-end',
  },
  keyDriverValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  keyDriverValue: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(18),
  },
  keyDriverValueUnit: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(14),
  },
  keyDriverStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(4),
  },
  keyDriverStatus: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(14),
  },
  keyDriverBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(10),
  },
  keyDriverProgressContainer: {
    flex: 1,
    height: moderateScale(5),
    backgroundColor: Colors.gray19,
    borderRadius: 9999,
    borderWidth: 0,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  keyDriverProgressFill: {
    height: '100%',
    borderRadius: 9999,
    overflow: 'hidden',
  },
  keyDriverBaseline: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(12),
  },
  // Start New Workout Button
  startWorkoutShadow: {
    marginTop: moderateScale(25),
    marginBottom: moderateScale(0),
    borderRadius: 16,
    backgroundColor: '#10B981',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.9,
    shadowRadius: 15,
    elevation: 15,
  },
  startWorkoutButton: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  startWorkoutGradientWrapper: {
    height: moderateScale(52),
    borderRadius: 16,
    overflow: 'hidden',
  },
  startWorkoutContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIcon: {
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: moderateScale(10),
  },
  playTriangle: {
    width: 0,
    height: 0,
    borderLeftWidth: moderateScale(12),
    borderTopWidth: moderateScale(7),
    borderBottomWidth: moderateScale(7),
    borderLeftColor: Colors.white,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
  },
  startWorkoutText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(16),
    color: Colors.white,
  },
  // Insights Card Styles
  insightsCardWrapper: {
    marginHorizontal: moderateScale(12),
    marginTop: moderateScale(14),
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.30)',
  },
  insightsCardContent: {
    padding: moderateScale(16),
    paddingLeft: moderateScale(10),
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  insightsIcon: {
    width: moderateScale(36),
    height: moderateScale(36),
    borderRadius: moderateScale(12),
    justifyContent: 'center',
    alignItems: 'center',
  },
  insightsIconText: {
    fontSize: moderateScale(16),
  },
  insightsContent: {
    flex: 1,
    marginLeft: moderateScale(5),
  },
  insightsTitle: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(14),
    marginBottom: moderateScale(3),
  },
  insightsText: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(13),
    lineHeight: moderateScale(23),
  },
  // Vitals Section Styles
  vitalsSectionWrapper: {
    marginHorizontal: moderateScale(12),
    marginTop: moderateScale(2),
    borderWidth: 0.33,
    borderColor: 'rgba(55, 65, 81, 0.30)',
  },
  vitalsSectionContent: {
    padding: moderateScale(16),
    paddingTop: moderateScale(30),
    paddingHorizontal: moderateScale(14),
    paddingBottom: moderateScale(5),
  },
  sectionHeader: {
    marginBottom: moderateScale(12),
    paddingHorizontal: moderateScale(12),
    paddingTop: moderateScale(25),
  },
  sectionTitle: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(20),
    textAlign: 'left',
  },
  sectionDate: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(12),
    marginTop: moderateScale(2),
  },
  heartRateCardWrapper: {
    borderRadius: moderateScale(16),
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.20)',
    marginBottom: moderateScale(12),
  },
  heartRateCardContent: {
    padding: moderateScale(14),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  heartIconBg: {
    width: moderateScale(36),
    height: moderateScale(36),
    borderRadius: moderateScale(1560),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: moderateScale(10),
  },
  heartRateTitleContainer: {
    flex: 1,
  },
  heartRateLeft: {
    flex: 1,
  },
  heartRateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(10),
  },
  heartRateLabel: {
    fontFamily: 'Inter',
    fontSize: moderateScale(12),
    fontWeight: '400',
    lineHeight: moderateScale(16),
    color: '#9CA3AF',
  },
  heartRateLiveContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: moderateScale(6),
  },
  heartRateDot: {
    width: moderateScale(6),
    height: moderateScale(6),
    borderRadius: 9999,
    backgroundColor: '#EF4444',
    opacity: 0.9894,
    marginRight: moderateScale(4),
  },
  heartRateLiveText: {
    fontFamily: 'Inter',
    fontSize: moderateScale(10),
    fontWeight: '500',
    lineHeight: moderateScale(15),
    color: '#F87171',
  },
  heartRateGraph: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: moderateScale(70),
    gap: moderateScale(3),
    marginTop: moderateScale(10),
  },
  heartRateBar: {
    width: moderateScale(6),
    borderRadius: moderateScale(3),
  },
  heartRateRight: {
    alignItems: 'flex-end',
  },
  heartRateValue: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(38),
    lineHeight: moderateScale(42),
  },
  heartRateUnit: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(12),
  },
  vitalsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: moderateScale(6),
    justifyContent: 'space-between',
  },
  vitalCard: {
    width: '48.5%',
    borderRadius: 12,
    padding: moderateScale(12),
    marginTop: moderateScale(5),
  },
  vitalCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(8),
  },
  vitalIconBg: {
    width: moderateScale(28),
    height: moderateScale(28),
    borderRadius: moderateScale(8),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: moderateScale(6),
  },
  vitalIconEmoji: {
    fontSize: moderateScale(16),
  },
  vitalLabel: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(13),
  },
  vitalValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  vitalValue: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(28),
    marginRight: moderateScale(12),
  },
  vitalUnit: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(14),
  },
  vitalChange: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(10),
    marginTop: moderateScale(8),
  },
  statusIndicatorsCard: {
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(8),
    paddingLeft: moderateScale(10),
    paddingRight: moderateScale(80),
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
    marginRight: moderateScale(0),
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
  // Today's Activity Section Styles
  activitySection: {
    marginHorizontal: moderateScale(12),
    marginTop: moderateScale(40),
  },
  activityGrid: {
    marginTop: moderateScale(12),
    gap: moderateScale(10),
  },
  activityCardWrapper: {
    borderWidth: 0.33,
    borderColor: 'rgba(55, 65, 81, 0.30)',
  },
  activityCardContent: {
    padding: moderateScale(8),
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: moderateScale(14),
  },
  activityIconBg: {
    width: moderateScale(44),
    height: moderateScale(44),
    borderRadius: moderateScale(12),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: moderateScale(12),
  },
  activityIconEmoji: {
    fontSize: moderateScale(20),
  },
  activityInfo: {
    flex: 1,
    marginLeft: moderateScale(10),
  },
  activityLabel: {
    fontFamily: 'Inter',
    fontSize: moderateScale(14),
    fontWeight: '500',
  },
  activitySubLabel: {
    fontFamily: 'Inter',
    fontSize: moderateScale(14),
    fontWeight: '500',
  },
  activityValueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  activityValue: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(28),
    marginRight: moderateScale(12),
    width: moderateScale(75),
    textAlign: 'right',
  },
  activityUnit: {
    fontFamily: 'Inter',
    fontSize: moderateScale(14),
    fontWeight: '400',
    width: moderateScale(40),
    textAlign: 'left',
  },
  // Recommended Programs Section Styles
  programsSection: {
    marginTop: moderateScale(40),
    paddingHorizontal: moderateScale(12),
  },
  sectionTitlePadded: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(20),
    marginBottom: moderateScale(16),
  },
  programCard: {
    borderRadius: moderateScale(16),
    marginBottom: moderateScale(12),
    overflow: 'hidden',
  },
  programImageWrapper: {
    height: moderateScale(140),
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0.9,
    borderTopLeftRadius: moderateScale(16),
    borderTopRightRadius: moderateScale(16),
    overflow: 'hidden',
  },
  programIconContainer: {
    width: moderateScale(60),
    height: moderateScale(60),
    justifyContent: 'center',
    alignItems: 'center',
  },
  programIconText: {
    fontSize: moderateScale(40),
    opacity: 0.7,
  },
  programContent: {
    padding: moderateScale(12),
    borderBottomLeftRadius: moderateScale(16),
    borderBottomRightRadius: moderateScale(16),
    marginBottom: moderateScale(10),
    borderWidth: 0,
    borderColor: '#E5E7EB',
    backgroundColor: 'transparent',
  },
  programTitle: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(16),
    marginBottom: moderateScale(4),
  },
  programSubtitle: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(13),
    marginBottom: moderateScale(8),
  },
  programCalorieRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  programCalorieIcon: {
    fontSize: moderateScale(14),
    marginRight: moderateScale(4),
  },
  programCalorieText: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(13),
    marginLeft: moderateScale(6),
  },
  // Recent Workouts Section Styles
  recentSection: {
    marginHorizontal: moderateScale(12),
    marginTop: moderateScale(24),
    marginBottom: moderateScale(20),
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: moderateScale(10),
  },
  historyLink: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(13),
  },
  recentCardWrapper: {
    borderWidth: 0.33,
    borderColor: 'rgba(55, 65, 81, 0.30)',
    marginBottom: moderateScale(10),
  },
  recentCardContent: {
    padding: moderateScale(14),
    flexDirection: 'row',
    alignItems: 'center',
  },
  recentIconWrapper: {
    width: moderateScale(44),
    height: moderateScale(44),
    borderRadius: 16,
    overflow: 'hidden',
  },
  recentIconGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recentIconEmoji: {
    fontSize: moderateScale(18),
  },
  recentInfo: {
    flex: 1,
    marginLeft: moderateScale(10),
  },
  recentTitle: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(13),
  },
  recentSubtitle: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(11),
    marginTop: moderateScale(1),
  },
  recentTime: {
    alignItems: 'flex-end',
  },
  recentTimeLabel: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(10),
  },
  recentTimeValue: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(12),
    marginTop: moderateScale(1),
  },
  // Light Mode Styles
  vitalsSectionLight: {
    borderWidth: 1,
    borderColor: 'rgba(226, 232, 240, 0.8)',
  },
  activityCardLight: {
    borderWidth: 1,
    borderColor: 'rgba(226, 232, 240, 0.8)',
  },
  recentCardLight: {
    borderWidth: 1,
    borderColor: 'rgba(226, 232, 240, 0.8)',
  },
  // Daily Check-In Modal Styles
  checkInModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: moderateScale(20),
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 0) + moderateScale(20) : moderateScale(40),
    paddingBottom: moderateScale(40),
  },
  checkInModalContainer: {
    width: '100%',
    maxHeight: '90%',
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#826d58',
  },
  checkInModalContentWrapper: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  checkInModalScrollView: {
    flexGrow: 0,
  },
  checkInModalContentInner: {
    paddingHorizontal: moderateScale(16),
    paddingTop: moderateScale(20),
    paddingBottom: moderateScale(20),
  },
  checkInModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(20),
  },
  checkInModalIconContainer: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: moderateScale(24),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: moderateScale(12),
    overflow: 'hidden',
  },
  checkInModalTitleContainer: {
    flex: 1,
  },
  checkInModalTitle: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(20),
    color: Colors.white,
  },
  checkInModalSubtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: moderateScale(2),
  },
  checkInModalSubtitle: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(14),
    color: Colors.white,
  },
  checkInModalDescription: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(12),
    color: '#9CA3AF',
  },
  checkInRatingContainer: {
    borderRadius: moderateScale(12),
    height: moderateScale(64),
    paddingTop:5,
    marginBottom:20,
  },
  checkInRatingLabel: {
    fontFamily: Fonts.InterMidum,
    fontSize: moderateScale(15),
    color: '#A8A8A8',
     paddingLeft:moderateScale(20),
    marginBottom: moderateScale(5),
  },
  checkInDotsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: moderateScale(0),
    paddingHorizontal:moderateScale(40),
  },
  checkInDot: {
    width: moderateScale(19),
    height: moderateScale(19),
    borderRadius: moderateScale(18),
  },
  checkInLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal:moderateScale(42),
    paddingTop:2,
  },
  checkInLowHighLabel: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(8),
    color: '#A8A8A8',
  },
  checkInModalButton: {
    marginTop: moderateScale(20),
    borderRadius: moderateScale(12),
    overflow: 'hidden',
  },
  checkInModalButtonWrapper: {
    paddingVertical: moderateScale(16),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: moderateScale(12),
    overflow: 'hidden',
  },
  checkInModalButtonText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(16),
    color: Colors.white,
  },
});
