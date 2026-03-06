import React, { useState, useRef } from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  TouchableOpacity,
  PanResponder,
  LayoutChangeEvent,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ImageBackground,
  Animated,
} from 'react-native';
// Slider replaced with custom PanResponder-based VolumeSlider
import SoundPlayer from 'react-native-sound-player';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '@context/ThemeContext';
import { AppText, AppView } from '@components/shared';
import { Colors, Fonts } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import MentalHealthHeaderBar from '@components/custom/MentalHealthHeaderBar';
import LinearGradient from 'react-native-linear-gradient';
import Svg, {
  Circle,
  Line,
  Text as SvgText,
  G,
  Path,
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
} from 'react-native-svg';
import {
  Bedtime,
  Waketime,
  Sleepbadblack,
  Clock,
  Sendsvg,
  Chatimagesvg,
  Chatimagesvgtwo,
  InputChat,
  ClockMoon,
  SoundSvgFirst,
  SoundSvgtwo,
  SoundSvgFirstLight,
  SoundSvgtwoLight,
} from '@svgs/index';
import images from '@images/index';

interface GradientSectionProps {
  children: React.ReactNode;
  style?: any;
  backgroundColor?: string;
  isLightMode?: boolean;
}

const GradientSection: React.FC<GradientSectionProps> = ({
  children,
  style,
  backgroundColor,
  isLightMode = false,
}) => (
  <View style={[styles.section, { backgroundColor }, style]}>
    <LinearGradient
      colors={
        isLightMode
          ? ['rgba(245, 240, 255, 0.95)', 'rgba(230, 220, 245, 0.95)']
          : ['rgba(36, 36, 36, 0.75)', 'rgba(95, 83, 104, 0.75)']
      }
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={StyleSheet.absoluteFillObject}
    />
    <View style={styles.sectionContent}>{children}</View>
  </View>
);

const GradientSectiontwo: React.FC<GradientSectionProps> = ({
  children,
  style,
  backgroundColor,
  isLightMode = false,
}) => (
  <View style={[styles.sectionNoOverflow, { backgroundColor }, style]}>
    <LinearGradient
      colors={
        isLightMode
          ? ['rgba(245, 240, 255, 0.95)', 'rgba(230, 220, 245, 0.95)']
          : ['rgba(36, 36, 36, 0.75)', 'rgba(95, 83, 104, 0.75)']
      }
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={[
        StyleSheet.absoluteFillObject,
        { borderRadius: moderateScale(20) },
      ]}
    />
    <View style={styles.sectionContent}>{children}</View>
  </View>
);

// Helper to chunk array into rows of given size
const chunkArray = <T,>(arr: T[], size: number): T[][] => {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
};

// Custom Toggle Switch matching image design
interface CustomToggleProps {
  value: boolean;
  onValueChange: () => void;
  isLightMode?: boolean;
}

const CustomToggle: React.FC<CustomToggleProps> = ({
  value,
  onValueChange,
  isLightMode = false,
}) => {
  const translateX = useRef(
    new Animated.Value(value ? moderateScale(18) : 0),
  ).current;

  React.useEffect(() => {
    Animated.timing(translateX, {
      toValue: value ? moderateScale(18) : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [value]);

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onValueChange}
      style={[
        toggleStyles.track,
        value
          ? toggleStyles.trackOn
          : {
              backgroundColor: isLightMode ? '#E5E7EB' : 'transparent',
              borderWidth: 1.5,
              borderColor: isLightMode ? '#9CA3AF' : '#4338CA',
            },
      ]}
    >
      <Animated.View
        style={[
          toggleStyles.thumb,
          {
            transform: [{ translateX }],
            backgroundColor: isLightMode && !value ? '#9CA3AF' : '#FFFFFF',
          },
        ]}
      />
    </TouchableOpacity>
  );
};

const toggleStyles = StyleSheet.create({
  track: {
    width: moderateScale(40),
    height: moderateScale(22),
    borderRadius: moderateScale(11),
    justifyContent: 'center',
    paddingHorizontal: moderateScale(2),
  },
  trackOn: {
    backgroundColor: '#7C3AED',
  },
  thumb: {
    width: moderateScale(18),
    height: moderateScale(18),
    borderRadius: moderateScale(9),
    backgroundColor: '#FFFFFF',
  },
});

// Volume Slider Component (custom PanResponder-based)
interface VolumeSliderProps {
  value: number;
  onValueChange: (value: number) => void;
  trackColor: string;
  thumbColor: string;
  inactiveTrackColor: string;
}

const VolumeSlider: React.FC<VolumeSliderProps> = ({
  value,
  onValueChange,
  trackColor,
  thumbColor,
  inactiveTrackColor,
}) => {
  const sliderRef = useRef<View>(null);
  const sliderWidth = useRef(0);
  const sliderX = useRef(0);
  const onValueChangeRef = useRef(onValueChange);
  const animatedValue = useRef(new Animated.Value(value * 100)).current;

  // Keep callback ref updated
  onValueChangeRef.current = onValueChange;

  // Sync animated value with prop
  React.useEffect(() => {
    animatedValue.setValue(value * 100);
  }, [value]);

  const updateValue = (pageX: number) => {
    if (sliderWidth.current > 0) {
      const touchX = pageX - sliderX.current;
      const newPercentage = Math.max(
        0,
        Math.min(100, (touchX / sliderWidth.current) * 100),
      );
      animatedValue.setValue(newPercentage);
      onValueChangeRef.current(newPercentage / 100);
    }
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: evt => {
        const pageX = evt.nativeEvent.pageX;
        sliderRef.current?.measureInWindow(x => {
          sliderX.current = x;
          updateValue(pageX);
        });
      },
      onPanResponderMove: (_, gestureState) => {
        if (sliderWidth.current > 0) {
          const touchX = gestureState.moveX - sliderX.current;
          const newPercentage = Math.max(
            0,
            Math.min(100, (touchX / sliderWidth.current) * 100),
          );
          animatedValue.setValue(newPercentage);
          onValueChangeRef.current(newPercentage / 100);
        }
      },
      onPanResponderRelease: () => {},
    }),
  ).current;

  const handleLayout = (event: LayoutChangeEvent) => {
    sliderWidth.current = event.nativeEvent.layout.width;
    sliderRef.current?.measureInWindow(x => {
      sliderX.current = x;
    });
  };

  const percentage = value * 100;

  return (
    <View
      ref={sliderRef}
      style={volumeSliderStyles.touchArea}
      onLayout={handleLayout}
      {...panResponder.panHandlers}
    >
      <View
        style={[
          volumeSliderStyles.track,
          { backgroundColor: inactiveTrackColor },
        ]}
      >
        <View
          style={[
            volumeSliderStyles.fill,
            { width: `${percentage}%`, backgroundColor: trackColor },
          ]}
        />
      </View>
      <View
        style={[
          volumeSliderStyles.thumb,
          {
            left: `${percentage}%`,
            backgroundColor: thumbColor,
            marginLeft: -7.5,
          },
        ]}
      />
    </View>
  );
};

