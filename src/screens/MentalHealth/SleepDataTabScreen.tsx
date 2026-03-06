import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  Platform,
  ViewStyle,
} from 'react-native';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { AppText, AppView } from '@components/shared';
import { Colors, Fonts } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import MentalHealthHeaderBar from '@components/custom/MentalHealthHeaderBar';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Circle, Rect, Line, Text as SvgText, G, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import { AppIcons } from '@components/shared';
import { AwakeSvg, CoreSvg, DeepSvg, RemSvg, SavenDaysSvg, Hertone, Hrvsvgline, RespiratorySvg, SpoSvg, BodyTempSvg, VOmaxSvg, ArrowTop, ArrowBottom, HomeSvg, BloodOxygens, TrainingLoad, ActiveDays, BedSleep, StayProgess, ActivityRecovery,Respiratorysvgs,SecondSvg,Thirdsvg } from '@svgs/index';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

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

// GradientBox Component for graph cards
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
  // iOS fallback - blend colors
  const fallbackColor = colors.length >= 2 ? colors[0] : colors[0] || 'transparent';
  return (
    <View style={[style, { backgroundColor: fallbackColor }]} onLayout={onLayout}>
      {children}
    </View>
  );
};

// GradientSegment for zone progress bar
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
  return <View style={[style, { backgroundColor: colors[0] }]} />;
};

// Gradient Colors Helper
const getGradientColors = (isDark: boolean) => ({
  vitalsSectionBg1: isDark ? 'rgba(31, 41, 55, 0.80)' : '#FFFFFF',
  vitalsSectionBg2: isDark ? 'rgba(17, 24, 39, 0.80)' : '#F8FAFC',
});

// Icon Background Colors
const ICON_BG_COLORS = {
  Heartcolor: 'rgba(239, 68, 68, 0.20)',
  vitalColor1: 'rgba(248, 113, 113, 0.20)',
  vitalColor2: 'rgba(168, 85, 247, 0.20)',
  vitalColor3: 'rgba(6, 182, 212, 0.20)',
  vitalColor4: 'rgba(59, 130, 246, 0.20)',
  vitalColor5: 'rgba(245, 158, 11, 0.20)',
  vitalColor6: 'rgba(34, 211, 238, 0.20)',
};

interface ProgressBarProps {
  label: string;
  percentage: number;
  colors: string[];
  isLightMode: boolean;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ label, percentage, colors, isLightMode }) => {
  return (
    <View style={styles.progressBarContainer}>
      <View style={styles.progressBarHeader}>
        <AppText style={[styles.progressLabel, { color: isLightMode ? '#374151' : 'rgba(255, 255, 255, 0.70)' }]}>
          {label}
        </AppText>
        <AppText style={[styles.progressPercentage, { color: isLightMode ? '#374151' : Colors.white }]}>
          {percentage}%
        </AppText>
      </View>
      <View style={[styles.progressBarTrack, { backgroundColor: isLightMode ? '#E5E7EB' : '#534c57' }]}>
        <LinearGradient
          colors={colors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.progressBarFill, { width: `${percentage}%` }]}
        />
      </View>
    </View>
  );
};

interface ScoreCircleProps {
  score: number;
  isLightMode: boolean;
}

const ScoreCircle: React.FC<ScoreCircleProps> = ({ score, isLightMode }) => {
  const size = moderateScale(100);
  const strokeWidth = moderateScale(8);
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const progress = (score / 100) * circumference;
  const center = size / 2;

  return (
    <View style={styles.scoreCircleContainer}>
      <Svg width={size} height={size}>
        <Defs>
          <SvgLinearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <Stop offset="0%" stopColor="#5714F2" />
            <Stop offset="100%" stopColor="#5714F2" />
          </SvgLinearGradient>
        </Defs>

        {/* Background circle */}
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={isLightMode ? '#E5E7EB' : '#2D2D2D'}
          strokeWidth={strokeWidth}
          fill="none"
        />

        {/* Progress circle */}
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke="url(#scoreGradient)"
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={`${progress} ${circumference - progress}`}
          strokeDashoffset={circumference / 4}
          strokeLinecap="round"
          rotation="-90"
          origin={`${center}, ${center}`}
        />
      </Svg>

      <View style={styles.scoreTextContainer}>
        <AppText style={[styles.scoreNumber, { color: isLightMode ? '#1F2937' : Colors.white }]}>
          {score}
        </AppText>
        <AppText style={[styles.scoreLabel, { color: isLightMode ? '#6B7280' : '#9CA3AF' }]}>
          Score
        </AppText>
      </View>
    </View>
  );
};

// Sleep Stages Chart Component
interface SleepStagesChartProps {
  isLightMode: boolean;
}

const SleepStagesChart: React.FC<SleepStagesChartProps> = ({ isLightMode }) => {
  const chartWidth = SCREEN_WIDTH - moderateScale(90);
  const chartHeight = moderateScale(180);
  const leftPadding = moderateScale(50);
  const rightPadding = moderateScale(30);
  const topPadding = moderateScale(10);
  const bottomPadding = moderateScale(30);

  const stages = ['Awake', 'REM', 'Core', 'Deep'];
  const stageHeight = (chartHeight - topPadding - bottomPadding) / 4;

  const stageColors = {
    Awake: '#FFCF02',
    REM: '#00FFDD',
    Core: '#8D26A4',
    Deep: '#461CA8',
  };

  const timeLabels = ['12:00am', '1 AM', '3 AM', '5 AM', '6:45am'];
  const gridLineColor = isLightMode ? '#E5E7EB' : '#3D3D3D';
   
  const textColor = isLightMode ? '#6B7280' : '#9CA3AF';

  // Sample sleep data segments (start%, end%, stage)
  const sleepSegments = [
    { start: 0, end: 8, stage: 'Core' },
    { start: 8, end: 15, stage: 'Deep' },
    { start: 15, end: 22, stage: 'Core' },
    { start: 22, end: 30, stage: 'REM' },
    { start: 30, end: 35, stage: 'Core' },
    { start: 35, end: 40, stage: 'Awake' },
    { start: 40, end: 48, stage: 'Core' },
    { start: 48, end: 55, stage: 'REM' },
    { start: 55, end: 62, stage: 'Core' },
    { start: 62, end: 68, stage: 'Deep' },
    { start: 68, end: 75, stage: 'Core' },
    { start: 75, end: 80, stage: 'Awake' },
    { start: 80, end: 88, stage: 'Core' },
    { start: 88, end: 95, stage: 'REM' },
    { start: 95, end: 100, stage: 'Core' },
  ];

  const getStageY = (stage: string) => {
    const index = stages.indexOf(stage);
    return topPadding + (index * stageHeight) + (stageHeight / 2);
  };

  const availableWidth = chartWidth - leftPadding - rightPadding;

  return (
    <View style={styles.chartContainer}>
      <Svg width={chartWidth} height={chartHeight}>
        {/* Horizontal grid lines */}
        {stages.map((stage, index) => (
          <G key={stage}>
            <Line
              x1={leftPadding}
              y1={topPadding + (index * stageHeight) + (stageHeight / 2)}
              x2={chartWidth - rightPadding}
              y2={topPadding + (index * stageHeight) + (stageHeight / 2)}
              stroke={gridLineColor}
              strokeWidth={1}
            />
            <SvgText
              x={leftPadding - 8}
              y={topPadding + (index * stageHeight) + (stageHeight / 2) + 4}
              fill={'#8D8D94'}
              fontSize={moderateScale(11)}
              textAnchor="end"
            >
              {stage}
            </SvgText>
          </G>
        ))}

        {/* Sleep stage bars with connecting lines */}
        {sleepSegments.map((segment, index) => {
          const x = leftPadding + (segment.start / 100) * availableWidth;
          const width = ((segment.end - segment.start) / 100) * availableWidth;
          const y = getStageY(segment.stage);
          const barHeight = moderateScale(18);

          // Draw connecting line to next segment
          const nextSegment = sleepSegments[index + 1];

          return (
            <G key={index}>
              {/* Bar */}
              <Rect
                x={x}
                y={y - barHeight / 2}
                width={width}
                height={barHeight}
                fill={stageColors[segment.stage as keyof typeof stageColors]}
                rx={2}
              />

              {/* Connecting line to next segment */}
              {nextSegment && (
                <Line
                  x1={x + width}
                  y1={y}
                  x2={x + width}
                  y2={getStageY(nextSegment.stage)}
                  stroke={stageColors[segment.stage as keyof typeof stageColors]}
                  strokeWidth={2}
                />
              )}
            </G>
          );
        })}

        {/* Time labels */}
        {timeLabels.map((label, index) => {
          const x = leftPadding + (index / (timeLabels.length - 1)) * availableWidth;
          const isFirstLabel = index === 0;
          const isLastLabel = index === timeLabels.length - 1;
          const isEndLabel = isFirstLabel || isLastLabel;
          const labelWidth = moderateScale(52);
          const labelHeight = moderateScale(20);
          const textY = chartHeight - 6;
          const rectY = textY - labelHeight + 6;

          // Adjust x position for end labels to prevent cutoff
          const rectX = isFirstLabel
            ? x - moderateScale(4)  // Shift first label slightly right
            : isLastLabel
              ? x - labelWidth + moderateScale(4)  // Align last label to left of x
              : x - labelWidth / 2;

          const textX = isFirstLabel
            ? x + labelWidth / 2 - moderateScale(4)
            : isLastLabel
              ? x - labelWidth / 2 + moderateScale(4)
              : x;

          return (
            <G key={label}>
              {/* Background for first label (12:00am) */}
              {isFirstLabel && (
                <Rect
                  x={rectX}
                  y={rectY}
                  width={labelWidth}
                  height={labelHeight}
                  rx={moderateScale(6)}
                  ry={moderateScale(6)}
                  fill="#5714F2"
                />
              )}
              {/* Background for last label (6:45am) */}
              {isLastLabel && (
                <Rect
                  x={rectX}
                  y={rectY}
                  width={labelWidth}
                  height={labelHeight}
                  rx={moderateScale(4)}
                  ry={moderateScale(4)}
                  fill="#FBAE18"
                />
              )}
              <SvgText
                x={textX}
                y={textY}
                fill={isEndLabel ? Colors.white : '#8D8D94'}
                fontSize={moderateScale(10)}
                fontFamily={Fonts.OutfitMedium}
                textAnchor="middle"
                fontWeight={isEndLabel ? '500' : 'normal'}
              >
                {label}
              </SvgText>
            </G>
          );
        })}
      </Svg>
    </View>
  );
};