const volumeSliderStyles = StyleSheet.create({
  touchArea: {
    height: 30,
    justifyContent: 'center',
    position: 'relative',
  },
  track: {
    height: 2,
    borderRadius: 1,
  },
  fill: {
    height: 4,
    borderRadius: 2,
    position: 'absolute',
    left: 0,
    top: -1,
  },
  thumb: {
    width: 15,
    height: 15,
    borderRadius: 7.5,
    position: 'absolute',
    top: 7.5,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
  },
});

// Sleep Goal Slider Component
interface SleepGoalSliderProps {
  value: number; // Total minutes (e.g., 510 for 8hr 30min)
  minValue: number;
  maxValue: number;
  onValueChange: (value: number) => void;
  isLightMode: boolean;
}

const SleepGoalSlider: React.FC<SleepGoalSliderProps> = ({
  value,
  minValue,
  maxValue,
  onValueChange,
  isLightMode,
}) => {
  const sliderRef = useRef<View>(null);
  const sliderWidth = useRef(0);
  const sliderX = useRef(0);
  const thumbSize = moderateScale(28);

  // Calculate percentage from value
  const percentage = ((value - minValue) / (maxValue - minValue)) * 100;

  const updateValue = (pageX: number) => {
    if (sliderWidth.current > 0) {
      const touchX = pageX - sliderX.current;
      const newPercentage = Math.max(
        0,
        Math.min(100, (touchX / sliderWidth.current) * 100),
      );
      const newValue = Math.round(
        minValue + (newPercentage / 100) * (maxValue - minValue),
      );
      // Round to nearest 5 minutes
      const roundedValue = Math.round(newValue / 5) * 5;
      onValueChange(Math.max(minValue, Math.min(maxValue, roundedValue)));
    }
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: evt => {
        updateValue(evt.nativeEvent.pageX);
      },
      onPanResponderMove: evt => {
        updateValue(evt.nativeEvent.pageX);
      },
      onPanResponderRelease: () => {},
    }),
  ).current;

  const handleLayout = (event: LayoutChangeEvent) => {
    sliderWidth.current = event.nativeEvent.layout.width;
    // Measure the slider's position on screen
    sliderRef.current?.measureInWindow(x => {
      sliderX.current = x;
    });
  };

  return (
    <View style={styles.sleepGoalSlider}>
      <View
        ref={sliderRef}
        style={[
          styles.sliderTrack,
          { backgroundColor: isLightMode ? 'lightgray' : '#1a1a1a' },
        ]}
        onLayout={handleLayout}
        {...panResponder.panHandlers}
      >
        {/* Gradient Fill with icons and markers inside */}
        <LinearGradient
          colors={[Colors.gradientPurple, Colors.gradientOrange]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.sliderFill, { width: `${Math.max(percentage, 15)}%` }]}
        >
          {/* Bed Icon on left */}
          <View style={styles.sliderBedIcon}>
            <Sleepbadblack
              width={moderateScale(18)}
              height={moderateScale(18)}
            />
          </View>

          {/* Markers between icons */}
          <View style={styles.sliderMarkersInner}>
            {[...Array(9)].map((_, i) => (
              <View
                key={i}
                style={[
                  styles.sliderMarkerLine,
                  {
                    backgroundColor:
                      i < 5 ? 'rgba(0, 0, 0, 0.20)' : 'rgba(220, 24, 24, 0.20)',
                  },
                ]}
              />
            ))}
          </View>

          {/* Clock Icon on right (acts as thumb) */}
          <View style={styles.sliderClockIcon}>
            <Clock width={moderateScale(15)} height={moderateScale(15)} />
          </View>
        </LinearGradient>
      </View>
    </View>
  );
};

// Sleep Clock Component with circular sleep goal arc
interface SleepClockProps {
  bedtimeAngle: number;
  wakeAngle: number;
  isLightMode: boolean;
  sleepGoalPercentage: number;
}

const SleepClock: React.FC<SleepClockProps> = ({
  bedtimeAngle,
  wakeAngle,
  isLightMode,
  sleepGoalPercentage,
}) => {
  const size = moderateScale(310);
  const center = size / 2;
  const clockRadius = moderateScale(95);
  const outerTrackRadius = moderateScale(125);
  const arcStrokeWidth = moderateScale(28);
  const arcStrokeWidthtwo = moderateScale(42);
  const iconSize = moderateScale(24);

  const polarToCartesian = (
    centerX: number,
    centerY: number,
    r: number,
    angleInDegrees: number,
  ) => {
    const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
    return {
      x: centerX + r * Math.cos(angleInRadians),
      y: centerY + r * Math.sin(angleInRadians),
    };
  };

  // Sleep goal arc: starts at top-left (-135) and spans based on percentage
  const sleepGoalStartAngle = -135;
  const maxArcAngle = 225;
  const sleepGoalEndAngle =
    sleepGoalStartAngle + (sleepGoalPercentage / 100) * maxArcAngle;

  // Create arc path
  const createArcPath = (startAngle: number, endAngle: number, r: number) => {
    const start = polarToCartesian(center, center, r, startAngle);
    const end = polarToCartesian(center, center, r, endAngle);
    const angleDiff = endAngle - startAngle;
    const largeArcFlag = angleDiff > 180 ? 1 : 0;
    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`;
  };

  // Icon positions on the arc
  const bedIconPos = polarToCartesian(
    center,
    center,
    outerTrackRadius,
    sleepGoalStartAngle,
  );
  const clockIconPos = polarToCartesian(
    center,
    center,
    outerTrackRadius,
    sleepGoalEndAngle,
  );

  // Generate marker lines
  const markerCount = 12;
  const markers = [];
  for (let i = 1; i < markerCount - 1; i++) {
    const angle =
      sleepGoalStartAngle +
      (i / (markerCount - 1)) * (sleepGoalEndAngle - sleepGoalStartAngle);
    markers.push(angle);
  }

  // Hour markers for inner clock
  const hourMarkers = [
    { label: '12AM', angle: 0 },
    { label: '2', angle: 30 },
    { label: '4', angle: 60 },
    { label: '6AM', angle: 90 },
    { label: '8', angle: 120 },
    { label: '10', angle: 150 },
    { label: '12PM', angle: 180 },
    { label: '2', angle: 210 },
    { label: '4', angle: 240 },
    { label: '6PM', angle: 270 },
    { label: '8', angle: 300 },
    { label: '10', angle: 330 },
  ];

  return (
    <View style={styles.clockContainer}>
      <Svg width={size} height={size}>
        <Defs>
          <SvgLinearGradient
            id="sleepArcGradient"
            x1="0%"
            y1="70%"
            x2="100%"
            y2="70%"
          >
            <Stop offset="0%" stopColor="#5714F3" />
            <Stop offset="50%" stopColor="#E879F9" />
            <Stop offset="100%" stopColor="#FEB014" />
          </SvgLinearGradient>
        </Defs>

        {/* Outer dark track ring */}
        <Circle
          cx={center}
          cy={center}
          r={outerTrackRadius}
          stroke={isLightMode ? 'lightgray' : Colors.black}
          strokeWidth={arcStrokeWidthtwo}
          fill="none"
        />

        {/* Sleep goal gradient arc */}
        <Path
          d={createArcPath(
            sleepGoalStartAngle,
            sleepGoalEndAngle,
            outerTrackRadius,
          )}
          stroke="url(#sleepArcGradient)"
          strokeWidth={arcStrokeWidth}
          fill="none"
          strokeLinecap="round"
        />

        {/* Marker lines on the arc */}
        {markers.map((angle, index) => {
          const innerPos = polarToCartesian(
            center,
            center,
            outerTrackRadius - 5,
            angle,
          );
          const outerPos = polarToCartesian(
            center,
            center,
            outerTrackRadius + 5,
            angle,
          );
          const progress = index / markers.length;
          return (
            <Line
              key={index}
              x1={innerPos.x}
              y1={innerPos.y}
              x2={outerPos.x}
              y2={outerPos.y}
              stroke={
                progress < 0.5
                  ? 'rgba(0, 0, 0, 0.20)'
                  : 'rgba(220, 24, 24, 0.20)'
              }
              strokeWidth={moderateScale(2.5)}
              strokeLinecap="round"
            />
          );
        })}

        {/* Inner clock face */}
        <Circle
          cx={center}
          cy={center}
          r={clockRadius}
          fill={isLightMode ? '#E5E7EB' : '#2c2c2d'}
          stroke={isLightMode ? '#D1D5DB' : '#333'}
          strokeWidth={1}
        />

        {/* Hour tick marks */}
        {hourMarkers.map((marker, index) => {
          const innerTick = polarToCartesian(
            center,
            center,
            clockRadius - 8,
            marker.angle,
          );
          const outerTick = polarToCartesian(
            center,
            center,
            clockRadius - 2,
            marker.angle,
          );
          return (
            <Line
              key={index}
              x1={innerTick.x}
              y1={innerTick.y}
              x2={outerTick.x}
              y2={outerTick.y}
              stroke={isLightMode ? '#9CA3AF' : '#555'}
              strokeWidth={1}
            />
          );
        })}

        {/* Hour labels */}
        {hourMarkers.map((marker, index) => {
          const labelPos = polarToCartesian(
            center,
            center,
            clockRadius - 22,
            marker.angle,
          );
          const isMainLabel =
            marker.label.includes('AM') || marker.label.includes('PM');
          return (
            <SvgText
              key={index}
              x={labelPos.x}
              y={labelPos.y + 4}
              fill={
                isMainLabel
                  ? isLightMode
                    ? '#1F2937'
                    : '#FFFFFF'
                  : isLightMode
                  ? 'rgba(31, 41, 55, 0.50)'
                  : 'rgba(255, 255, 255, 0.50)'
              }
              fontSize={isMainLabel ? moderateScale(13) : moderateScale(14.5)}
              fontFamily={Fonts.OutfitBold}
              fontWeight="700"
              textAnchor="middle"
            >
              {marker.label}
            </SvgText>
          );
        })}

        {/* Moon icon positioned outside SVG */}

        {/* Bottom sun icon */}
        <SvgText
          x={center}
          y={center + moderateScale(60)}
          fill="#f59e0b"
          fontSize={moderateScale(14)}
          textAnchor="middle"
        >
          &#9728;
        </SvgText>
      </Svg>

      {/* Bed icon at start of arc */}
      <View
        style={[
          styles.sleepArcBedIcon,
          {
            left: bedIconPos.x - iconSize / 2,
            top: bedIconPos.y - iconSize / 2,
          },
        ]}
      >
        <Sleepbadblack width={moderateScale(16)} height={moderateScale(16)} />
      </View>

      {/* Clock icon at end of arc */}
      <View
        style={[
          styles.sleepArcClockIcon,
          {
            left: clockIconPos.x - iconSize / 2,
            top: clockIconPos.y - iconSize / 2,
          },
        ]}
      >
        <Clock width={moderateScale(20)} height={moderateScale(20)} />
      </View>

      {/* Moon icon at center top of clock */}
      <View
        style={[
          styles.sleepClockMoonIcon,
          {
            left: center - moderateScale(10),
            top: center - moderateScale(65),
          },
        ]}
      >
        <ClockMoon width={moderateScale(20)} height={moderateScale(20)} />
      </View>
    </View>
  );
};

export default function SleepTab() {
  const { theme, mode } = useTheme();
  const isLightMode = mode === 'light';
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();

  const handleMenuPress = () => {
    navigation.navigate('ChatHistorySideMenuScreen');
  };

  const [activeTab, setActiveTab] = useState<'tools' | 'coach'>('tools');
  const [sleepGoalMinutes, setSleepGoalMinutes] = useState(510); // 8hr 30min = 510 minutes
  const [selectedDays, setSelectedDays] = useState([1, 2, 3, 4, 5]); // M-F selected

  // Alarm & Sleep Sound states
  const [selectedAlarmSound, setSelectedAlarmSound] = useState(8);
  const [alarmVolume, setAlarmVolume] = useState(0.5);
  const [selectedSleepSound, setSelectedSleepSound] = useState(11);
  const [sleepVolume, setSleepVolume] = useState(0.5);
  const [sleepTimer, setSleepTimer] = useState<'90min' | '4hr' | 'none'>('4hr');

  const alarmSounds = [
    'Church Bells',
    'Gentle Chime',
    'Morning Bird',
    'Soft Piano',
    'Wind Chime',
    'Crystal Bowl',
    'Harp Melody',
    'Flute Breeze',
    'Bell Tower',
    'Sunrise Tone',
  ];

  const sleepSounds = [
    'Country Night',
    'Fireplace',
    'Grato',
    'White Noise',
    'Forest',
    'Rain',
    'Thunderstorm',
    'River Flow',
    'Wind',
    'Crickets',
    'Mountain Creek',
    'Ocean Waves',
    'Deep Space',
    'Fan Noise',
    'Waterfall',
  ];

  const alarmSoundFiles = [
    'alarm_church_bells',
    'alarm_gentle_chime',
    'alarm_morning_bird',
    'alarm_soft_piano',
    'alarm_wind_chime',
    'alarm_crystal_bowl',
    'alarm_harp_melody',
    'alarm_flute_breeze',
    'alarm_bell_tower',
    'alarm_sunrise_tone',
  ];

  const sleepSoundFiles = [
    'sleep_country_night',
    'sleep_fireplace',
    'sleep_grato',
    'sleep_white_noise',
    'sleep_forest',
    'sleep_rain',
    'sleep_thunderstorm',
    'sleep_river_flow',
    'sleep_wind',
    'sleep_crickets',
    'sleep_mountain_creek',
    'sleep_ocean_waves',
    'sleep_deep_space',
    'sleep_fan_noise',
    'sleep_waterfall',
  ];

  const playSound = async (fileName: string, volume: number) => {
    try {
      SoundPlayer.stop();
    } catch (_) {}
    try {
      SoundPlayer.playSoundFile(fileName, 'wav');
      SoundPlayer.setVolume(volume);
    } catch (e) {
      console.warn('playSoundFile failed, trying loadSoundFile:', e);
      try {
        SoundPlayer.loadSoundFile(fileName, 'wav');
        SoundPlayer.play();
        SoundPlayer.setVolume(volume);
      } catch (e2) {
        console.warn('loadSoundFile also failed:', e2);
      }
    }
  };

  const handleAlarmSoundPress = (index: number) => {
    setSelectedAlarmSound(index);
    playSound(alarmSoundFiles[index], alarmVolume);
  };

  const handleSleepSoundPress = (index: number) => {
    setSelectedSleepSound(index);
    playSound(sleepSoundFiles[index], sleepVolume);
  };

  const handleAlarmVolumeChange = (vol: number) => {
    setAlarmVolume(vol);
    try {
      SoundPlayer.setVolume(vol);
    } catch (_) {}
  };

  const handleSleepVolumeChange = (vol: number) => {
    setSleepVolume(vol);
    try {
      SoundPlayer.setVolume(vol);
    } catch (_) {}
  };

  // Convert minutes to hours and remaining minutes for display
  const sleepGoalHours = Math.floor(sleepGoalMinutes / 60);
  const sleepGoalRemainingMinutes = sleepGoalMinutes % 60;

  const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  const chartColors = {
    sectionBg: isLightMode ? '#F5F0FF' : '#181f3093',
    dayText: isLightMode ? '#374151' : Colors.white,
    dayTextActive: isLightMode ? '#303030' : '#303030',
    dayCircleInnerBg: isLightMode ? '#F3F4F6' : Colors.darkBg3,
    sleepLabel: isLightMode ? '#6B7280' : Colors.gray7,
  };

  // Convert time to angle (12 hours = 360 degrees, starting from top)
  const bedtimeAngle = 265; // 8:50 PM
  const wakeAngle = 78; // 5:15 AM

  const toggleDay = (index: number) => {
    if (selectedDays.includes(index)) {
      setSelectedDays(selectedDays.filter(d => d !== index));
    } else {
      setSelectedDays([...selectedDays, index]);
    }
  };

  const [chatMessage, setChatMessage] = useState('');
  const scrollViewRef = useRef<ScrollView>(null);

  // Chat messages as state so we can add new messages
  const [chatMessages, setChatMessages] = useState([
    {
      id: 1,
      type: 'ai',
      text: 'Hello Jeremy. How are you today? How can I help you?',
    },
    {
      id: 2,
      type: 'user',
      text: 'Take me to the nutrition food log so I can log my lunch.',
    },
    {
      id: 3,
      type: 'ai',
      text: 'Of course Jeremy. Click the link below and your go straight to the nutrition food log.',
    },
    {
      id: 4,
      type: 'user',
      text: 'Take me to the nutrition food log so I can log my lunch.',
    },
  ]);

  // Send message function
  const handleSendMessage = () => {
    if (chatMessage.trim()) {
      const newMessage = {
        id: chatMessages.length + 1,
        type: 'user',
        text: chatMessage.trim(),
      };
      setChatMessages([...chatMessages, newMessage]);
      setChatMessage('');

      // Scroll to bottom after sending
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  };

  const renderSleepCoachContent = () => (
    <KeyboardAvoidingView
      style={styles.coachContainer}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={
        Platform.OS === 'ios' ? moderateScale(40) : moderateScale(30)
      }
    >
      <ScrollView
        ref={scrollViewRef}
        style={styles.chatScrollView}
        contentContainerStyle={styles.chatContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() =>
          scrollViewRef.current?.scrollToEnd({ animated: false })
        }
      >
        {chatMessages.map(message => (
          <View
            key={message.id}
            style={[
              styles.messageBubbleWrapper,
              message.type === 'ai'
                ? styles.aiMessageWrapper
                : styles.userMessageWrapper,
            ]}
          >
            {message.type === 'ai' ? (
              <View style={styles.svgBubbleWrapper}>
                <View style={styles.svgBubbleContainer}>
                  <Chatimagesvg
                    width="100%"
                    height="100%"
                    preserveAspectRatio="none"
                    style={StyleSheet.absoluteFill}
                  />
                  <View style={styles.svgTextWrapper}>
                    <AppText
                      style={[
                        styles.svgBubbleTextFirst,
                        { color: isLightMode ? '#6C62F5' : '#A78BFA' },
                      ]}
                    >
                      {message.text}
                    </AppText>
                  </View>
                </View>
              </View>
            ) : (
              <View style={styles.svgBubbleWrapper}>
                <View style={styles.svgBubbleContainerUser}>
                  <Chatimagesvgtwo
                    width="100%"
                    height="100%"
                    preserveAspectRatio="none"
                    style={StyleSheet.absoluteFill}
                    color={isLightMode ? '#1F2937' : '#FFFFFF'}
                  />
                  <View style={styles.svgTextWrapper}>
                    <AppText
                      style={[
                        styles.svgBubbleText,
                        { color: isLightMode ? '#1F2937' : '#FFFFFF' },
                      ]}
                    >
                      {message.text}
                    </AppText>
                  </View>
                </View>
              </View>
            )}
          </View>
        ))}
      </ScrollView>

      {/* Chat Input - Rounded pill container */}
      <View style={styles.chatInputWrapper}>
        <View
          style={[
            styles.chatInputContainer,
            {
              backgroundColor: isLightMode
                ? 'rgba(0, 0, 0, 0.08)'
                : 'rgba(255, 255, 255, 0.12)',
            },
          ]}
        >
          <TextInput
            style={[
              styles.chatInput,
              { color: isLightMode ? '#1F2937' : Colors.white },
            ]}
            placeholder="Ask anything about mental health"
            placeholderTextColor={isLightMode ? '#6B7280' : '#898383'}
            value={chatMessage}
            onChangeText={setChatMessage}
            onSubmitEditing={handleSendMessage}
          />
          {chatMessage ? (
            <TouchableOpacity
              style={styles.sendButton}
              activeOpacity={0.8}
              onPress={handleSendMessage}
            >
              <Sendsvg
                width={moderateScale(26)}
                height={moderateScale(26)}
                fill={isLightMode ? '#6B7280' : Colors.white}
              />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.sendButton} activeOpacity={0.8}>
              <InputChat
                width={moderateScale(22)}
                height={moderateScale(22)}
                color={isLightMode ? '#6B7280' : Colors.white}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
  );

  const renderSleepToolsContent = () => (
    <>
      {/* Sleep Goal Section */}
      <AppText style={[styles.sectionTitle, { color: theme.text }]}>
        Sleep Goal
      </AppText>
      <GradientSection
        backgroundColor={theme.homeSubBg}
        isLightMode={isLightMode}
      >
        <SleepGoalSlider
          value={sleepGoalMinutes}
          minValue={300}
          maxValue={720}
          onValueChange={setSleepGoalMinutes}
          isLightMode={isLightMode}
        />
        <AppText style={[styles.sleepGoalText, { color: theme.text }]}>
          {sleepGoalHours} hr {sleepGoalRemainingMinutes} min
        </AppText>
      </GradientSection>

      {/* Bedtime & Wake Up Schedule */}
      <AppText style={[styles.sectionTitle, { color: theme.text }]}>
        Bedtime & Wake Up Schedule
      </AppText>
      <GradientSectiontwo
        backgroundColor={theme.homeSubBg}
        isLightMode={isLightMode}
      >
        {/* Day Selector */}
        <View style={styles.daysRow}>
          {days.map((day, index) => {
            const isActive = selectedDays.includes(index);
            return (
              <TouchableOpacity
                key={index}
                onPress={() => toggleDay(index)}
                style={styles.dayCircleWrapper}
              >
                {isActive ? (
                  <View style={styles.dayCircleActive}>
                    <LinearGradient
                      colors={[Colors.gradientPurple, Colors.gradientOrange]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={StyleSheet.absoluteFillObject}
                    />
                    <AppText
                      style={[
                        styles.dayTextActive,
                        { color: chartColors.dayTextActive },
                      ]}
                    >
                      {day}
                    </AppText>
                  </View>
                ) : (
                  <View style={styles.dayCircleBorder}>
                    <LinearGradient
                      colors={[Colors.blue5916F1, Colors.orangeFEB013]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={StyleSheet.absoluteFillObject}
                    />
                    <View
                      style={[
                        styles.dayCircleInner,
                        { backgroundColor: chartColors.dayCircleInnerBg },
                      ]}
                    >
                      <AppText
                        style={[styles.dayText, { color: chartColors.dayText }]}
                      >
                        {day}
                      </AppText>
                    </View>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Bedtime and Wake Up Times */}
        <View style={styles.sleepTimesRow}>
          <View style={styles.sleepTimeItem}>
            <View style={styles.sleepIconRow}>
              <Bedtime />
              <AppText
                style={[styles.sleepLabel, { color: chartColors.sleepLabel }]}
              >
                {' '}
                Bedtime
              </AppText>
            </View>
            <AppText style={[styles.sleepTime, { color: theme.text }]}>
              8:50 PM
            </AppText>
          </View>

          <View style={styles.sleepTimeItem}>
            <View style={styles.sleepIconRow}>
              <Waketime />
              <AppText
                style={[styles.sleepLabel, { color: chartColors.sleepLabel }]}
              >
                {' '}
                Wake Up
              </AppText>
            </View>
            <AppText style={[styles.sleepTimetwo, { color: theme.text }]}>
              5:15 AM
            </AppText>
          </View>
        </View>

        {/* Sleep Clock with circular sleep goal arc */}
        <View style={{ marginTop: -10 }}>
          <SleepClock
            bedtimeAngle={bedtimeAngle}
            wakeAngle={wakeAngle}
            isLightMode={isLightMode}
            sleepGoalPercentage={((sleepGoalMinutes - 300) / (720 - 400)) * 100}
          />
        </View>
        {/* Total Sleep Duration */}
        <AppText style={[styles.totalSleepTime, { color: theme.text }]}>
          9 hr 25 min
        </AppText>
        <AppText style={[styles.sleepGoalMessage, { color: 'gray' }]}>
          This schedule satisfies your sleep goal
        </AppText>
      </GradientSectiontwo>
      <AppText
        style={[
          styles.soundCardTitle,
          { color: isLightMode ? '#1F2937' : Colors.white, marginTop: 10 },
        ]}
      >
        Alarm Sound
      </AppText>
      {/* Alarm Sound Section */}
      <View style={styles.soundCard}>
        <LinearGradient
          colors={
            isLightMode
              ? ['#FFFFFF', '#FFFFFF']
              : ['rgba(36, 36, 36, 0.75)', 'rgba(95, 83, 104, 0.75)']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />

        <View style={styles.soundGrid}>
          {chunkArray(alarmSounds, 5).map((row, rowIndex) => (
            <View key={rowIndex} style={styles.soundRow}>
              {row.map((sound, colIndex) => {
                const index = rowIndex * 5 + colIndex;
                return (
                  <TouchableOpacity
                    key={index}
                    onPress={() => handleAlarmSoundPress(index)}
                    activeOpacity={selectedAlarmSound === index ? 1 : 0.7}
                    style={styles.soundCircleWrapper}
                  >
                    <View
                      style={[
                        styles.soundCircle,
                        selectedAlarmSound === index
                          ? styles.alarmCircleActive
                          : styles.alarmCircleInactive,
                      ]}
                    />
                    {index === 0 && (
                      <AppText
                        style={[
                          styles.soundCircleLabel,
                          {
                            color: isLightMode
                              ? '#6B7280'
                              : 'rgba(255, 255, 255, 0.50)',
                          },
                        ]}
                      >
                        {sound}
                      </AppText>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>
        <View style={styles.volumeRow}>
          {isLightMode ? <SoundSvgFirstLight /> : <SoundSvgFirst />}
          <View style={styles.volumeSlider}>
            <VolumeSlider
              value={alarmVolume}
              onValueChange={handleAlarmVolumeChange}
              trackColor="#F59E0B"
              thumbColor={isLightMode ? '#D1D5DB' : Colors.white}
              inactiveTrackColor={
                isLightMode ? '#D1D5DB' : 'rgba(255, 255, 255, 0.40)'
              }
            />
          </View>
          {isLightMode ? <SoundSvgtwoLight /> : <SoundSvgtwo />}
        </View>
      </View>
      <AppText
        style={[
          styles.soundCardTitle,
          { color: isLightMode ? '#1F2937' : Colors.white },
        ]}
      >
        Sleep Sound
      </AppText>
      {/* Sleep Sound Section */}
      <View style={styles.soundCard}>
        <LinearGradient
          colors={
            isLightMode
              ? ['#FFFFFF', '#FFFFFF']
              : ['rgba(36, 36, 36, 0.75)', 'rgba(95, 83, 104, 0.75)']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />

        <View style={styles.soundGrid}>
          {chunkArray(sleepSounds, 5).map((row, rowIndex) => (
            <View key={rowIndex} style={styles.soundRow}>
              {row.map((sound, colIndex) => {
                const index = rowIndex * 5 + colIndex;
                return (
                  <TouchableOpacity
                    key={index}
                    onPress={() => handleSleepSoundPress(index)}
                    activeOpacity={selectedSleepSound === index ? 1 : 0.7}
                    style={styles.soundCircleWrapper}
                  >
                    <View
                      style={[
                        styles.soundCircle,
                        selectedSleepSound === index
                          ? styles.sleepCircleActive
                          : styles.sleepCircleInactive,
                      ]}
                    />
                    {(index < 3 ||
                      index === 5 ||
                      index === 6 ||
                      index === 10 ||
                      index === 11) && (
                      <AppText
                        style={[
                          styles.soundCircleLabel,
                          {
                            color: isLightMode
                              ? '#6B7280'
                              : 'rgba(255,255,255,0.7)',
                          },
                        ]}
                        numberOfLines={2}
                      >
                        {sound}
                      </AppText>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>

        {/* Timer Options */}
        <View style={styles.timerRow}>
          <View style={styles.timerOption}>
            <CustomToggle
              value={sleepTimer === '90min'}
              onValueChange={() => setSleepTimer('90min')}
              isLightMode={isLightMode}
            />
            <AppText
              style={[
                styles.timerText,
                {
                  color: isLightMode ? '#374151' : 'rgba(255, 255, 255, 0.50)',
                },
              ]}
            >
              90
              <AppText
                style={[
                  styles.timerTextTwo,
                  {
                    color: isLightMode
                      ? '#374151'
                      : 'rgba(255, 255, 255, 0.50)',
                  },
                ]}
              >
                min timer
              </AppText>
            </AppText>
          </View>
          <View style={styles.timerOption}>
            <CustomToggle
              value={sleepTimer === '4hr'}
              onValueChange={() => setSleepTimer('4hr')}
              isLightMode={isLightMode}
            />
            <AppText
              style={[
                styles.timerText,
                {
                  color: isLightMode ? '#374151' : 'rgba(255, 255, 255, 0.50)',
                },
              ]}
            >
              4
              <AppText
                style={[
                  styles.timerTextTwo,
                  {
                    color: isLightMode
                      ? '#374151'
                      : 'rgba(255, 255, 255, 0.50)',
                  },
                ]}
              >
                hr timer
              </AppText>
            </AppText>
          </View>
          <View style={styles.timerOption}>
            <CustomToggle
              value={sleepTimer === 'none'}
              onValueChange={() => setSleepTimer('none')}
              isLightMode={isLightMode}
            />
            <AppText
              style={[
                styles.timerText,
                {
                  color: isLightMode ? '#374151' : 'rgba(255, 255, 255, 0.50)',
                },
              ]}
            >
              no{' '}
              <AppText
                style={[
                  styles.timerTextTwo,
                  {
                    color: isLightMode
                      ? '#374151'
                      : 'rgba(255, 255, 255, 0.50)',
                  },
                ]}
              >
                timer
              </AppText>
            </AppText>
          </View>
        </View>

        <View style={styles.volumeRow}>
          {isLightMode ? <SoundSvgFirstLight /> : <SoundSvgFirst />}
          <View style={styles.volumeSlider}>
            <VolumeSlider
              value={sleepVolume}
              onValueChange={handleSleepVolumeChange}
              trackColor="#7C3AED"
              thumbColor={isLightMode ? '#D1D5DB' : Colors.white}
              inactiveTrackColor={
                isLightMode ? '#D1D5DB' : 'rgba(255, 255, 255, 0.40)'
              }
            />
          </View>
          {isLightMode ? <SoundSvgtwoLight /> : <SoundSvgtwo />}
        </View>
      </View>
    </>
  );

  return (
    <AppView
      style={[
        styles.container,
        { backgroundColor: theme.homeBg, paddingTop: insets.top },
      ]}
    >
      <MentalHealthHeaderBar onMenuPress={handleMenuPress} />

      <AppText style={[styles.title, { color: theme.text }]}>
        {activeTab === 'coach' ? 'Sleep Coach' : 'Sleep Optimization'}
      </AppText>

      {activeTab === 'coach' ? (
        <View style={styles.coachWrapper}>
          {/* Tab Toggle */}
          <View
            style={[
              styles.tabContainerCoach,
              {
                backgroundColor: isLightMode
                  ? '#E5E7EB'
                  : 'rgba(255, 255, 255, 0.15)',
              },
            ]}
          >
            <TouchableOpacity
              style={styles.tabButton}
              onPress={() => setActiveTab('tools')}
            >
              <View style={styles.tabGradient}>
                {activeTab === 'tools' && (
                  <LinearGradient
                    colors={[Colors.gradientPurple, Colors.gradientOrange]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={StyleSheet.absoluteFillObject}
                  />
                )}
                <AppText
                  style={[
                    styles.tabText,
                    {
                      color:
                        activeTab === 'tools'
                          ? isLightMode
                            ? Colors.white
                            : Colors.ActiveTabBalck
                          : isLightMode
                          ? Colors.ActiveTabBalck
                          : Colors.white,
                    },
                  ]}
                >
                  Sleep Tools
                </AppText>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.tabButton}
              onPress={() => setActiveTab('coach')}
            >
              <View style={styles.tabGradient}>
                {activeTab === 'coach' && (
                  <LinearGradient
                    colors={[Colors.gradientPurple, Colors.gradientOrange]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={StyleSheet.absoluteFillObject}
                  />
                )}
                <AppText
                  style={[
                    styles.tabText,
                    {
                      color:
                        activeTab === 'coach'
                          ? isLightMode
                            ? Colors.white
                            : Colors.ActiveTabBalck
                          : isLightMode
                          ? Colors.ActiveTabBalck
                          : Colors.white,
                    },
                  ]}
                >
                  Sleep Coach
                </AppText>
              </View>
            </TouchableOpacity>
          </View>

          {renderSleepCoachContent()}
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Tab Toggle */}
          <View
            style={[
              styles.tabContainer,
              {
                backgroundColor: isLightMode
                  ? '#E5E7EB'
                  : 'rgba(255, 255, 255, 0.15)',
              },
            ]}
          >
            <TouchableOpacity
              style={styles.tabButton}
              onPress={() => setActiveTab('tools')}
            >
              <View style={styles.tabGradient}>
                {activeTab === 'tools' && (
                  <LinearGradient
                    colors={[Colors.gradientPurple, Colors.gradientOrange]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={StyleSheet.absoluteFillObject}
                  />
                )}
                <AppText
                  style={[
                    styles.tabText,
                    {
                      color:
                        activeTab === 'tools'
                          ? isLightMode
                            ? Colors.white
                            : Colors.ActiveTabBalck
                          : isLightMode
                          ? Colors.ActiveTabBalck
                          : Colors.white,
                    },
                  ]}
                >
                  Sleep Tools
                </AppText>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.tabButton}
              onPress={() => setActiveTab('coach')}
            >
              <View style={styles.tabGradient}>
                {activeTab === 'coach' && (
                  <LinearGradient
                    colors={[Colors.gradientPurple, Colors.gradientOrange]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={StyleSheet.absoluteFillObject}
                  />
                )}
                <AppText
                  style={[
                    styles.tabText,
                    {
                      color:
                        activeTab === 'coach'
                          ? isLightMode
                            ? Colors.white
                            : Colors.ActiveTabBalck
                          : isLightMode
                          ? Colors.ActiveTabBalck
                          : Colors.white,
                    },
                  ]}
                >
                  Sleep Coach
                </AppText>
              </View>
            </TouchableOpacity>
          </View>

          {renderSleepToolsContent()}
        </ScrollView>
      )}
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
  containers: {
    maxWidth: 280,
    paddingHorizontal: 18,
    paddingVertical: 14,
    marginVertical: 6,
    position: 'relative',
  },
  text: {
    color: '#FFFFFF',
    fontSize: 13,
    lineHeight: 18,
  },

  /* ================= SVG BUBBLE STYLES ================= */
  svgBubbleWrapper: {
    marginBottom: moderateScale(4),
    minWidth: moderateScale(150),
  },
  svgBubbleContainer: {
    position: 'relative',
    minHeight: moderateScale(60),
    minWidth: moderateScale(150),
  },
  svgBubbleContainerUser: {
    position: 'relative',
    minHeight: moderateScale(60),
    minWidth: moderateScale(150),
  },
  svgBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  svgTextWrapper: {
    paddingHorizontal: moderateScale(16),
    paddingTop: moderateScale(6),
    paddingBottom: moderateScale(13), // Extra padding for arrow at bottom
  },
  svgBubbleTextFirst: {
    color: '#6C62F5',
    fontSize: moderateScale(13),
    fontFamily: Fonts.OutfitMedium,
    lineHeight: moderateScale(22),
  },
  svgBubbleText: {
    color: '#FFFFFF',
    fontSize: moderateScale(13),
    fontFamily: Fonts.OutfitMedium,
    lineHeight: moderateScale(22),
  },

  title: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.DrukWideBold,
    textAlign: 'center',
     marginTop: Platform.OS === 'ios' ? moderateScale(10) : moderateScale(0),
    marginBottom: moderateScale(15),
  },
  section: {
    marginBottom: moderateScale(13),
    borderRadius: moderateScale(10),
    overflow: 'hidden',
  },
  sectionNoOverflow: {
    marginBottom: moderateScale(13),
    borderRadius: moderateScale(20),
    overflow: 'visible',
  },
  sectionContent: {
    padding: moderateScale(16),
    paddingBottom: moderateScale(16),
    paddingTop: moderateScale(13),
  },
  sectionTitle: {
    fontSize: moderateScale(15),
    fontFamily: Fonts.OutfitSemiBold,
    marginBottom: moderateScale(2),
    paddingLeft: moderateScale(13),
  },
  tabContainer: {
    flexDirection: 'row',
    borderRadius: moderateScale(12),
    padding: moderateScale(4),
    marginBottom: moderateScale(20),
    height: moderateScale(35),
  },
  tabButton: {
    flex: 1,
    borderRadius: moderateScale(7),
    overflow: 'hidden',
  },
  tabGradient: {
    height: moderateScale(27),
    paddingHorizontal: moderateScale(20),
    borderRadius: moderateScale(7),
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  tabText: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitBold,
  },
  sleepGoalLabel: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitSemiBold,
    marginBottom: moderateScale(6),
    marginTop: moderateScale(10),
  },
  sleepGoalSlider: {
    marginBottom: moderateScale(6),
  },
  sliderTrack: {
    height: moderateScale(29),
    backgroundColor: '#1a1a1a',
    borderRadius: moderateScale(16),
    overflow: 'hidden',
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 5,
  },
  sliderFill: {
    height: moderateScale(20),
    borderRadius: moderateScale(16),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(4),
    minWidth: moderateScale(60),
  },
  sliderBedIcon: {
    width: moderateScale(24),
    height: moderateScale(24),
    borderRadius: moderateScale(12),
    alignItems: 'center',
    justifyContent: 'center',
  },
  sliderMarkersInner: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    paddingHorizontal: moderateScale(8),
  },
  sliderMarkerLine: {
    width: moderateScale(3),
    height: moderateScale(10),
    borderRadius: moderateScale(56),
  },
  sliderClockIcon: {
    marginRight: Platform.OS === 'ios' ? moderateScale(8) : moderateScale(0),
  },
  sleepGoalText: {
    fontSize: moderateScale(20),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: moderateScale(16),
  },
  dayCircleWrapper: {
    width: moderateScale(33),
    height: moderateScale(33),
  },
  dayCircleBorder: {
    width: moderateScale(33),
    height: moderateScale(33),
    borderRadius: moderateScale(20),
    overflow: 'hidden',
    padding: moderateScale(1),
  },
  dayCircleInner: {
    flex: 1,
    borderRadius: moderateScale(20),
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircleActive: {
    width: moderateScale(33),
    height: moderateScale(33),
    borderRadius: moderateScale(20),
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayText: {
    fontSize: moderateScale(20.43),
    fontFamily: Fonts.SyneSemiBold,
  },
  dayTextActive: {
    fontSize: moderateScale(20.43),
    fontFamily: Fonts.SyneSemiBold,
  },
  sleepTimesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: moderateScale(0),
  },
  sleepTimeItem: {
    flex: 1,
    alignItems: 'center',
  },
  sleepIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sleepLabel: {
    fontSize: moderateScale(20),
    fontFamily: Fonts.SyneMedium,
  },
  sleepTime: {
    fontSize: moderateScale(25),
    fontFamily: Fonts.SyneBold,
    paddingLeft: moderateScale(15),
    marginTop: -3,
  },
  sleepTimetwo: {
    fontSize: moderateScale(20),
    fontFamily: Fonts.SyneBold,
    paddingRight: moderateScale(15),
    marginTop: -3,
  },
  clockContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: moderateScale(10),
    position: 'relative',
  },
  clockIcon: {
    position: 'absolute',
    width: moderateScale(20),
    height: moderateScale(20),
    alignItems: 'center',
    justifyContent: 'center',
  },
  moonIcon: {
    fontSize: moderateScale(16),
  },
  sunIcon: {
    fontSize: moderateScale(16),
  },
  sleepArcBedIcon: {
    position: 'absolute',
    width: moderateScale(24),
    height: moderateScale(24),
    alignItems: 'center',
    justifyContent: 'center',
  },
  sleepArcClockIcon: {
    position: 'absolute',
    width: moderateScale(24),
    height: moderateScale(24),
    borderRadius: moderateScale(12),
    // backgroundColor: Colors.gradientOrange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sleepClockMoonIcon: {
    position: 'absolute',
    width: moderateScale(20),
    height: moderateScale(20),
    alignItems: 'center',
    justifyContent: 'center',
  },
  totalSleepTime: {
    fontSize: moderateScale(28),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginTop: moderateScale(-10),
  },
  sleepGoalMessage: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.SyneMedium,
    textAlign: 'center',
    marginTop: moderateScale(5),
  },
  // Sleep Coach styles
  coachWrapper: {
    flex: 1,
    paddingHorizontal: moderateScale(16),
  },
  coachContainer: {
    flex: 1,
  },
  tabContainerCoach: {
    flexDirection: 'row',
    borderRadius: moderateScale(12),
    padding: moderateScale(4),
    marginBottom: moderateScale(10),
    height: moderateScale(35),
  },
  chatScrollView: {
    flex: 1,
  },
  chatContent: {
    paddingBottom: moderateScale(10),
    paddingTop: moderateScale(5),
  },
  messageBubbleWrapper: {
    marginBottom: moderateScale(14),
    maxWidth: '75%',
  },

  /* ================= AI MESSAGE ================= */

  aiMessageWrapper: {
    alignSelf: 'flex-start',
    marginLeft: moderateScale(6),
  },

  aiMessageBubble: {
    backgroundColor: '#4C1D95', // exact deep purple
    borderTopLeftRadius: moderateScale(16),
    borderTopRightRadius: moderateScale(16),
    borderBottomRightRadius: moderateScale(16),
    borderBottomLeftRadius: moderateScale(6),
    paddingHorizontal: moderateScale(14),
    paddingVertical: moderateScale(12),
  },

  aiMessageText: {
    color: '#FFFFFF',
    fontSize: moderateScale(13),
    fontFamily: Fonts.OutfitRegular,
    lineHeight: moderateScale(18),
  },

  aiMessageTail: {
    position: 'absolute',
    left: -4,
    bottom: 8,
    width: 10,
    height: 10,
    backgroundColor: '#4C1D95',
    transform: [{ rotate: '45deg' }],
    borderBottomLeftRadius: 2,
  },

  /* ================= USER MESSAGE ================= */

  userMessageWrapper: {
    alignSelf: 'flex-end',
    marginRight: moderateScale(6),
  },

  userMessageBubble: {
    backgroundColor: '#1C1C1E',
    borderTopLeftRadius: moderateScale(16),
    borderTopRightRadius: moderateScale(16),
    borderBottomLeftRadius: moderateScale(16),
    borderBottomRightRadius: moderateScale(6),
    borderWidth: 1,
    borderColor: '#2F2F32',
    paddingHorizontal: moderateScale(14),
    paddingVertical: moderateScale(12),
  },

  userMessageText: {
    color: '#FFFFFF',
    fontSize: moderateScale(13),
    fontFamily: Fonts.OutfitRegular,
    lineHeight: moderateScale(18),
  },

  userMessageTail: {
    position: 'absolute',
    right: -4,
    bottom: 8,
    width: 10,
    height: 10,
    backgroundColor: '#1C1C1E',
    transform: [{ rotate: '45deg' }],
    borderBottomRightRadius: 2,
  },

  /* ================= AI BUBBLE (Purple border - Left Side) ================= */

  aiBubbleContainer: {
    position: 'relative',
    marginLeft: moderateScale(8),
    marginBottom: moderateScale(10),
  },
  aiBubble: {
    backgroundColor: '#232323',
    borderTopLeftRadius: moderateScale(14),
    borderTopRightRadius: moderateScale(14),
    borderBottomRightRadius: moderateScale(14),
    borderBottomLeftRadius: moderateScale(2),
    borderWidth: moderateScale(1.2),
    borderColor: '#6366F1',
    paddingHorizontal: moderateScale(14),
    paddingVertical: moderateScale(12),
  },
  aiBubbleText: {
    color: '#FFFFFF',
    fontSize: moderateScale(13),
    fontFamily: Fonts.OutfitRegular,
    lineHeight: moderateScale(18),
  },
  aiBubbleArrow: {
    position: 'absolute',
    left: moderateScale(0),
    bottom: moderateScale(-10),
    width: 0,
    height: 0,
    borderTopWidth: moderateScale(10),
    borderTopColor: '#6366F1',
    borderRightWidth: moderateScale(12),
    borderRightColor: 'transparent',
    borderBottomWidth: 0,
    borderLeftWidth: 0,
  },
  aiBubbleArrowInner: {
    position: 'absolute',
    left: moderateScale(1.2),
    bottom: moderateScale(-7),
    width: 0,
    height: 0,
    borderTopWidth: moderateScale(8),
    borderTopColor: '#232323',
    borderRightWidth: moderateScale(9),
    borderRightColor: 'transparent',
    borderBottomWidth: 0,
    borderLeftWidth: 0,
  },

  /* ================= USER BUBBLE (Gray border - Right Side) ================= */

  userBubbleContainer: {
    position: 'relative',
    marginRight: moderateScale(8),
    marginBottom: moderateScale(10),
  },
  userBubble: {
    backgroundColor: '#232323',
    borderTopLeftRadius: moderateScale(14),
    borderTopRightRadius: moderateScale(14),
    borderBottomLeftRadius: moderateScale(14),
    borderBottomRightRadius: moderateScale(2),
    borderWidth: moderateScale(1.2),
    borderColor: '#5A5A5C',
    paddingHorizontal: moderateScale(14),
    paddingVertical: moderateScale(12),
  },
  userBubbleText: {
    color: '#FFFFFF',
    fontSize: moderateScale(13),
    fontFamily: Fonts.OutfitRegular,
    lineHeight: moderateScale(18),
  },
  userBubbleArrow: {
    position: 'absolute',
    right: moderateScale(0),
    bottom: moderateScale(-10),
    width: 0,
    height: 0,
    borderTopWidth: moderateScale(10),
    borderTopColor: '#5A5A5C',
    borderLeftWidth: moderateScale(12),
    borderLeftColor: 'transparent',
    borderBottomWidth: 0,
    borderRightWidth: 0,
  },
  userBubbleArrowInner: {
    position: 'absolute',
    right: moderateScale(1.2),
    bottom: moderateScale(-7),
    width: 0,
    height: 0,
    borderTopWidth: moderateScale(8),
    borderTopColor: '#232323',
    borderLeftWidth: moderateScale(9),
    borderLeftColor: 'transparent',
    borderBottomWidth: 0,
    borderRightWidth: 0,
  },

  chatInputWrapper: {
    paddingBottom:
      Platform.OS === 'ios' ? moderateScale(100) : moderateScale(100),
    paddingTop: moderateScale(10),
  },
  chatInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: moderateScale(14),
    height: moderateScale(45),
    paddingHorizontal: 15,
  },
  chatInput: {
    flex: 1,
    backgroundColor: 'transparent',
    paddingHorizontal: moderateScale(0),
    paddingVertical: moderateScale(4),
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitMedium,
    color: Colors.white,
  },
  sendButton: {
    marginLeft: moderateScale(10),
    padding: moderateScale(4),
  },
  // Alarm & Sleep Sound Styles
  soundCard: {
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: moderateScale(20),
    padding: moderateScale(16),
    paddingHorizontal: 5,
  },
  soundCardTitle: {
    fontSize: moderateScale(15),
    fontFamily: Fonts.OutfitSemiBold,
    marginBottom: moderateScale(5),
  },
  soundGrid: {},
  soundRow: {
    flexDirection: 'row',
  },
  soundCircleWrapper: {
    flex: 1,
    alignItems: 'center',
    marginBottom: moderateScale(12),
  },
  soundCircle: {
    width: moderateScale(42),
    height: moderateScale(42),
    borderRadius: moderateScale(21),
    borderWidth: 1,
  },
  alarmCircleActive: {
    backgroundColor: '#FEB013',
    borderColor: '#FEB013',
  },
  alarmCircleInactive: {
    backgroundColor: 'transparent',
    borderColor: '#F59E0B',
  },
  sleepCircleActive: {
    backgroundColor: 'rgba(113, 86, 254, 0.86)',
    borderColor: '#7156FE',
  },
  sleepCircleInactive: {
    backgroundColor: 'transparent',
    borderColor: '#4338CA',
  },
  soundCircleLabel: {
    fontSize: moderateScale(9),
    fontFamily: Fonts.SyneMedium,
    textAlign: 'center',
    marginTop: moderateScale(4),
    width: moderateScale(50),
  },
  volumeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: moderateScale(20),
    paddingHorizontal: moderateScale(40),
  },
  volumeIcon: {
    fontSize: moderateScale(16),
  },
  volumeSlider: {
    flex: 1,
    marginHorizontal: moderateScale(8),
    justifyContent: 'center',
    height: moderateScale(30),
  },
  timerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: moderateScale(12),
    marginBottom: moderateScale(4),
    paddingHorizontal: moderateScale(25),
  },
  timerOption: {
    alignItems: 'center',
  },
  timerText: {
    fontSize: moderateScale(15),
    fontFamily: Fonts.SyneSemiBold,
  },
  timerTextTwo: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.SyneMedium,
  },
});