// Helper function to parse duration string to minutes
const parseDurationToMinutes = (duration: string): number => {
  let totalMinutes = 0;

  // Match hours (e.g., "2 hr" or "2hr")
  const hourMatch = duration.match(/(\d+)\s*hr?/i);
  if (hourMatch) {
    totalMinutes += parseInt(hourMatch[1], 10) * 60;
  }

  // Match minutes (e.g., "40 min" or "40min")
  const minMatch = duration.match(/(\d+)\s*min/i);
  if (minMatch) {
    totalMinutes += parseInt(minMatch[1], 10);
  }

  return totalMinutes;
};

// Helper function to calculate dynamic width based on duration
const calculateBarWidth = (
  duration: string,
  maxMinutes: number,
  maxWidth: number = moderateScale(120),
  minWidth: number = moderateScale(8)
): number => {
  const minutes = parseDurationToMinutes(duration);
  return Math.max(minWidth, (minutes / maxMinutes) * maxWidth);
};

// Sleep Stages Legend Component
interface SleepStagesLegendProps {
  sleepData: SleepData;
  isLightMode: boolean;
}

const SleepStagesLegend: React.FC<SleepStagesLegendProps> = ({ sleepData, isLightMode }) => {
  // Calculate max minutes from all stages for proportional sizing
  const allDurations = [
    sleepData.stages.awake,
    sleepData.stages.rem,
    sleepData.stages.core,
    sleepData.stages.deep,
  ];
  const maxMinutes = Math.max(...allDurations.map(parseDurationToMinutes), 1);
  const barHeight = moderateScale(22);

  return (
    <View style={styles.sleepStagesLegend}>
      <View style={[styles.legendBarRow,{marginLeft:22}]}>
        <AwakeSvg
          width={calculateBarWidth(sleepData.stages.awake, maxMinutes)}
          height={barHeight}
        />
        <AppText style={[styles.legendBarLabel, { color: isLightMode ? '#374151' : Colors.white,marginLeft:12 }]}>
          Awake   {sleepData.stages.awake}
        </AppText>
      
      </View>
      <View style={styles.legendBarRow}>
        <RemSvg
          width={calculateBarWidth(sleepData.stages.rem, maxMinutes)}
          height={barHeight}
        />
        <AppText style={[styles.legendBarLabel, { color: isLightMode ? '#374151' : Colors.white,marginLeft:-9 }]}>
          REM  {sleepData.stages.rem}
        </AppText>
      </View>
      <View style={[styles.legendBarRow, { marginLeft: -10 }]}>
        <CoreSvg
          width={calculateBarWidth(sleepData.stages.core, maxMinutes)}
          height={barHeight}
        />
        <AppText style={[styles.legendBarLabel, { color: isLightMode ? '#374151' : Colors.white,marginLeft:-15 }]}>
          Core  {sleepData.stages.core}
        </AppText>
       
      </View>
      <View style={[styles.legendBarRow, { marginLeft: 10, }]}>
        <DeepSvg
          width={calculateBarWidth(sleepData.stages.deep, maxMinutes)}
          height={barHeight}
        />
        <AppText style={[styles.legendBarLabel, { color: isLightMode ? '#374151' : Colors.white }]}>
          Deep  {sleepData.stages.deep}
        </AppText>
      </View>


      {/* Awake */}
      {/* <View style={styles.legendBarRow}>
        <AwakeSvg
          width={calculateBarWidth(sleepData.stages.awake, maxMinutes)}
          height={barHeight}
        />
        <AppText style={[styles.legendBarLabel, { color: isLightMode ? '#374151' : Colors.white }]}>
          Awake
        </AppText>
        <AppText style={[styles.legendBarDuration, { color: isLightMode ? '#6B7280' : '#A7A7A7' }]}>
          {sleepData.stages.awake}
        </AppText>
      </View> */}

      {/* REM */}


      {/* Core */}
      {/* <View style={styles.legendBarRow}>
        <CoreSvg
          width={calculateBarWidth(sleepData.stages.core, maxMinutes)}
          height={barHeight}
        />
        <AppText style={[styles.legendBarLabel, { color: isLightMode ? '#374151' : Colors.white }]}>
          Core
        </AppText>
        <AppText style={[styles.legendBarDuration, { color: isLightMode ? '#6B7280' : '#A7A7A7' }]}>
          {sleepData.stages.core}
        </AppText>
      </View> */}

      {/* Deep */}
      {/* <View style={styles.legendBarRow}>
        <DeepSvg
          width={calculateBarWidth(sleepData.stages.deep, maxMinutes)}
          height={barHeight}
        />
        <AppText style={[styles.legendBarLabel, { color: isLightMode ? '#374151' : Colors.white }]}>
          Deep
        </AppText>
        <AppText style={[styles.legendBarDuration, { color: isLightMode ? '#6B7280' : '#A7A7A7' }]}>
          {sleepData.stages.deep}
        </AppText>
      </View> */}
    </View>
  );
};

// Sleep Statistics Card Component
interface SleepStatisticsCardProps {
  sleepData: SleepData;
  isLightMode: boolean;
  cardBg: string;
  cardBorder: string;
}

const SleepStatisticsCard: React.FC<SleepStatisticsCardProps> = ({ sleepData, isLightMode, cardBg, cardBorder }) => {
  // Calculate total sleep time in minutes
  const totalSleepMinutes = sleepData.timeAsleep.hours * 60 + sleepData.timeAsleep.minutes;

  // Parse each stage duration to minutes
  const remMinutes = parseDurationToMinutes(sleepData.stages.rem);
  const coreMinutes = parseDurationToMinutes(sleepData.stages.core);
  const deepMinutes = parseDurationToMinutes(sleepData.stages.deep);
  const awakeMinutes = parseDurationToMinutes(sleepData.stages.awake);

  // Calculate percentages (relative to 8 hours = 480 minutes as ideal sleep)
  const idealSleepMinutes = 480;
  const totalSleepPercent = Math.min((totalSleepMinutes / idealSleepMinutes) * 100, 100);
  const sleepQualityPercent = sleepData.score;
  const restfulnessPercent = sleepData.efficiency;

  // Calculate stage percentages - scaled for visual representation
  // REM ideal: ~2 hours (120 min), Core ideal: ~4 hours (240 min), Deep ideal: ~1.5 hours (90 min)
  const remPercent = Math.min((remMinutes / 180) * 100, 100); // relative to 3hr max
  const corePercent = Math.min((coreMinutes / 270) * 100, 100); // relative to 4.5hr max
  const deepPercent = Math.min((deepMinutes / 120) * 100, 100); // relative to 2hr max
  const awakePercent = Math.min((awakeMinutes / 60) * 100, 100); // relative to 1hr max

  // Format total sleep time
  const totalSleepDisplay = `${sleepData.timeAsleep.hours} hr ${sleepData.timeAsleep.minutes} min`;

  // Get restfulness label based on efficiency
  const getRestfulnessLabel = (efficiency: number) => {
    if (efficiency >= 85) return 'Optimal';
    if (efficiency >= 70) return 'Good';
    if (efficiency >= 55) return 'Fair';
    return 'Poor';
  };

  const statsData = [
    { label: 'Total Sleep', value: totalSleepDisplay, percent: totalSleepPercent },
    { label: 'Sleep Quality', value: `${sleepQualityPercent}%`, percent: sleepQualityPercent },
    { label: 'Restfulness', value: getRestfulnessLabel(restfulnessPercent), percent: restfulnessPercent },
    { label: 'REM Sleep', value: sleepData.stages.rem, percent: remPercent },
    { label: 'Core Sleep', value: sleepData.stages.core, percent: corePercent },
    { label: 'Deep Sleep', value: sleepData.stages.deep, percent: deepPercent },
    { label: 'Awake', value: sleepData.stages.awake, percent: awakePercent },
  ];

  return (
    <View style={[styles.card, styles.sleepStatsCard, { borderColor: cardBorder, borderWidth: isLightMode ? 1 : 0 }]}>
      <LinearGradient
        colors={isLightMode ? [cardBg, cardBg] : ['rgba(36, 36, 36, 0.75)', 'rgba(95, 83, 104, 0.75)']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />
      {statsData.map((stat, index) => (
        <View key={index} style={[styles.statItem, index === statsData.length - 1 && { marginBottom: 0 }]}>
          <View style={styles.statHeader}>
            <AppText style={[styles.statLabel, { color: isLightMode ? '#1F2937' : Colors.white }]}>
              {stat.label}
            </AppText>
            <AppText style={[styles.statValue, { color: isLightMode ? '#6B7280' : '#FFFFFF' }]}>
              {stat.value}
            </AppText>
          </View>
          <View style={[styles.statProgressTrack,{ backgroundColor: isLightMode ? '#E5E7EB' : '#6B6A6A'}]}>
            <LinearGradient
              colors={['#A57FFE', '#320C8C']}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={[styles.statProgressFill, { width: `${Math.min(stat.percent, 100)}%` }]}
            />
          </View>
        </View>
      ))}
    </View>
  );
};

// Sleep Data Interface
interface SleepData {
  score: number;
  changePercentage: number;
  duration: number;
  consistency: number;
  efficiency: number;
  streakDays: number;
  timeAsleep: {
    hours: number;
    minutes: number;
    totalHours: number;
    totalMinutes: number;
    date: string;
  };
  stages: {
    awake: string;
    rem: string;
    core: string;
    deep: string;
  };
}

export default function SleepDataTabScreen() {
  const { theme, mode } = useTheme();
  const isLightMode = mode === 'light';
  const insets = useSafeAreaInsets();

  const sleepData: SleepData = {
    score: 83,
    changePercentage: 5,
    duration: 95,
    consistency: 92,
    efficiency: 85,
    streakDays: 7,
    timeAsleep: {
      hours: 7,
      minutes: 45,
      totalHours: 8,
      totalMinutes: 11,
      date: 'Jan. 20, 2026',
    },
    stages: {
      awake: '7 min',
      rem: '2 hr 40 min',
      core: '3 hr 33 min',
      deep: '1 hr 5 min',
    },
  };

  const cardBg = isLightMode ? '#FFFFFF' : '#1C1C1E';
  const cardBorder = isLightMode ? 'rgba(0, 0, 0, 0.1)' : 'rgba(255, 255, 255, 0.1)';
  const isDarkMode = !isLightMode;
  const GRADIENT_COLORS = getGradientColors(isDarkMode);
  const subtextColor = '#6B7280';

  // Chart width state
  const [chartWidth, setChartWidth] = useState(SCREEN_WIDTH - moderateScale(60));
  const onCardLayout = (event: any) => {
    const { width } = event.nativeEvent.layout;
    setChartWidth(width - moderateScale(20));
  };

  // Chart Data States
  const [rhrData] = useState({
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{ data: [62, 65, 63, 64, 62, 63, 62] }],
  });

  const [spo2Data] = useState({
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{ data: [97, 98, 98, 97, 99, 98, 98] }],
  });

  const [trainingLoadData] = useState({
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{ data: [280, 260, 290, 300, 320, 350, 340] }],
  });

  const [hrvData] = useState({
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{ data: [54, 52, 56, 58, 57, 59, 58] }],
  });

  const [recoveryData] = useState({
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{ data: [65, 62, 60, 58, 62, 55, 58] }],
  });

  const [energyData] = useState({
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{ data: [62, 58, 60, 55, 58, 62, 60] }],
  });

  const [activeDaysData] = useState({
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{ data: [1, 3, 5, 1, 2, 0, 0] }],
  });

  const [heartRateRecoveryData] = useState({
    labels: ['0', '1', '2', '3', '4', '5'],
    datasets: [{ data: [168, 145, 125, 110, 100, 92] }],
  });

  const [heartRateZonesData] = useState({
    avgBpm: 162,
    sliderPosition: 65,
    zones: [
      { name: 'Zone 1 - Recovery', range: '50-60% HRmax (100-120 BPM)', time: '40m', percent: '19%', colors: ['#3B82F6', '#2563EB'], indicatorColor: '#3B82F6' },
      { name: 'Zone 2 - Aerobic', range: '60-70% HRmax (120-140 BPM)', time: '75m', percent: '36%', colors: ['#22C55E', '#16A34A'], indicatorColor: '#22C55E' },
      { name: 'Zone 3 - Tempo', range: '70-80% HRmax (140-160 BPM)', time: '55m', percent: '26%', colors: ['#F6BC41', '#FFB00C'], indicatorColor: '#FBBF24' },
      { name: 'Zone 4 - Threshold', range: '80-90% HRmax (160-180 BPM)', time: '30m', percent: '14%', colors: ['#F97316', '#EA580C'], indicatorColor: '#F97316', highlight: true },
      { name: 'Zone 5 - Maximum', range: '90-100% HRmax (180-200 BPM)', time: '10m', percent: '5%', colors: ['#E52A2A', '#E30B0B'], indicatorColor: '#EF4444' },
    ],
    totalActiveTime: '3hr 43 min',
  });

  const [bodyTempData] = useState({
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{ data: [65, 62, 64, 60, 58, 62, 61] }],
  });

  const [sleepChartData] = useState({
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{ data: [6.5, 7, 7.5, 7, 6.5, 8, 7.5] }],
  });

    const [sleepChartDatatwo] = useState({
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{ data: [25, 75,50, 45,75,67, 100, ] }],
  });

  const [selectedZoneIndex, setSelectedZoneIndex] = useState<number | null>(3);

  // Vitals Section Component
  const VitalsSection = () => (
      <View style={styles.vitalsGrid}>
        <View style={styles.vitalCard}>
          <LinearGradient
            colors={isDarkMode ? ['rgba(36, 36, 36, 0.75)', 'rgba(95, 83, 104, 0.75)'] : [theme.homeSubBg || '#F8FAFC', theme.homeSubBg || '#F8FAFC']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />
          <View style={styles.vitalCardHeader}>
            <View style={[styles.vitalIconBg, { backgroundColor: ICON_BG_COLORS.vitalColor1 }]}>
              <Hertone />
            </View>
            <AppText style={[styles.vitalLabel, { color: theme.heartrate || '#9CA3AF' }]}>RHR</AppText>
          </View>
          <View style={styles.vitalValueRow}>
            <AppText style={[styles.vitalValue, { color: theme.text }]}>58</AppText>
            <AppText style={[styles.vitalUnit, { color: subtextColor }]}>BPM</AppText>
          </View>
          <AppText style={[styles.vitalChange, { color: Colors.tertiary88 || '#10B981' }]}><ArrowTop /> +1 BPM  <AppText style={{ color: subtextColor }}>  24hr change</AppText></AppText>
        </View>

        <View style={styles.vitalCard}>
          <LinearGradient
            colors={isDarkMode ? ['rgba(36, 36, 36, 0.75)', 'rgba(95, 83, 104, 0.75)'] : [theme.homeSubBg || '#F8FAFC', theme.homeSubBg || '#F8FAFC']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />
          <View style={styles.vitalCardHeader}>
            <View style={[styles.vitalIconBg, { backgroundColor: ICON_BG_COLORS.vitalColor2 }]}>
              <Hrvsvgline />
            </View>
            <AppText style={[styles.vitalLabel, { color: theme.heartrate || '#9CA3AF' }]}>HRV</AppText>
          </View>
          <View style={styles.vitalValueRow}>
            <AppText style={[styles.vitalValue, { color: theme.text }]}>64</AppText>
            <AppText style={[styles.vitalUnit, { color: subtextColor }]}>MS</AppText>
          </View>
          <AppText style={[styles.vitalChange, { color: Colors.danger88 || '#EF4444' }]}><ArrowBottom /> -0.5 MS  <AppText style={{ color: subtextColor }}>  24hr change</AppText></AppText>
        </View>

        <View style={styles.vitalCard}>
          <LinearGradient
            colors={isDarkMode ? ['rgba(36, 36, 36, 0.75)', 'rgba(95, 83, 104, 0.75)'] : [theme.homeSubBg || '#F8FAFC', theme.homeSubBg || '#F8FAFC']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />
          <View style={styles.vitalCardHeader}>
            <View style={[styles.vitalIconBg, { backgroundColor: ICON_BG_COLORS.vitalColor3 }]}>
              <RespiratorySvg />
            </View>
            <AppText style={[styles.vitalLabel, { color: theme.heartrate || '#9CA3AF' }]}>Respiratory</AppText>
          </View>
          <View style={styles.vitalValueRow}>
            <AppText style={[styles.vitalValue, { color: theme.text }]}>16</AppText>
            <AppText style={[styles.vitalUnit, { color: subtextColor }]}>BPM</AppText>
          </View>
          <AppText style={[styles.vitalChange, { color: Colors.danger88 || '#EF4444' }]}><ArrowBottom /> -2 BPM  <AppText style={{ color: subtextColor }}>  24hr change</AppText></AppText>
        </View>

        <View style={styles.vitalCard}>
          <LinearGradient
            colors={isDarkMode ? ['rgba(36, 36, 36, 0.75)', 'rgba(95, 83, 104, 0.75)'] : [theme.homeSubBg || '#F8FAFC', theme.homeSubBg || '#F8FAFC']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />
          <View style={styles.vitalCardHeader}>
            <View style={[styles.vitalIconBg, { backgroundColor: ICON_BG_COLORS.vitalColor4 }]}>
              <SpoSvg />
            </View>
            <AppText style={[styles.vitalLabel, { color: theme.heartrate || '#9CA3AF' }]}>SpO2</AppText>
          </View>
          <View style={styles.vitalValueRow}>
            <AppText style={[styles.vitalValue, { color: theme.text }]}>98</AppText>
            <AppText style={[styles.vitalUnit, { color: subtextColor }]}>%</AppText>
          </View>
          <AppText style={[styles.vitalChange, { color: Colors.tertiary88 || '#10B981' }]}><ArrowTop /> +1%  <AppText style={{ color: subtextColor }}>  24hr change</AppText></AppText>
        </View>

        <View style={styles.vitalCard}>
          <LinearGradient
            colors={isDarkMode ? ['rgba(36, 36, 36, 0.75)', 'rgba(95, 83, 104, 0.75)'] : [theme.homeSubBg || '#F8FAFC', theme.homeSubBg || '#F8FAFC']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />
          <View style={styles.vitalCardHeader}>
            <View style={[styles.vitalIconBg, { backgroundColor: ICON_BG_COLORS.vitalColor5 }]}>
              <BodyTempSvg />
            </View>
            <AppText style={[styles.vitalLabel, { color: theme.heartrate || '#9CA3AF' }]}>Body Temp</AppText>
          </View>
          <View style={styles.vitalValueRow}>
            <AppText style={[styles.vitalValue, { color: theme.text }]}>96</AppText>
            <AppText style={[styles.vitalUnit, { color: subtextColor }]}>°F</AppText>
          </View>
          <AppText style={[styles.vitalChange, { color: Colors.tertiary88 || '#10B981' }]}><ArrowTop /> +1°F  <AppText style={{ color: subtextColor }}>  24hr change</AppText></AppText>
        </View>

        <View style={styles.vitalCard}>
          <LinearGradient
            colors={isDarkMode ? ['rgba(36, 36, 36, 0.75)', 'rgba(95, 83, 104, 0.75)'] : [theme.homeSubBg || '#F8FAFC', theme.homeSubBg || '#F8FAFC']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />
          <View style={styles.vitalCardHeader}>
            <View style={[styles.vitalIconBg, { backgroundColor: 'rgba(137, 59, 246, 0.20)' }]}>
              <HomeSvg />
            </View>
            <AppText style={[styles.vitalLabel, { color: theme.text }]}>Room Temp</AppText>
          </View>
          <View style={styles.vitalValueRow}>
            <AppText style={[styles.vitalValue, { color: theme.text }]}>68</AppText>
            <AppText style={[styles.vitalUnit, { color: subtextColor }]}>°F</AppText>
          </View>
          <AppText style={[styles.vitalChange, { color: Colors.tertiary88 || '#10B981' }]}><ArrowTop /> +1%   <AppText style={{ color: subtextColor }}>  24hr change</AppText></AppText>
        </View>
      </View>
  );

  return (
    <AppView
      style={[
        styles.container,
        { backgroundColor: theme.homeBg, paddingTop: insets.top },
      ]}
    >
      <MentalHealthHeaderBar />

      <AppText style={[styles.title, { color: theme.text }]}>
        Sleep Data
      </AppText>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Sleep Quality Card */}
        <View style={[styles.card, { borderColor: cardBorder, borderWidth: isDarkMode ? 0 : 1 }]}>
          <LinearGradient
            colors={isLightMode ? [cardBg, cardBg] : ['rgba(36, 36, 36, 0.75)', 'rgba(95, 83, 104, 0.75)']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />
          {/* Header */}
          <View style={styles.cardHeader}>
            <View>
              <AppText style={[styles.cardTitle, { color: isLightMode ? '#1F2937' : Colors.white }]}>
                Sleep Quality
              </AppText>
              <AppText style={[styles.cardSubtitle, { color: isLightMode ? '#6B7280' : '#9CA3AF' }]}>
                Last Night
              </AppText>
            </View>
            <View style={styles.changeIndicator}>
              <AppIcons
                type="Feather"
                name={sleepData && sleepData.changePercentage >= 0 ? 'trending-up' : 'trending-down'}
                size={14}
                color={sleepData && sleepData.changePercentage >= 0 ? '#00FFDD' : '#EF4444'}
              />
              <AppText style={[styles.changeText, { color: sleepData && sleepData.changePercentage >= 0 ? '#00FFDD' : '#EF4444' }]}>
                {sleepData && sleepData.changePercentage >= 0 ? '+' : ''}{sleepData?.changePercentage ?? 0}%
              </AppText>
            </View>
          </View>

          {/* Main Content */}
          <View style={styles.mainContent}>
            {/* Score Circle */}
            <ScoreCircle score={sleepData?.score ?? 0} isLightMode={isLightMode} />

            {/* Progress Bars */}
            <View style={styles.progressBarsContainer}>
              <ProgressBar
                label="Duration"
                percentage={sleepData?.duration ?? 0}
                colors={['#5714F2', '#AF55FF']}
                isLightMode={isLightMode}
              />
              <ProgressBar
                label="Consistency"
                percentage={sleepData?.consistency ?? 0}
                colors={['#00FFDD', '#00B9A0']}
                isLightMode={isLightMode}
              />
              <ProgressBar
                label="Efficiency"
                percentage={sleepData?.efficiency ?? 0}
                colors={['#FE8C13', '#FFB75F']}
                isLightMode={isLightMode}
              />
            </View>
          </View>

          {/* Streak Section */}
          <View style={styles.streakContainer}>
            <View style={styles.streakIconContainer}>
              <View style={styles.streakIconBg}>
                <LinearGradient
                  colors={['#FDC700', '#FF6900']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={StyleSheet.absoluteFillObject}
                />
                <SavenDaysSvg />
              </View>
            </View>
            <View style={styles.streakTextContainer}>
              <AppText style={[styles.streakTitle, { color: isLightMode ? '#1F2937' : Colors.white }]}>
                {sleepData?.streakDays ?? 0} Day Streak!
              </AppText>
              <AppText style={[styles.streakSubtitle, { color: isLightMode ? '#6B7280' : '#9CA3AF' }]}>
                You've had quality sleep all week
              </AppText>
            </View>
          </View>
        </View>

        {/* Time Asleep Card */}
        <View style={[styles.card, styles.timeAsleepCard, { borderColor: cardBorder, borderWidth: isDarkMode ? 0 : 1 }]}>
          <LinearGradient
            colors={isLightMode ? [cardBg, cardBg] : ['rgba(36, 36, 36, 0.75)', 'rgba(95, 83, 104, 0.75)']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />
          {/* Header */}
          <View>
            <AppText style={[styles.cardTitle, { color: isLightMode ? '#1F2937' : Colors.white }]}>
              Time asleep
            </AppText>
            <AppText style={[styles.cardSubtitle, { color: isLightMode ? '#6B7280' : '#9CA3AF' }]}>
              {sleepData?.timeAsleep.date ?? ''}
            </AppText>
          </View>

          {/* Time Display */}
          <View style={styles.timeDisplayContainer}>
            <AppText style={[styles.timeNumber, { color: isLightMode ? '#1F2937' : Colors.white }]}>
              7
            </AppText>
            <AppText style={[styles.timeUnit, { color: isLightMode ? '#6B7280' : '#A7A7A7' }]}>
              hr
            </AppText>
            <AppText style={[styles.timeNumber, { color: isLightMode ? '#1F2937' : Colors.white }]}>
              25
            </AppText>
            <AppText style={[styles.timeUnit, { color: isLightMode ? '#6B7280' : '#A7A7A7' }]}>
              min
            </AppText>
          </View>
          <AppText style={[styles.totalDuration, { color: isLightMode ? '#6B7280' : '#A7A7A7' }]}>
            Total duration {sleepData?.timeAsleep.totalHours ?? 0} h {sleepData?.timeAsleep.totalMinutes ?? 0} min
          </AppText>
          <SleepStagesChart isLightMode={isLightMode} />

          {/* Sleep Stages Legend */}
          <SleepStagesLegend sleepData={sleepData} isLightMode={isLightMode} />
        </View>

        {/* Sleep Statistics Card */}
        <SleepStatisticsCard sleepData={sleepData} isLightMode={isLightMode} cardBg={cardBg} cardBorder={cardBorder} />

        {/* Vitals Section */}
        <VitalsSection />

       

        {/* Resting Heart Rate Graph Card */}
           <GradientBox
          colors={isDarkMode ? ['rgba(36, 36, 36, 0.75)', 'rgba(95, 83, 104, 0.75)'] : [theme.homeSubBg || '#F8FAFC', theme.homeSubBg || '#F8FAFC']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={[styles.graphCard, isDarkMode && styles.graphCardDarkBorder]}
        >
          <View style={styles.graphCardHeader}>
            <View style={[styles.graphCardLeft,{alignItems:'flex-start'}]}>
              <View style={[styles.graphIconBg, { backgroundColor: 'rgba(168, 85, 247, 0.20)' }]}>
                <AppIcons name="moon" type="Feather" size={20} color="#A855F7" />
              </View>
              <View>
                <AppText style={[styles.graphCardTitle, { color: theme.text }]}>Sleep Duration</AppText>
              </View>
            </View>
            <View style={styles.graphCardRight}>
              <AppText style={[styles.graphCardValue, { color: '#A855F7' }]}>7h 32m</AppText>
              <View style={styles.graphCardChangeRow}>
                <AppIcons name="arrow-up" type="Feather" size={12} color="#34D399" />
                <AppText style={[styles.graphCardChange, { color: '#34D399' }]}> +5%</AppText>
              </View>
            </View>
          </View>
          <View style={styles.barChartContainerGraph}>
            <BarChart
              data={sleepChartData}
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
                propsForBackgroundLines: { strokeDasharray: '', stroke: isLightMode ? 'lightgray' : 'rgba(55, 65, 81, 0.5)', strokeWidth: 1 },
              }}
              style={styles.barChartStyle}
              withHorizontalLabels={true}
            />
          </View>
        </GradientBox>

              <GradientBox
          colors={isDarkMode ? ['rgba(36, 36, 36, 0.75)', 'rgba(95, 83, 104, 0.75)'] : [theme.homeSubBg || '#F8FAFC', theme.homeSubBg || '#F8FAFC']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={[styles.graphCard, isDarkMode && styles.graphCardDarkBorder]}
        >
          <View style={styles.graphCardHeader}>
            <View style={[styles.graphCardLeft,{alignItems:'flex-start'}]}>
              <View style={[styles.graphIconBg, { backgroundColor: 'rgba(16, 185, 129, 0.20)' }]}>
                <SavenDaysSvg  />
              </View>
              <View>
                <AppText style={[styles.graphCardTitle, { color: theme.text }]}>Sleep Quality</AppText>
              </View>
            </View>
            <View style={styles.graphCardRight}>
              <AppText style={[styles.graphCardValue, { color: '#34D399' }]}>83%</AppText>
              <View style={styles.graphCardChangeRow}>
                <AppIcons name="arrow-up" type="Feather" size={12} color="#34D399" />
                <AppText style={[styles.graphCardChange, { color: '#34D399' }]}> +5%</AppText>
              </View>
            </View>
          </View>
          <View style={styles.barChartContainerGraph}>
            <BarChart
              data={sleepChartDatatwo}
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
                color: () => '#0fb981',
                fillShadowGradientFrom: '#0fb981',
                fillShadowGradientTo: '#0fb981',
                fillShadowGradientOpacity: 1,
                labelColor: () => subtextColor,
                barPercentage: 0.6,
                propsForBackgroundLines: { strokeDasharray: '', stroke: isLightMode ? 'lightgray' : 'rgba(55, 65, 81, 0.5)', strokeWidth: 1 },
              }}
              style={styles.barChartStyle}
              withHorizontalLabels={true}
            />
          </View>
        </GradientBox>

        <GradientBox
          colors={isDarkMode ? ['rgba(36, 36, 36, 0.75)', 'rgba(95, 83, 104, 0.75)'] : [theme.homeSubBg || '#F8FAFC', theme.homeSubBg || '#F8FAFC']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={[styles.graphCard, isDarkMode && styles.graphCardDarkBorder]}
          onLayout={onCardLayout}
        >
          <View style={styles.graphCardHeader}>
            <View style={styles.graphCardLeft}>
              <View style={[styles.graphIconBg, { backgroundColor: 'rgba(239, 68, 68, 0.10)' }]}>
                <AppIcons name="heart-o" type="FontAwesome" size={20} color="#F87171" />
              </View>
              <View>
                <AppText style={[styles.graphCardTitle, { color: theme.text }]}>Resting Heart Rate</AppText>
                <AppText style={[styles.graphCardSubtitle, { color: subtextColor }]}>RHR</AppText>
              </View>
            </View>
            <View style={styles.graphCardRight}>
              <AppText style={[styles.graphCardValue, { color: '#F87171' }]}>
                58bpm
              </AppText>
              <View style={styles.graphCardChangeRow}>
                <AppIcons name="arrow-up" type="Feather" size={12} color="#34D399" />
                <AppText style={[styles.graphCardChange, { color: '#34D399' }]}> +2bpm</AppText>
              </View>
            </View>
          </View>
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
                propsForDots: { r: '4', strokeWidth: '2', stroke: '#F87171', fill: '#F87171' },
                propsForBackgroundLines: { strokeDasharray: '', stroke: isLightMode ? 'lightgray' : 'rgba(55, 65, 81, 0.5)', strokeWidth: 1 },
                fillShadowGradientFrom: '#F87171',
                fillShadowGradientTo: 'rgba(31, 41, 55, 0.1)',
                fillShadowGradientFromOpacity: 0.3,
                fillShadowGradientToOpacity: 0.05,
              }}
              bezier
              style={styles.chartStyle}
              withInnerLines={true}
              withOuterLines={false}
              withVerticalLines={false}
              withHorizontalLines={true}
              fromZero={true}
            />
          </View>
        </GradientBox>

        {/* Blood Oxygen Graph Card */}
        <GradientBox
          colors={isDarkMode ? ['rgba(36, 36, 36, 0.75)', 'rgba(95, 83, 104, 0.75)'] : [theme.homeSubBg || '#F8FAFC', theme.homeSubBg || '#F8FAFC']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={[styles.graphCard, isDarkMode && styles.graphCardDarkBorder]}
        >
          <View style={styles.graphCardHeader}>
            <View style={[styles.graphCardLeft,{alignItems:'flex-start'}]}>
              <View style={[styles.graphIconBg, { backgroundColor: 'rgba(59, 130, 246, 0.20)' }]}>
                <Respiratorysvgs/>
                 <SecondSvg  />
                 <AppText style={{top:4,}}>
                  <Thirdsvg />
                  </AppText>
              </View>
              <View>
                <AppText style={[styles.graphCardTitle, { color: theme.text }]}>Respiratory Rate</AppText>
                {/* <AppText style={[styles.graphCardSubtitle, { color: subtextColor }]}>SpO₂</AppText> */}
              </View>
            </View>
            <View style={styles.graphCardRight}>
              <AppText style={[styles.graphCardValue, { color: '#3B82F6' }]}>
               14 BrPM
              </AppText>
            <View style={styles.graphCardChangeRow}>
                <AppIcons name="arrow-up" type="Feather" size={12} color="#34D399" />
                <AppText style={[styles.graphCardChange, { color: '#34D399' }]}> +1bpm</AppText>
              </View>
            </View>
          </View>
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
                propsForDots: { r: '4', strokeWidth: '2', stroke: '#3B82F6', fill: '#3B82F6' },
                propsForBackgroundLines: { strokeDasharray: '', stroke: isLightMode ? 'lightgray' : 'rgba(55, 65, 81, 0.5)', strokeWidth: 1 },
                fillShadowGradientFrom: '#3B82F6',
                fillShadowGradientTo: 'rgba(31, 41, 55, 0.1)',
                fillShadowGradientFromOpacity: 0.3,
                fillShadowGradientToOpacity: 0.05,
              }}
              bezier
              style={styles.chartStyle}
              withInnerLines={true}
              withOuterLines={false}
              withVerticalLines={false}
              withHorizontalLines={true}
              fromZero={true}
            />
          </View>
        </GradientBox>

        {/* Body Temperature Graph Card */}
        <GradientBox
          colors={isDarkMode ? ['rgba(36, 36, 36, 0.75)', 'rgba(95, 83, 104, 0.75)'] : [theme.homeSubBg || '#F8FAFC', theme.homeSubBg || '#F8FAFC']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={[styles.graphCard, isDarkMode && styles.graphCardDarkBorder]}
        >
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
              <AppText style={[styles.graphCardValue, { color: '#F97316' }]}>36.8°C</AppText>
              <View style={styles.graphCardChangeRow}>
                <AppIcons name="arrow-up" type="Feather" size={12} color="#34D399" />
                <AppText style={[styles.graphCardChange, { color: '#34D399' }]}> +0.3°C</AppText>
              </View>
            </View>
          </View>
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
                propsForDots: { r: '4', strokeWidth: '2', stroke: '#F97316', fill: '#F97316' },
                propsForBackgroundLines: { strokeDasharray: '', stroke: isLightMode ? 'lightgray' : 'rgba(55, 65, 81, 0.5)', strokeWidth: 1 },
                fillShadowGradientFrom: '#F97316',
                fillShadowGradientTo: 'rgba(31, 41, 55, 0.1)',
                fillShadowGradientFromOpacity: 0.3,
                fillShadowGradientToOpacity: 0.05,
              }}
              bezier
              style={styles.chartStyle}
              withInnerLines={true}
              withOuterLines={false}
              withVerticalLines={false}
              withHorizontalLines={true}
              fromZero={true}
            />
          </View>
        </GradientBox>

        <GradientBox
                colors={isDarkMode ? ['rgba(36, 36, 36, 0.75)', 'rgba(95, 83, 104, 0.75)'] : [theme.homeSubBg || '#F8FAFC', theme.homeSubBg || '#F8FAFC']}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={[styles.graphCard, isDarkMode && styles.graphCardDarkBorder]}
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
                    <AppText style={[styles.graphCardValue, { color: '#22D3EE' }]}>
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
                        stroke: isLightMode ? 'lightgray' : 'rgba(55, 65, 81, 0.5)',
                        strokeWidth: 1,
                      },
                      fillShadowGradientFrom: '#22D3EE',
                      fillShadowGradientTo: 'rgba(31, 41, 55, 0.1)',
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
                <GradientBox
                        colors={isDarkMode ? ['rgba(36, 36, 36, 0.75)', 'rgba(95, 83, 104, 0.75)'] : [theme.homeSubBg || '#F8FAFC', theme.homeSubBg || '#F8FAFC']}
                        start={{ x: 0.5, y: 0 }}
                        end={{ x: 0.5, y: 1 }}
                        style={[styles.graphCard, isDarkMode && styles.graphCardDarkBorder]}
                      >
                        {/* Header Row */}
                        <View style={styles.graphCardHeader}>
                          <View style={[styles.graphCardLeft,{alignItems:'flex-start'}]}>
                            <View style={[styles.graphIconBg, { backgroundColor: 'rgba(168, 85, 247, 0.10)' }]}>
                              <AppIcons name="activity" type="Feather" size={20} color="#C084FC" />
                            </View>
                            <View>
                              <AppText style={[styles.graphCardTitle, { color: theme.text }]}>Heart Rate Variability</AppText>
                              {/* <AppText style={[styles.graphCardSubtitle, { color: subtextColor }]}>HRV</AppText> */}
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
                                stroke: isLightMode ? 'lightgray' : 'rgba(55, 65, 81, 0.5)',
                                strokeWidth: 1,
                              },
                              fillShadowGradientFrom: '#A855F7',
                              fillShadowGradientTo: 'rgba(31, 41, 55, 0.1)',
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

        {/* Heart Rate Variability Graph Card */}

        {/* Insights Section */}
        <View style={styles.insightsCard}>
          <LinearGradient
            colors={isDarkMode ? ['rgba(36, 36, 36, 0.75)', 'rgba(95, 83, 104, 0.75)'] : [theme.homeSubBg || '#F8FAFC', theme.homeSubBg || '#F8FAFC']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />
          <View style={styles.insightsHeader}>
            <View style={styles.insightsIconBg}>
              <AppIcons name="lightbulb-outline" type="MaterialCommunityIcons" size={24} color="#A855F7" />
            </View>
            <AppText style={[styles.insightsTitle, { color: theme.text }]}>Insights</AppText>
          </View>
          <View style={styles.insightsList}>
            <View style={styles.insightItem}>
              <View style={[styles.insightDot, { backgroundColor: '#A855F7' }]} />
              <AppText style={[styles.insightText, { color: theme.text }]}>Try to maintain consistent sleep and wake times, even on weekends</AppText>
            </View>
            <View style={styles.insightItem}>
              <View style={[styles.insightDot, { backgroundColor: '#A855F7' }]} />
              <AppText style={[styles.insightText, { color: theme.text }]}>Consider winding down 30 minutes before your bedtime goal</AppText>
            </View>
            <View style={styles.insightItem}>
              <View style={[styles.insightDot, { backgroundColor: '#A855F7' }]} />
              <AppText style={[styles.insightText, { color: theme.text }]}>Your average heart rate during sleep is within healthy range</AppText>
            </View>
            <View style={styles.insightItem}>
              <View style={[styles.insightDot, { backgroundColor: '#A855F7' }]} />
              <AppText style={[styles.insightText, { color: theme.text }]}>You're getting sufficient deep sleep for physical recovery</AppText>
            </View>
          </View>
        </View>

      </ScrollView>
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: moderateScale(20),
    paddingBottom: moderateScale(120),
  },
  title: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.DrukWideBold,
    textAlign: 'center',
     marginTop: Platform.OS === 'ios' ? moderateScale(10) : moderateScale(0),
    marginBottom: moderateScale(25),
  },
  card: {
    borderRadius: 22.49,
    padding: moderateScale(18),
    borderWidth: 1,
    paddingTop: moderateScale(16),
    paddingBottom: moderateScale(20),
    paddingHorizontal: moderateScale(20),
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: moderateScale(20),
  },
  cardTitle: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.InterBold,
  },
  cardSubtitle: {
    fontSize: moderateScale(11),
    fontFamily: Fonts.InterMidum,
    marginTop: moderateScale(2),
  },
  changeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(4),
  },
  changeText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.InterMidum,
    color: '#00FFDD',
  },
  mainContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(16),
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
    paddingBottom: moderateScale(16),
  },
  scoreCircleContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreTextContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreNumber: {
    fontSize: moderateScale(28),
    fontFamily: Fonts.OutfitBold,
  },
  scoreLabel: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitRegular,
    marginTop: moderateScale(-2),
  },
  progressBarsContainer: {
    flex: 1,
    gap: moderateScale(14),
  },
  progressBarContainer: {
    gap: moderateScale(6),
  },
  progressBarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressLabel: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.InterMidum,
  },
  progressPercentage: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.InterBold,
  },
  progressBarTrack: {
    height: moderateScale(8),
    borderRadius: 9999,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 9999,
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: moderateScale(16),
    borderRadius: moderateScale(14),
    width: '100%',
    paddingTop: moderateScale(10),
  },
  streakIconContainer: {
    width: moderateScale(40),
    height: moderateScale(40),
    marginRight: moderateScale(12),
  },
  streakIconBg: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  streakTextContainer: {
    flex: 1,
  },
  streakTitle: {
    fontSize: moderateScale(15),
    fontFamily: Fonts.OutfitBold,
  },
  streakSubtitle: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitRegular,
    marginTop: moderateScale(2),
  },
  // Time Asleep Card Styles
  timeAsleepCard: {
    marginTop: moderateScale(16),
  },
  timeDisplayContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: moderateScale(0),
  },
  timeNumber: {
    fontSize: moderateScale(44),
    fontFamily: Fonts.OutfitBold,
  },
  timeUnit: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.InterMidum,
    marginHorizontal: 10,
  },
  totalDuration: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.InterMidum,
    marginTop: moderateScale(-8),
  },
  // Chart Styles
  chartContainer: {
    marginVertical: moderateScale(10),
    overflow: 'visible',
  },
  // Legend Styles
  legendContainer: {
    marginTop: moderateScale(16),
    gap: moderateScale(10),
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(10),
  },
  legendDot: {
    width: moderateScale(8),
    height: moderateScale(20),
    borderRadius: moderateScale(2),
  },
  legendSquare: {
    width: moderateScale(20),
    height: moderateScale(14),
    borderRadius: moderateScale(3),
  },
  legendLabel: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.OutfitMedium,
    minWidth: moderateScale(50),
  },
  legendDuration: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.OutfitRegular,
  },
  // Sleep Stages Legend Styles
  sleepStagesLegend: {
    marginTop: moderateScale(16),
    gap: moderateScale(10),
    marginLeft: 0,
    marginRight: 0,
    marginBottom: moderateScale(10),
    paddingHorizontal: moderateScale(4),
  },
  legendBarRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  legendBarLabel: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.InterMidum,
  },
  legendBarDuration: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.InterMidum,
  },
  // Sleep Statistics Card Styles
  sleepStatsCard: {
    marginTop: moderateScale(16),
  },
  statItem: {
    marginBottom: moderateScale(18),
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: moderateScale(8),
  },
  statLabel: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.InterBold,
  },
  statValue: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.InterMidum,
  },
  statProgressTrack: {
    height: moderateScale(14),
    // backgroundColor: ',
    borderRadius: 18.741,
    overflow: 'hidden',
  },
  statProgressFill: {
    height: '100%',
    borderRadius: 18.741,
  },
  // Vitals Section Styles
  vitalsSectionWrapper: {
    marginTop: moderateScale(16),
    borderWidth: 0.33,
    borderColor: 'rgba(55, 65, 81, 0.30)',
    borderRadius: 16,
    overflow: 'hidden',
  },
  vitalsSectionLight: {
    borderColor: 'rgba(0, 0, 0, 0.1)',
  },
  vitalsSectionContent: {
    padding: moderateScale(16),
    paddingTop: moderateScale(20),
    paddingHorizontal: moderateScale(14),
    paddingBottom: moderateScale(10),
  },
  heartRateCardWrapper: {
    borderRadius: moderateScale(16),
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.20)',
    marginBottom: moderateScale(12),
    overflow: 'hidden',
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
    borderRadius: moderateScale(18),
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
    fontFamily: Fonts.InterMidum,
    fontSize: moderateScale(12),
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
    marginRight: moderateScale(4),
  },
  heartRateLiveText: {
    fontFamily: Fonts.InterMidum,
    fontSize: moderateScale(10),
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
    marginTop:20,
    marginBottom:30,
  },
  vitalCard: {
    width: '48.5%',
    borderRadius: 13.697,
    padding: moderateScale(12),
    marginTop: moderateScale(8),
    paddingHorizontal:moderateScale(17),
    paddingBottom:moderateScale(11),
    paddingTop:moderateScale(17),
    overflow: 'hidden',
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
  vitalLabel: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(13),
    paddingLeft:moderateScale(7),
  },
  vitalValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  vitalValue: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(28),
    marginRight: moderateScale(4),
  },
  vitalUnit: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(14),
    paddingLeft:moderateScale(15),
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
  statusDot: {
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: moderateScale(4),
    marginRight: moderateScale(0),
  },
  statusText: {
    fontFamily: Fonts.InterMidum,
    fontSize: moderateScale(14),
  },

  // Graph Card Styles
  graphSectionTitle: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.OutfitBold,
    marginTop: moderateScale(24),
    marginBottom: moderateScale(16),
  },
  graphCard: {
    borderRadius: moderateScale(24),
    padding: moderateScale(16),
    marginBottom: moderateScale(12),
  },
  graphCardDarkBorder: {
    borderWidth: 1,
    borderColor: '#1E2637',
  },
  graphCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: moderateScale(12),
  },
  graphCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(12),
  },
  graphIconBg: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(12),
    justifyContent: 'center',
    alignItems: 'center',
  },
  graphCardTitle: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitSemiBold,
  },
  graphCardSubtitle: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitRegular,
    marginTop: moderateScale(2),
  },
  graphCardRight: {
    alignItems: 'flex-end',
  },
  graphCardValue: {
    fontSize: moderateScale(20),
    fontFamily: Fonts.OutfitBold,
  },
  graphCardUnit: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitMedium,
  },
  graphCardChangeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: moderateScale(2),
  },
  graphCardChange: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitMedium,
  },
  chartStyle: {
    marginLeft: -moderateScale(16),
    borderRadius: moderateScale(8),
  },
  barChartContainerGraph: {
    marginVertical: moderateScale(10),
  },
  barChartStyle: {
    marginLeft: -moderateScale(16),
    borderRadius: moderateScale(8),
  },
  trainingStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: moderateScale(12),
    paddingTop: moderateScale(12),
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  trainingStat: {
    alignItems: 'center',
  },
  trainingStatLabel: {
    fontSize: moderateScale(11),
    fontFamily: Fonts.OutfitRegular,
  },
  trainingStatValue: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.OutfitBold,
    marginTop: moderateScale(4),
  },
  activeStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: moderateScale(12),
    paddingTop: moderateScale(12),
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  activeStat: {
    alignItems: 'center',
    flex: 1,
  },
  activeStatBorder: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  activeStatLabel: {
    fontSize: moderateScale(11),
    fontFamily: Fonts.OutfitRegular,
  },
  activeStatValue: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitBold,
    marginTop: moderateScale(4),
  },
  hrrHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: moderateScale(12),
  },
  hrrBadge: {
    backgroundColor: '#059669',
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(4),
    borderRadius: moderateScale(12),
  },
  hrrBadgeText: {
    color: '#FFFFFF',
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitMedium,
  },
  hrrStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: moderateScale(12),
    paddingTop: moderateScale(12),
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  hrrStat: {
    alignItems: 'center',
    flex: 1,
  },
  hrrStatBorder: {
    borderLeftWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  hrrStatBorderLeft: {
    borderLeftWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  hrrStatLabel: {
    fontSize: moderateScale(11),
    fontFamily: Fonts.OutfitRegular,
  },
  hrrStatValue: {
    fontSize: moderateScale(20),
    fontFamily: Fonts.OutfitBold,
    marginTop: moderateScale(4),
  },
  avgHrZoneContainer: {
    alignItems: 'center',
    marginVertical: moderateScale(16),
  },
  avgHrZoneLabel: {
    fontSize: moderateScale(11),
    fontFamily: Fonts.OutfitMedium,
    letterSpacing: 1,
  },
  avgHrZoneValue: {
    fontSize: moderateScale(24),
    fontFamily: Fonts.OutfitBold,
    marginTop: moderateScale(4),
  },
  zoneProgressContainer: {
    position: 'relative',
    marginBottom: moderateScale(8),
  },
  zoneProgressBar: {
    flexDirection: 'row',
    height: moderateScale(8),
    borderRadius: moderateScale(4),
    overflow: 'hidden',
  },
  zoneSegment: {
    height: '100%',
  },
  zoneSlider: {
    position: 'absolute',
    top: -moderateScale(4),
    marginLeft: -moderateScale(8),
  },
  zoneSliderThumb: {
    width: moderateScale(16),
    height: moderateScale(16),
    borderRadius: moderateScale(8),
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#F97316',
  },
  zoneLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: moderateScale(16),
  },
  zoneLabel: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitMedium,
  },
  zoneDetailsContainer: {
    gap: moderateScale(8),
  },
  zoneDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(12),
    borderRadius: moderateScale(8),
  },
  zoneDetailRowSelected: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  zoneIndicator: {
    width: moderateScale(4),
    height: moderateScale(32),
    borderRadius: moderateScale(2),
    marginRight: moderateScale(12),
  },
  zoneDetailText: {
    flex: 1,
  },
  zoneDetailTitle: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.OutfitMedium,
  },
  zoneDetailSubtitle: {
    fontSize: moderateScale(11),
    fontFamily: Fonts.OutfitRegular,
    marginTop: moderateScale(2),
  },
  zoneDetailValues: {
    alignItems: 'flex-end',
  },
  zoneDetailTime: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitBold,
  },
  zoneDetailPercent: {
    fontSize: moderateScale(11),
    fontFamily: Fonts.OutfitRegular,
    marginTop: moderateScale(2),
  },
  totalActiveTimeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: moderateScale(16),
    paddingTop: moderateScale(12),
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  totalActiveLabel: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitMedium,
  },
  totalActiveValue: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitBold,
  },
  recommendationsSection: {
    marginTop: moderateScale(16),
  },
  recommendationsTitle: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.OutfitBold,
    marginBottom: moderateScale(12),
  },
  recommendationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: moderateScale(16),
    borderRadius: moderateScale(12),
    marginBottom: moderateScale(8),
  },
  recommendationIcon: {
    width: moderateScale(44),
    height: moderateScale(44),
    borderRadius: moderateScale(12),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: moderateScale(12),
  },
  recommendationContent: {
    flex: 1,
  },
  recommendationCardTitle: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitSemiBold,
  },
  recommendationCardSubtitle: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitRegular,
    marginTop: moderateScale(2),
  },
  // Insights Section Styles
  insightsCard: {
    borderRadius: moderateScale(24),
    padding: moderateScale(20),
    marginBottom: moderateScale(16),
    paddingTop:10,
    paddingBottom:100,
    overflow: 'hidden',
  },
  insightsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(16),
  },
  insightsIconBg: {
    marginRight: moderateScale(10),
  },
  insightsTitle: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.InterMidum,
    color: Colors.white,
  },
  insightsList: {
    gap: moderateScale(12),
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  insightDot: {
    width: moderateScale(4),
    height: moderateScale(4),
    borderRadius: moderateScale(4),
    marginTop: moderateScale(6),
    marginLeft: moderateScale(10),
    marginRight: moderateScale(20),
  },
  insightText: {
    flex: 1,
    fontSize: moderateScale(10),
    fontFamily: Fonts.InterMidum,
    color: Colors.white,
    // lineHeight: moderateScale(20),
  },
});
