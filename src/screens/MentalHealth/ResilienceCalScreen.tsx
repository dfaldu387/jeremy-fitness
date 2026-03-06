import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  FlatList,
  Dimensions,
  Linking,
  Keyboard,
  Platform,
  Switch,
  PanResponder,
  Animated,
} from 'react-native';
import Svg, { Path as SvgPath, Defs, LinearGradient as SvgLinearGradient, Stop, Rect } from 'react-native-svg';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { AppIcons, AppText, AppView } from '@components/shared';
import { Colors, Fonts } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import MentalHealthHeaderBar from '@components/custom/MentalHealthHeaderBar';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { Calendar } from 'react-native-calendars';
import {
  MoodWaveBlue,
  HappySvg,
  MoodOfSvg,
  SadSvgModal,
  BeingAnimation,
  MessageSvg,
  SendsSvg,
  GreenMessageSvg,
  BlueMessageSvg,
} from '@svgs/index';
import Voice from '@react-native-voice/voice';

// iOS-compatible GradientSection component
interface GradientSectionProps {
  children: React.ReactNode;
  style?: any;
  isLightMode?: boolean;
  horizontal?: boolean;
}

const GradientSection: React.FC<GradientSectionProps> = ({
  children,
  style,
  isLightMode = false,
  horizontal = false,
}) => (
  <View style={[styles.gradientWrapper, style]}>
    <LinearGradient
      colors={
        isLightMode
          ? ['rgba(245, 240, 255, 0.95)', 'rgba(230, 220, 245, 0.95)']
          : ['rgba(36, 36, 36, 0.75)', 'rgba(95, 83, 104, 0.75)']
      }
      start={{ x: 0, y: 0 }}
      end={horizontal ? { x: 1, y: 0 } : { x: 0, y: 1 }}
      style={StyleSheet.absoluteFillObject}
    />
    {children}
  </View>
);

export default function ResilienceCalScreen() {
  const { theme, mode } = useTheme();
  const isLightMode = mode === 'light';
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();

  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedDate, setSelectedDate] = useState('2025-04-11');
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const cardListRef = useRef<FlatList>(null);

  const flexCards = [
    { id: '0', title: 'Gratitude Flex', description: 'List 3 things you\'re grateful for today.' },
    { id: '1', title: 'Journaling Spark', description: 'What\'s one challenge you faced today?' },
    { id: '2', title: 'Breathing Exercise', description: '2 minute breathing exercise.' },
    { id: '3', title: 'Social Connection', description: 'Send a positive message to a friend or family' },
    { id: '4', title: 'Movement Flex', mentalFlexTitle: 'Micro Movement', description: 'Stretch your arms for 1 minute each.', mentalFlexDescription: 'Stretch arms for 2 minutes.'},
    { id: '5', title: 'Mindfulness Flex', mentalFlexTitle: 'Mindfulness Minute', description: 'Name 5 things you see.', mentalFlexDescription: 'Take 1 minute to name 5 things that you see.' },
    { id: '6', title: 'Reframe Flex', mentalFlexTitle: 'Cognitive Reframe', description: 'What\'s one worry?', mentalFlexDescription: 'What\'s one worry you have?' },
    { id: '7', title: 'Goal Flex', mentalFlexTitle: 'Mini Goal', description: 'List 3 things you\'re grateful for today.', mentalFlexDescription: 'Set a small goal to accomplish this week.' },
    { id: '8', title: 'Creative Flex', mentalFlexTitle: 'Creative Spark', description: 'Doodle something happy!', mentalFlexDescription: 'Doodle something happy and joyful.' },
  ];

  const SCREEN_WIDTH = Dimensions.get('window').width;
  const CARD_MARGIN = moderateScale(16);
  const CARD_WIDTH = SCREEN_WIDTH - CARD_MARGIN * 2 - moderateScale(10);
  const CARD_GAP = moderateScale(10);

  // Prevents onViewableItemsChanged from overriding activeCardIndex during programmatic scroll
  const skipViewableUpdate = useRef(false);

  const onViewableItemsChanged = useCallback(({ viewableItems }: any) => {
    if (skipViewableUpdate.current) return;
    if (viewableItems.length > 0) {
      setActiveCardIndex(viewableItems[0].index ?? 0);
    }
  }, []);

  const viewabilityConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const getItemLayout = useCallback((_: any, index: number) => ({
    length: CARD_WIDTH + CARD_GAP,
    offset: (CARD_WIDTH + CARD_GAP) * index,
    index,
  }), [CARD_WIDTH, CARD_GAP]);

  // When switching back to Resilience Cal tab, scroll FlatList to the active card
  useEffect(() => {
    if (selectedTab === 0 && cardListRef.current) {
      skipViewableUpdate.current = true;
      cardListRef.current.scrollToIndex({ index: activeCardIndex, animated: false });
      setTimeout(() => {
        skipViewableUpdate.current = false;
      }, 300);
    }
  }, [selectedTab, activeCardIndex]);

  // Auto-start movement timer when card 4 is shown in Mental Flex tab
  useEffect(() => {
    if (selectedTab === 1 && activeCardIndex === 4 && !isMovementRunning && movementTimeLeft > 0) {
      setIsMovementRunning(true);
    }
  }, [selectedTab, activeCardIndex, isMovementRunning, movementTimeLeft]);

  // Movement countdown timer
  useEffect(() => {
    if (!isMovementRunning || movementTimeLeft <= 0) return;

    const interval = setInterval(() => {
      setMovementTimeLeft(prev => {
        if (prev <= 1) {
          setIsMovementRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isMovementRunning, movementTimeLeft]);

  // Auto-start mindfulness timer when card 5 is shown in Mental Flex tab
  useEffect(() => {
    if (selectedTab === 1 && activeCardIndex === 5 && !isMindfulnessRunning && mindfulnessTimeLeft > 0) {
      setIsMindfulnessRunning(true);
    }
  }, [selectedTab, activeCardIndex, isMindfulnessRunning, mindfulnessTimeLeft]);

  // Mindfulness countdown timer
  useEffect(() => {
    if (!isMindfulnessRunning || mindfulnessTimeLeft <= 0) return;

    const interval = setInterval(() => {
      setMindfulnessTimeLeft(prev => {
        if (prev <= 1) {
          setIsMindfulnessRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isMindfulnessRunning, mindfulnessTimeLeft]);

  // Tracks how many chips were already filled before current listening session
  const chipBaseIndexRef = useRef(0);

  // Voice recognition setup
  useEffect(() => {
    const handleSpeech = (e: any) => {
      if (e.value && e.value.length > 0) {
        const spokenText = e.value[0];
        const words = spokenText.split(/[\s,]+/).filter((w: string) => w.trim());
        const baseIndex = chipBaseIndexRef.current;

        setMindfulnessChips(prev => {
          const updated = [...prev];
          // Map spoken words to chip slots starting from baseIndex
          words.forEach((word: string, i: number) => {
            const targetSlot = baseIndex + i;
            if (targetSlot < 5) {
              updated[targetSlot] = word.trim();
            }
          });
          // Auto-stop if all 5 filled
          const allFilled = updated.every(chip => chip !== '');
          if (allFilled) {
            Voice.stop().catch(() => {});
            setIsListening(false);
          }
          return updated;
        });
      }
    };

    const onSpeechEnd = () => {
      setIsListening(false);
    };

    const onSpeechError = () => {
      setIsListening(false);
    };

    Voice.onSpeechPartialResults = handleSpeech;
    Voice.onSpeechResults = handleSpeech;
    Voice.onSpeechEnd = onSpeechEnd;
    Voice.onSpeechError = onSpeechError;

    return () => {
      Voice.destroy().then(Voice.removeAllListeners).catch(() => {});
    };
  }, []);

  // Gratitude Flex inputs (card 0)
  const [gratitude1, setGratitude1] = useState('');
  const [gratitude2, setGratitude2] = useState('');
  const [gratitude3, setGratitude3] = useState('');

  // Journaling Spark state (card 1)
  const [journalText, setJournalText] = useState('');
  const [isJournalFocused, setIsJournalFocused] = useState(false);
  const maxCharacters = 300;
  const maxCharactersSocial = 50;

  // Breathing Exercise state (card 2)
  const [isBreathingButtonActive, setIsBreathingButtonActive] = useState(false);

  // Social Connection state (card 3)
  const [socialText, setSocialText] = useState('');
  const [isSocialFocused, setIsSocialFocused] = useState(false);
  const [showSendVia, setShowSendVia] = useState(false);
  const [showSentConfirmation, setShowSentConfirmation] = useState(false);

  // Movement Flex state (card 4)
  const [movementTimeLeft, setMovementTimeLeft] = useState(120);
  const [isMovementRunning, setIsMovementRunning] = useState(false);
  const isMovementComplete = movementTimeLeft === 0;

  // Mindfulness Flex state (card 5)
  const [mindfulnessChips, setMindfulnessChips] = useState<string[]>(['', '', '', '', '']);
  const [mindfulnessTimeLeft, setMindfulnessTimeLeft] = useState(60);
  const [isMindfulnessRunning, setIsMindfulnessRunning] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const isMindfulnessComplete = mindfulnessChips.every(chip => chip !== '');

  const startListening = async () => {
    if (isMindfulnessComplete) return;

    // Record how many chips are already filled so new words go to the right slots
    const filledCount = mindfulnessChips.filter(chip => chip !== '').length;
    chipBaseIndexRef.current = filledCount;

    try {
      setIsListening(true);
      await Voice.start('en-US');
    } catch (e) {
      setIsListening(false);
    }
  };

  // Reframe Flex state (card 6)
  const [worryText, setWorryText] = useState('');
  const [positiveText, setPositiveText] = useState('');

  // Goal Flex state (card 7)
  const [goalText, setGoalText] = useState('');
  const [goalWhyText, setGoalWhyText] = useState('');
  const [dailyReminder, setDailyReminder] = useState(false);

  // Creative Flex state (card 8)
  const [drawPaths, setDrawPaths] = useState<{ d: string; color: string; strokeWidth: number }[]>([]);
  const [currentPath, setCurrentPath] = useState<string>('');
  const [drawColor, setDrawColor] = useState(isLightMode ? '#333333' : '#FFFFFF');
  const [drawStrokeWidth, setDrawStrokeWidth] = useState(3);
  const [drawTool, setDrawTool] = useState<'pen' | 'eraser'>('pen');
  const [creativeTimeLeft, setCreativeTimeLeft] = useState(180);
  const [isCreativeRunning, setIsCreativeRunning] = useState(false);
  const canvasRef = useRef<View>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const SCREEN_HEIGHT = Dimensions.get('window').height;
  const CANVAS_HEIGHT = Math.round(SCREEN_HEIGHT * 0.42);
  const COLOR_PICKER_HEIGHT = moderateScale(140);
  const STROKE_SLIDER_HEIGHT = moderateScale(100);
  const colorPickerAnimY = useRef(new Animated.Value(moderateScale(80))).current;
  const strokeSliderAnimY = useRef(new Animated.Value(STROKE_SLIDER_HEIGHT / 2)).current;
  const colorYRef = useRef(moderateScale(80));
  const strokeYRef = useRef(STROKE_SLIDER_HEIGHT / 2);

  const hasDrawn = drawPaths.length > 0;

  // Auto-start creative timer when card 8 is shown in Mental Flex tab
  useEffect(() => {
    if (selectedTab === 1 && activeCardIndex === 8 && !isCreativeRunning && creativeTimeLeft > 0) {
      setIsCreativeRunning(true);
    }
  }, [selectedTab, activeCardIndex, isCreativeRunning, creativeTimeLeft]);

  // Creative countdown timer
  useEffect(() => {
    if (!isCreativeRunning || creativeTimeLeft <= 0) return;

    const interval = setInterval(() => {
      setCreativeTimeLeft(prev => {
        if (prev <= 1) {
          setIsCreativeRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isCreativeRunning, creativeTimeLeft]);

  const panResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (evt) => {
      setIsDrawing(true);
      const { locationX, locationY } = evt.nativeEvent;
      setCurrentPath(`M${locationX.toFixed(1)},${locationY.toFixed(1)}`);
    },
    onPanResponderMove: (evt) => {
      const { locationX, locationY } = evt.nativeEvent;
      setCurrentPath(prev => `${prev} L${locationX.toFixed(1)},${locationY.toFixed(1)}`);
    },
    onPanResponderRelease: () => {
      setIsDrawing(false);
      if (currentPath) {
        setDrawPaths(prev => [...prev, {
          d: currentPath,
          color: drawTool === 'eraser' ? (isLightMode ? '#F2F0F0' : '#2A2A2A') : drawColor,
          strokeWidth: drawTool === 'eraser' ? 20 : drawStrokeWidth,
        }]);
        setCurrentPath('');
      }
    },
  }), [currentPath, drawColor, drawStrokeWidth, drawTool, isLightMode]);

  // Color picker: interpolate color from Y position on gradient
  const getColorFromY = (y: number) => {
    const ratio = Math.max(0, Math.min(1, y / COLOR_PICKER_HEIGHT));
    const colors = [
      [255, 0, 0], [255, 119, 0], [255, 255, 0], [0, 255, 0],
      [0, 255, 255], [0, 0, 255], [139, 0, 255],
    ];
    const segment = ratio * (colors.length - 1);
    const idx = Math.floor(segment);
    const t = segment - idx;
    const c1 = colors[Math.min(idx, colors.length - 1)];
    const c2 = colors[Math.min(idx + 1, colors.length - 1)];
    const r = Math.round(c1[0] + (c2[0] - c1[0]) * t);
    const g = Math.round(c1[1] + (c2[1] - c1[1]) * t);
    const b = Math.round(c1[2] + (c2[2] - c1[2]) * t);
    return `rgb(${r},${g},${b})`;
  };

  const colorPickerPanResponder = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (evt) => {
      const y = Math.max(0, Math.min(COLOR_PICKER_HEIGHT, evt.nativeEvent.locationY));
      colorYRef.current = y;
      colorPickerAnimY.setValue(y - moderateScale(9));
      setDrawColor(getColorFromY(y));
      setDrawTool('pen');
    },
    onPanResponderMove: (evt) => {
      const y = Math.max(0, Math.min(COLOR_PICKER_HEIGHT, evt.nativeEvent.locationY));
      colorYRef.current = y;
      colorPickerAnimY.setValue(y - moderateScale(9));
      setDrawColor(getColorFromY(y));
    },
    onPanResponderRelease: () => {},
  })).current;

  // Stroke width slider
  const getStrokeFromY = (y: number) => {
    const ratio = Math.max(0, Math.min(1, y / STROKE_SLIDER_HEIGHT));
    return Math.round(1 + ratio * 14); // 1 to 15
  };

  const strokePanResponder = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (evt) => {
      const y = Math.max(0, Math.min(STROKE_SLIDER_HEIGHT, evt.nativeEvent.locationY));
      strokeYRef.current = y;
      strokeSliderAnimY.setValue(y - moderateScale(8));
      setDrawStrokeWidth(getStrokeFromY(y));
    },
    onPanResponderMove: (evt) => {
      const y = Math.max(0, Math.min(STROKE_SLIDER_HEIGHT, evt.nativeEvent.locationY));
      strokeYRef.current = y;
      strokeSliderAnimY.setValue(y - moderateScale(8));
      setDrawStrokeWidth(getStrokeFromY(y));
    },
    onPanResponderRelease: () => {},
  })).current;

  // Generic flex input (unused now, kept for safety)
  const [flexInput, setFlexInput] = useState('');

  // Keyboard height tracking
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, (e) => {
      setKeyboardHeight(e.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // Single modal state for all cards
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [keepBorderActive, setKeepBorderActive] = useState(false);

  // Theme-aware colors (same as MoodTrackingScreen)
  const themeColors = {
    tabBg: isLightMode ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.15)',
    calendarDayText: isLightMode ? '#374151' : Colors.white,
    calendarMonthText: isLightMode ? '#25E9D1' : Colors.yellowF6D42E,
    calendarDisabledText: isLightMode
      ? 'rgba(55, 65, 81, 0.25)'
      : 'rgba(255, 255, 255, 0.25)',
    calendarHeaderText: isLightMode ? '#374151' : Colors.white,
    calendarBorderColor: isLightMode ? '#D1D5DB' : Colors.white,
    selectedDateBorder: isLightMode ? '#7C3AED' : Colors.white,
    selectedDateText: isLightMode ? '#25E9D1' : Colors.yellowF6D42E,
    historyTitleGray: isLightMode ? '#9CA3AF' : Colors.gray,
    // Shared inline color tokens
    textPrimary: isLightMode ? '#374151' : Colors.white,
    textSecondary: isLightMode ? '#6B7280' : Colors.white,
    textMuted: isLightMode ? '#9CA3AF' : '#6B7280',
    placeholderText: isLightMode ? '#9CA3AF' : '#898383',
    inputBg: isLightMode ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.12)',
    accentTeal: '#25E9D1',
    paginationDotInactive: isLightMode ? 'rgba(0, 0, 0, 0.15)' : 'rgba(255, 255, 255, 0.30)',
    chipBorder: isLightMode ? 'rgba(0, 0, 0, 0.12)' : 'rgba(255, 255, 255, 0.15)',
    canvasBg: isLightMode ? 'rgba(0, 0, 0, 0.06)' : 'rgba(255, 255, 255, 0.08)',
    canvasBorder: isLightMode ? 'rgba(0, 0, 0, 0.10)' : 'rgba(255, 255, 255, 0.10)',
    containerBg: isLightMode ? 'rgba(0, 0, 0, 0.04)' : 'rgba(255, 255, 255, 0.06)',
    sliderTrack: isLightMode ? 'rgba(0, 0, 0, 0.15)' : 'rgba(255, 255, 255, 0.20)',
    toolInactive: isLightMode ? '#9CA3AF' : '#888888',
    // Creative Spark light mode tokens
    creativeContainerBg: isLightMode ? 'rgba(0, 0, 0, 0.04)' : 'rgba(255, 255, 255, 0.06)',
    instructionBorder: isLightMode ? 'rgba(0, 0, 0, 0.15)' : 'rgba(255, 255, 255, 0.28)',
    toolActiveBg: isLightMode ? 'rgba(0, 0, 0, 0.12)' : 'rgba(255, 255, 255, 0.15)',
    toolActiveIcon: isLightMode ? '#374151' : '#FFFFFF',
    toolInactiveIcon: isLightMode ? '#9CA3AF' : '#888',
    colorRingBorder: isLightMode ? '#374151' : '#FFFFFF',
    strokeTrackBg: isLightMode ? 'rgba(0, 0, 0, 0.15)' : 'rgba(255, 255, 255, 0.20)',
    strokeThumbBg: isLightMode ? '#374151' : '#FFFFFF',
    strokeThumbBorder: isLightMode ? 'rgba(0, 0, 0, 0.3)' : 'rgba(255, 255, 255, 0.5)',
    drawDefault: isLightMode ? '#333333' : '#FFFFFF',
    eraserColor: isLightMode ? '#F2F0F0' : '#2A2A2A',
    modalTitle: isLightMode ? '#1F2937' : Colors.white,
    modalSubtitle: isLightMode ? '#374151' : Colors.white,
    doneButtonBorder: isLightMode ? '#9CA3AF' : '#4D4D4D',
  };

  // Resilience history data
  const resilienceHistory = {
    '2025-04-11': [
      {
        time: '8:35 am',
        activity: 'Morning Meditation',
        type: 'Social Connection',
      },
      {
        time: '12:30 pm',
        activity: 'Breathing Exercise',
        type: 'Calm Practice',
      },
      { time: '6:15 pm', activity: 'Journal Entry', type: 'Reflection' },
    ],
    '2025-04-12': [
      { time: '9:00 am', activity: 'Mindful Walk', type: 'Movement' },
    ],
  };

  const moodOptions = [
    {
      id: 'better',
      label: 'I feel better. My mood has improved',
      Icon: HappySvg,
    },
    {
      id: 'same',
      label: 'I feel the same. My mood is unchanged.',
      Icon: SadSvgModal,
    },
    {
      id: 'worse',
      label: 'I feel worse. My mood has not improved.',
      Icon: MoodOfSvg,
    },
  ];

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatDateShort = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleDateString('en-US', { month: 'long' });
    const year = date.getFullYear();
    const weekday = date.toLocaleDateString('en-US', { weekday: 'long' });
    return `${weekday}, ${month} ${day}  ${year}`;
  };

  // Determine if current card has valid input
  const hasAnyInput = (() => {
    switch (activeCardIndex) {
      case 0:
        return !!(gratitude1.trim() || gratitude2.trim() || gratitude3.trim());
      case 1:
        return !!journalText.trim();
      case 2:
        return isBreathingButtonActive;
      case 3:
        return !!socialText.trim();
      case 4:
        return isMovementComplete;
      case 5:
        return isMindfulnessComplete;
      case 6:
        return !!(worryText.trim() && positiveText.trim());
      case 7:
        return !!(goalText.trim() && goalWhyText.trim());
      case 8:
        return hasDrawn;
      default:
        return !!flexInput.trim();
    }
  })();

  const handleDone = () => {
    if (activeCardIndex === 2) {
      // Breathing exercise — activate button, then show modal after delay
      setIsBreathingButtonActive(true);
      setTimeout(() => {
        setModalVisible(true);
      }, 1000);
      return;
    }
    if (activeCardIndex === 4 && isMovementComplete) {
      // Movement Flex — timer done, open mood modal
      setKeepBorderActive(true);
      setModalVisible(true);
      return;
    }
    if (activeCardIndex === 5 && isMindfulnessComplete) {
      // Mindfulness Flex — all 5 chips filled, open mood modal
      Voice.stop().catch(() => {});
      setIsListening(false);
      setKeepBorderActive(true);
      setModalVisible(true);
      return;
    }
    if (activeCardIndex === 3 && hasAnyInput) {
      // Social Connection — show Send via screen
      setShowSendVia(true);
      return;
    }
    if (hasAnyInput) {
      setKeepBorderActive(true);
      setModalVisible(true);
    }
  };

  const handleSendViaDone = () => {
    setShowSendVia(false);
    setShowSentConfirmation(true);
  };

  const handleSentDone = () => {
    setShowSentConfirmation(false);
    setKeepBorderActive(true);
    setModalVisible(true);
  };

  const handleOpenMessages = () => {
    Linking.openURL('sms:');
  };

  const handleModalDone = () => {
    console.log('Completed flex:', flexCards[activeCardIndex].title);
    console.log('Selected mood:', selectedMood);

    // Close modal and reset common state
    setModalVisible(false);
    setSelectedMood(null);
    setKeepBorderActive(false);

    // Reset inputs for the current card
    switch (activeCardIndex) {
      case 0:
        setGratitude1('');
        setGratitude2('');
        setGratitude3('');
        break;
      case 1:
        setJournalText('');
        break;
      case 2:
        setIsBreathingButtonActive(false);
        break;
      case 3:
        setSocialText('');
        setShowSendVia(false);
        setShowSentConfirmation(false);
        break;
      case 4:
        setMovementTimeLeft(120);
        setIsMovementRunning(false);
        break;
      case 5:
        setMindfulnessChips(['', '', '', '', '']);
        setMindfulnessTimeLeft(60);
        setIsMindfulnessRunning(false);
        setIsListening(false);
        break;
      case 6:
        setWorryText('');
        setPositiveText('');
        break;
      case 7:
        setGoalText('');
        setGoalWhyText('');
        setDailyReminder(false);
        break;
      case 8:
        setDrawPaths([]);
        setCurrentPath('');
        setDrawColor(isLightMode ? '#333333' : '#FFFFFF');
        setDrawStrokeWidth(3);
        setDrawTool('pen');
        setCreativeTimeLeft(180);
        setIsCreativeRunning(false);
        setIsDrawing(false);
        colorPickerAnimY.setValue(moderateScale(80) - moderateScale(9));
        colorYRef.current = moderateScale(80);
        strokeSliderAnimY.setValue(STROKE_SLIDER_HEIGHT / 2 - moderateScale(8));
        strokeYRef.current = STROKE_SLIDER_HEIGHT / 2;
        break;
      default:
        setFlexInput('');
        break;
    }

    // Advance to next card and go back to Resilience Cal tab
    const nextIndex = activeCardIndex < flexCards.length - 1 ? activeCardIndex + 1 : 0;
    setActiveCardIndex(nextIndex);
    setSelectedTab(0);
  };

  return (
    <AppView
      style={[
        styles.container,
        { backgroundColor: theme.homeBg, paddingTop: insets.top },
      ]}
    >
      <MentalHealthHeaderBar />
      <AppText style={[styles.title, { color: theme.text }]}>
        Resilience Building
      </AppText>

      {/* Tabs */}
      <View
        style={[styles.tabContainer, { backgroundColor: themeColors.tabBg }]}
      >
        <TouchableOpacity
          style={[styles.tab, selectedTab === 0 && styles.activeTab]}
          onPress={() => setSelectedTab(0)}
        >
          <AppText
            style={[
              styles.tabText,
              { color: selectedTab === 0 ? Colors.blacktabtext : theme.text },
            ]}
          >
            Resilience Cal
          </AppText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 1 && styles.activeTab]}
          onPress={() => setSelectedTab(1)}
        >
          <AppText
            style={[
              styles.tabText,
              { color: selectedTab === 1 ? Colors.blacktabtext : theme.text },
            ]}
          >
            Mental Flex
          </AppText>
        </TouchableOpacity>
      </View>

      <KeyboardAwareScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: moderateScale(190) + insets.bottom }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        enableOnAndroid={true}
        extraScrollHeight={Platform.OS === 'ios' ? (activeCardIndex === 0 ? moderateScale(60) : moderateScale(190)) : moderateScale(80)}
        extraHeight={moderateScale(80)}
        enableAutomaticScroll={true}
        enableResetScrollToCoords={false}
        scrollEnabled={!isDrawing}
      >
        {selectedTab === 0 && (
          <>
            <Calendar
              current={selectedDate}
              onDayPress={day => setSelectedDate(day.dateString)}
              theme={{
                backgroundColor: 'transparent',
                calendarBackground: 'transparent',
                textSectionTitleColor: '#6B7280',
                dayTextColor: themeColors.calendarDayText,
                todayTextColor: themeColors.calendarDayText,
                monthTextColor: themeColors.calendarMonthText,
                textDisabledColor: themeColors.calendarDisabledText,
                textMonthFontFamily: Fonts.SyneBold,
                textMonthFontSize: moderateScale(20),
                textDayFontFamily: Fonts.SyneBold,
                textDayFontSize: moderateScale(16),
                textDayHeaderFontFamily: Fonts.SyneBold,
                textDayHeaderFontSize: moderateScale(12),
                arrowColor: themeColors.calendarMonthText,
                'stylesheet.calendar.header': {
                  header: {
                    flexDirection: 'row',
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingVertical: moderateScale(10),
                  },
                  monthText: {
                    fontSize: moderateScale(20),
                    fontFamily: Fonts.SyneBold,
                    color: themeColors.calendarHeaderText,
                    marginHorizontal: moderateScale(10),
                  },
                  week: {
                    flexDirection: 'row',
                    justifyContent: 'space-around',
                    borderBottomWidth: 1,
                    borderBottomColor: themeColors.calendarBorderColor,
                    paddingBottom: moderateScale(8),
                    marginTop: moderateScale(-5),
                  },
                  dayHeader: {
                    width: moderateScale(40),
                    textAlign: 'center',
                    fontSize: moderateScale(12),
                    fontFamily: Fonts.SyneBold,
                    color: themeColors.calendarHeaderText,
                  },
                },
              }}
              markingType={'custom'}
              markedDates={{
                [selectedDate]: {
                  customStyles: {
                    container: {
                      borderWidth: 2,
                      borderColor: '#25E9D1',
                      borderStyle: 'dotted',
                      borderRadius: 20,
                      backgroundColor: 'transparent',
                    },
                    text: {
                      color: isLightMode ? '#374151' : Colors.white,
                      fontFamily: Fonts.SyneBold,
                      marginTop: 2,
                    },
                  },
                },
              }}
              renderArrow={direction =>
                direction === 'left' ? (
                  <AppIcons
                    name="arrow-up-long"
                    type="FontAwesome6"
                    color={'#25E9D1'}
                    size={20}
                  />
                ) : (
                  <AppIcons
                    name="arrow-down-long"
                    type="FontAwesome6"
                    color={'#25E9D1'}
                    size={20}
                  />
                )
              }
              style={styles.calendar}
            />

            <FlatList
              ref={cardListRef}
              data={flexCards}
              horizontal
              pagingEnabled={false}
              snapToInterval={CARD_WIDTH + CARD_GAP}
              snapToAlignment="start"
              decelerationRate="fast"
              showsHorizontalScrollIndicator={false}
              onViewableItemsChanged={onViewableItemsChanged}
              viewabilityConfig={viewabilityConfig}
              getItemLayout={getItemLayout}
              contentContainerStyle={{
                paddingHorizontal: CARD_MARGIN,
              }}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <GradientSection
                  style={[styles.historyCard, { width: CARD_WIDTH, marginHorizontal: 0, marginRight: CARD_GAP }]}
                  isLightMode={isLightMode}
                >
                  <AppText style={[styles.historyTitle, { color: theme.text }]}>
                    {formatDate(selectedDate)}
                  </AppText>
                  <AppText style={[styles.DailyTextOne, { color: theme.text }]}>
                    Daily Mental Flex
                  </AppText>
                  <AppText style={[styles.DailyTextTwo, { color: theme.text }]}>
                    {item.title}
                  </AppText>
                  <AppText style={[styles.DailyTextThree, { color: theme.text }]}>
                    {item.description}
                  </AppText>
                </GradientSection>
              )}
            />

            {/* Pagination Dots */}
            <View style={styles.paginationContainer}>
              {flexCards.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.paginationDot,
                    activeCardIndex === index && styles.paginationDotActive,
                  ]}
                />
              ))}
            </View>
          </>
        )}

        {selectedTab === 1 && (
          <>
            {/* Date Header */}
            <AppText style={[styles.mentalFlexDate, { color: theme.text }]}>
              {formatDateShort(selectedDate)}
            </AppText>

            {/* Daily Mental Flex */}
            <AppText
              style={[styles.mentalFlexSubtitle, { color: theme.text }]}
            >
              Daily Mental Flex
            </AppText>

            {/* Active Card Title */}
            <AppText
              style={[
                styles.mentalFlexTitle,
                { color: theme.text, marginTop: activeCardIndex === 0 ? moderateScale(10) : -10 },
              ]}
            >
              {flexCards[activeCardIndex].mentalFlexTitle || flexCards[activeCardIndex].title}
            </AppText>

            {/* Description */}
            <AppText
              style={[
                styles.mentalFlexDescription,
                { color: theme.text, marginBottom: (activeCardIndex === 1 || activeCardIndex === 3) ? 10 : activeCardIndex === 6 ? moderateScale(10) : moderateScale(25) },
              ]}
            >
              {flexCards[activeCardIndex].mentalFlexDescription || flexCards[activeCardIndex].description}
            </AppText>

            {/* === Card 0: Gratitude Flex — 3 text inputs === */}
            {activeCardIndex === 0 && (
              <View style={styles.inputsContainer}>
                <View
                  style={[
                    styles.inputWrapper,
                    {
                      backgroundColor: themeColors.inputBg,
                    },
                    (gratitude1.trim() || keepBorderActive) &&
                      styles.inputWrapperActive,
                  ]}
                >
                  <TextInput
                    style={[
                      styles.gratitudeInput,
                      { color: themeColors.textPrimary },
                      (gratitude1.trim() || keepBorderActive) && {
                        fontFamily: Fonts.OutfitMedium,
                      },
                    ]}
                    placeholder={modalVisible ? '' : 'Type here..'}
                    placeholderTextColor={themeColors.placeholderText}
                    value={gratitude1}
                    onChangeText={setGratitude1}
                  />
                  <MoodWaveBlue width={30} height={30} />
                </View>

                <View
                  style={[
                    styles.inputWrapper,
                    {
                      backgroundColor: themeColors.inputBg,
                    },
                    (gratitude2.trim() || keepBorderActive) &&
                      styles.inputWrapperActive,
                  ]}
                >
                  <TextInput
                    style={[
                      styles.gratitudeInput,
                      { color: themeColors.textPrimary },
                      (gratitude2.trim() || keepBorderActive) && {
                        fontFamily: Fonts.OutfitMedium,
                      },
                    ]}
                    placeholder={modalVisible ? '' : 'Type here..'}
                    placeholderTextColor={themeColors.placeholderText}
                    value={gratitude2}
                    onChangeText={setGratitude2}
                  />
                  <MoodWaveBlue width={30} height={30} />
                </View>

                <View
                  style={[
                    styles.inputWrapper,
                    {
                      backgroundColor: themeColors.inputBg,
                    },
                    (gratitude3.trim() || keepBorderActive) &&
                      styles.inputWrapperActive,
                  ]}
                >
                  <TextInput
                    style={[
                      styles.gratitudeInput,
                      { color: themeColors.textPrimary },
                      (gratitude3.trim() || keepBorderActive) && {
                        fontFamily: Fonts.OutfitMedium,
                      },
                    ]}
                    placeholder={modalVisible ? '' : 'Type here..'}
                    placeholderTextColor={themeColors.placeholderText}
                    value={gratitude3}
                    onChangeText={setGratitude3}
                  />
                  <MoodWaveBlue width={30} height={30} />
                </View>
              </View>
            )}

            {/* === Card 1: Journaling Spark — text area === */}
            {activeCardIndex === 1 && (
              <View
                style={[
                  styles.journalContainer,
                  {
                    backgroundColor: isLightMode
                      ? 'rgba(0, 0, 0, 0.08)'
                      : 'rgba(255, 255, 255, 0.11)',
                  },
                ]}
              >
                <View style={styles.journalHeader}>
                  <AppIcons
                    name="pen-clip"
                    type="FontAwesome6"
                    size={13}
                    color={isLightMode ? '#9CA3AF' : 'rgba(255, 255, 255, 0.30)'}
                  />
                  <AppText
                    style={[
                      styles.journalTimer,
                      { color: themeColors.textMuted },
                    ]}
                  >
                    3:00
                  </AppText>
                  <AppText
                    style={[
                      styles.journalTimer,
                      { color: themeColors.textMuted },
                    ]}
                  >
                    {journalText.length}/{maxCharacters}
                  </AppText>
                </View>

                <TextInput
                  style={[
                    isJournalFocused ? styles.journalheight : styles.journalInput,
                    { color: themeColors.textPrimary },
                  ]}
                  placeholder="Begin typing here..."
                  placeholderfontFamily={Fonts.SyneBold}
                  placeholderTextColor={themeColors.textMuted}
                  value={journalText}
                  onChangeText={text => {
                    if (text.length <= maxCharacters) {
                      setJournalText(text);
                    }
                  }}
                  onFocus={() => setIsJournalFocused(true)}
                  onBlur={() => setIsJournalFocused(false)}
                  multiline={true}
                  textAlignVertical="top"
                />
              </View>
            )}

            {/* === Card 2: Breathing Exercise — animation === */}
            {activeCardIndex === 2 && (
              <>
                <AppText
                  style={[styles.breathingSubDescription, { color: theme.text, marginBottom: 0, marginTop:-20 }]}
                >
                  Tap the icon below to begin.
                </AppText>

                <View style={styles.breathingWaveContainer}>
                  <View style={styles.soundWaveWrapper}>
                    <BeingAnimation width={260} height={260} />
                  </View>
                </View>

                <AppText
                  style={[
                    styles.breathingInstruction,
                    { color: isLightMode ? '#6B7280' : '#FFFFFF' },
                  ]}
                >
                  Position yourself in a comfortable positions. (pause for 4
                  seconds). Close your eyes and relax. We will begin in 3.... 2....
                  1.....
                </AppText>
              </>
            )}

            {/* === Card 3: Social Connection — text area OR Sent! confirmation === */}
            {activeCardIndex === 3 && !showSentConfirmation && (
              <View
                style={[
                  styles.journalContainer,
                  {
                    backgroundColor: isLightMode
                      ? 'rgba(0, 0, 0, 0.08)'
                      : 'rgba(255, 255, 255, 0.11)',
                  },
                ]}
              >
                <View style={styles.journalHeader}>
                  <MessageSvg width={moderateScale(14)} height={moderateScale(13)} />
                  <View style={{ flex: 1 }} />
                  <AppText
                    style={[
                      styles.journalTimer,
                      { color: themeColors.textMuted },
                    ]}
                  >
                    {socialText.length}/{maxCharactersSocial}
                  </AppText>
                </View>

                <View style={styles.socialInputWrapper}>
                  <TextInput
                    style={[
                      isSocialFocused ? styles.journalheight : styles.journalInput,
                      { color: isLightMode ? '#374151' : Colors.white, fontFamily: Fonts.SyneRegular },
                      ]}
                    placeholder="Begin typing here..."
                    placeholderTextColor={themeColors.textMuted}
                    value={socialText}
                    onChangeText={text => {
                      if (text.length <= maxCharactersSocial) {
                        setSocialText(text);
                      }
                    }}
                    onFocus={() => setIsSocialFocused(true)}
                    onBlur={() => setIsSocialFocused(false)}
                    multiline={true}
                    textAlignVertical="top"
                  />
                  <TouchableOpacity
                    style={styles.sendIconButton}
                    activeOpacity={0.7}
                    onPress={() => {
                      if (socialText.trim()) {
                        setShowSendVia(true);
                      }
                    }}
                  >
                    <SendsSvg
                      width={moderateScale(24)}
                      height={moderateScale(23)}
                      fill={socialText.trim() ? '#25E9D1' : isLightMode ? '#9CA3AF' : 'rgba(255, 255, 255, 0.30)'}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* Card 3 Sent! confirmation is now a modal — rendered below */}

            {/* Card 3 Send via is now a modal — rendered below */}

            {/* === Card 4: Micro Movement — timer + video placeholder === */}
            {activeCardIndex === 4 && (
              <>
                <AppText
                  style={[
                    styles.movementSubDescription,
                    { color: themeColors.textSecondary,marginTop:-10 },
                  ]}
                >
                  Follow movements below.
                </AppText>

                <View style={styles.movementVideoContainer}>
                  <View
                    style={[
                      styles.movementVideoPlaceholder,
                      isMovementComplete && styles.movementVideoPlaceholderActive,
                    ]}
                  />
                </View>

                <AppText
                  style={[
                    styles.movementTimer,
                    { color: isMovementComplete ? 'rgba(255, 255, 255, 0.45)' : isLightMode ? '#6B7280' : 'rgba(255, 255, 255, 0.45)' },
                  ]}
                >
                  {`${Math.floor(movementTimeLeft / 60)}:${String(movementTimeLeft % 60).padStart(2, '0')}`}
                </AppText>
              </>
            )}

            {/* === Card 5: Mindfulness Minute — voice chips + timer === */}
            {activeCardIndex === 5 && (
              <>
                <AppText
                  style={[
                    styles.mindfulnessSubDescription,
                    { color: themeColors.textSecondary },
                  ]}
                >
                  Tap icon below when ready, then speak 5 things you see.
                </AppText>

                <TouchableOpacity
                  style={styles.mindfulnessAnimationContainer}
                  onPress={startListening}
                  activeOpacity={0.7}
                >
                  <View style={[
                    styles.mindfulnessAnimationWrapper,
                    isListening && styles.mindfulnessAnimationListening,
                  ]}>
                    <BeingAnimation width={200} height={200} />
                  </View>
                </TouchableOpacity>

                {/* 5 Chips: 3 top row, 2 bottom row */}
                <View style={styles.mindfulnessChipsContainer}>
                  <View style={styles.mindfulnessChipsRow}>
                    {mindfulnessChips.slice(0, 3).map((chip, index) => (
                      <View
                        key={index}
                        style={[
                          styles.mindfulnessChip,
                          {
                            backgroundColor: isLightMode
                              ? 'rgba(0, 0, 0, 0.08)'
                              : 'rgba(255, 255, 255, 0.10)',
                          },
                          chip !== '' && styles.mindfulnessChipFilled,
                        ]}
                      >
                        <AppText
                          style={[
                            styles.mindfulnessChipText,
                            { color: themeColors.textPrimary },
                            chip === '' && styles.mindfulnessChipTextEmpty,
                          ]}
                          numberOfLines={1}
                        >
                          {chip}
                        </AppText>
                      </View>
                    ))}
                  </View>
                  <View style={styles.mindfulnessChipsRow}>
                    {mindfulnessChips.slice(3, 5).map((chip, index) => (
                      <View
                        key={index + 3}
                        style={[
                          styles.mindfulnessChip,
                          {
                            backgroundColor: isLightMode
                              ? 'rgba(0, 0, 0, 0.08)'
                              : 'rgba(255, 255, 255, 0.10)',
                          },
                          chip !== '' && styles.mindfulnessChipFilled,
                        ]}
                      >
                        <AppText
                          style={[
                            styles.mindfulnessChipText,
                            { color: themeColors.textPrimary },
                            chip === '' && styles.mindfulnessChipTextEmpty,
                          ]}
                          numberOfLines={1}
                        >
                          {chip}
                        </AppText>
                      </View>
                    ))}
                  </View>
                </View>

                {/* Timer */}
                <AppText
                  style={[
                    styles.mindfulnessTimer,
                    { color: isMindfulnessComplete ? '#25E9D1' : isLightMode ? '#6B7280' : '#25E9D1' },
                  ]}
                >
                  {`${Math.floor(mindfulnessTimeLeft / 60)}:${String(mindfulnessTimeLeft % 60).padStart(2, '0')}`}
                </AppText>
              </>
            )}

            {/* === Card 6: Cognitive Reframe — worry + positive alternative === */}
            {activeCardIndex === 6 && (
              <View style={styles.inputsContainer}>
                {/* Worry input */}
                <View
                  style={[
                    styles.inputWrapper,
                    {
                      backgroundColor: themeColors.inputBg,
                    },
                    (worryText.trim() || keepBorderActive) &&
                      styles.inputWrapperActive,
                  ]}
                >
                  <TextInput
                    style={[
                      styles.gratitudeInput,
                      { color: themeColors.textPrimary },
                      (worryText.trim() || keepBorderActive) && {
                        fontFamily: Fonts.OutfitMedium,
                      },
                    ]}
                    placeholder={modalVisible ? '' : 'Type here..'}
                    placeholderTextColor={themeColors.placeholderText}
                    value={worryText}
                    onChangeText={setWorryText}
                  />
                  <MoodWaveBlue width={30} height={30} />
                </View>

                {/* Positive alternative label */}
                <AppText
                  style={[
                    styles.reframeSubLabel,
                    { color: themeColors.textPrimary },
                  ]}
                >
                  Write a positive alternative to your worry.
                </AppText>

                {/* Positive alternative textarea */}
                <View
                  style={[
                    styles.reframeTextAreaWrapper,
                    {
                      backgroundColor: themeColors.inputBg,
                    },
                    (positiveText.trim() || keepBorderActive) &&
                      styles.inputWrapperActive,
                  ]}
                >
                  <TextInput
                    style={[
                      styles.reframeTextArea,
                      { color: themeColors.textPrimary },
                      (positiveText.trim() || keepBorderActive) && {
                        fontFamily: Fonts.OutfitMedium,
                      },
                    ]}
                    placeholder={modalVisible ? '' : 'Type here..'}
                    placeholderTextColor={themeColors.placeholderText}
                    value={positiveText}
                    onChangeText={setPositiveText}
                    multiline={true}
                    textAlignVertical="top"
                  />
                  <MoodWaveBlue
                    width={30}
                    height={30}
                    style={styles.reframeTextAreaIcon}
                  />
                </View>
              </View>
            )}

            {/* === Card 7: Mini Goal — goal + why + daily reminder toggle === */}
            {activeCardIndex === 7 && (
              <View style={styles.inputsContainer}>
                {/* Goal input */}
                <View
                  style={[
                    styles.inputWrapper,
                    {
                      backgroundColor: themeColors.inputBg,
                    },
                    (goalText.trim() || keepBorderActive) &&
                      styles.inputWrapperActive,
                  ]}
                >
                  <TextInput
                    style={[
                      styles.gratitudeInput,
                      { color: themeColors.textPrimary },
                      (goalText.trim() || keepBorderActive) && {
                        fontFamily: Fonts.OutfitMedium,
                      },
                    ]}
                    placeholder={modalVisible ? '' : 'Type here..'}
                    placeholderTextColor={themeColors.placeholderText}
                    value={goalText}
                    onChangeText={setGoalText}
                  />
                  <MoodWaveBlue width={30} height={30} />
                </View>

                {/* Why sub-label */}
                <AppText
                  style={[
                    styles.reframeSubLabel,
                    { color: themeColors.textPrimary },
                  ]}
                >
                  Why do you want to accomplish this goal?
                </AppText>

                {/* Why textarea */}
                <View
                  style={[
                    styles.reframeTextAreaWrapper,
                    {
                      backgroundColor: themeColors.inputBg,
                    },
                    (goalWhyText.trim() || keepBorderActive) &&
                      styles.inputWrapperActive,
                  ]}
                >
                  <TextInput
                    style={[
                      styles.reframeTextArea,
                      { color: themeColors.textPrimary },
                      (goalWhyText.trim() || keepBorderActive) && {
                        fontFamily: Fonts.OutfitMedium,
                      },
                    ]}
                    placeholder={modalVisible ? '' : 'Type here..'}
                    placeholderTextColor={themeColors.placeholderText}
                    value={goalWhyText}
                    onChangeText={setGoalWhyText}
                    multiline={true}
                    textAlignVertical="top"
                  />
                  <MoodWaveBlue
                    width={30}
                    height={30}
                    style={styles.reframeTextAreaIcon}
                  />
                </View>

                {/* Daily Reminder toggle */}
                <View style={styles.dailyReminderRow}>
                  <Switch
                    value={dailyReminder}
                    onValueChange={setDailyReminder}
                    trackColor={{ false: isLightMode ? 'rgba(0, 0, 0, 0.15)' : 'rgba(255, 255, 255, 0.15)', true: '#25E9D1' }}
                    thumbColor={Platform.OS === 'android' ? (dailyReminder ? '#FFFFFF' : '#CCCCCC') : undefined}
                    ios_backgroundColor={isLightMode ? 'rgba(0, 0, 0, 0.15)' : 'rgba(255, 255, 255, 0.15)'}
                    style={Platform.OS === 'ios' ? { transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }] } : undefined}
                  />
                  <AppText
                    style={[
                      styles.dailyReminderText,
                      { color: themeColors.textPrimary },
                    ]}
                  >
                    daily reminder
                  </AppText>
                </View>
              </View>
            )}

            {/* === Card 8: Creative Spark — drawing canvas === */}
            {activeCardIndex === 8 && (
              <View style={[styles.creativeContainer, { marginBottom: 200, backgroundColor: themeColors.creativeContainerBg }]}>
                {/* Timer + instruction */}
                <View style={styles.creativeHeaderRow}>
                  <View>
                  <AppIcons
                    name="pen-clip"
                    type="FontAwesome6"
                    size={13}
                    color={isLightMode ? '#9CA3AF' : 'rgba(255, 255, 255, 0.30)'}
                    style={{ position: 'absolute', left: 0 }}
                  />
                  </View>
                  <View>
                  <AppText
                    style={[styles.creativeTimer, { color: themeColors.textMuted }]}
                  >
                    {`${Math.floor(creativeTimeLeft / 60)}:${String(creativeTimeLeft % 60).padStart(2, '0')}`}
                  </AppText>
                  </View>
                  <View>

                  </View>
                </View>
                <AppText
                  style={[styles.creativeInstruction, { color: themeColors.textMuted, borderBottomColor: themeColors.instructionBorder }]}
                >
                  doodle something happy on the canvas below
                </AppText>

                {/* Canvas + tools row */}
                <View style={styles.creativeCanvasRow}>
                  {/* Drawing canvas */}
                  <View
                    ref={canvasRef}
                    style={[
                      styles.creativeCanvas,
                      { height: CANVAS_HEIGHT, backgroundColor: themeColors.canvasBg, borderColor: themeColors.canvasBorder },
                      hasDrawn && styles.creativeCanvasActive,
                    ]}
                    {...panResponder.panHandlers}
                  >
                    <Svg width="100%" height="100%">
                      {drawPaths.map((p, i) => (
                        <SvgPath
                          key={i}
                          d={p.d}
                          stroke={p.color}
                          strokeWidth={p.strokeWidth}
                          fill="none"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      ))}
                      {currentPath ? (
                        <SvgPath
                          d={currentPath}
                          stroke={drawTool === 'eraser' ? themeColors.eraserColor : drawColor}
                          strokeWidth={drawTool === 'eraser' ? 20 : drawStrokeWidth}
                          fill="none"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      ) : null}
                    </Svg>
                  </View>

                  {/* Tools column */}
                  <View style={styles.creativeToolsColumn}>
                    {/* Pen */}
                    <TouchableOpacity
                      onPress={() => setDrawTool('pen')}
                      style={[
                        styles.creativeToolButton,
                        drawTool === 'pen' && { backgroundColor: themeColors.toolActiveBg },
                      ]}
                    >
                      <AppIcons
                        name="pen"
                        type="FontAwesome6"
                        size={14}
                        color={drawTool === 'pen' ? themeColors.toolActiveIcon : themeColors.toolInactiveIcon}
                      />
                    </TouchableOpacity>

                    {/* Eraser */}
                    <TouchableOpacity
                      onPress={() => setDrawTool('eraser')}
                      style={[
                        styles.creativeToolButton,
                        drawTool === 'eraser' && { backgroundColor: themeColors.toolActiveBg },
                      ]}
                    >
                      <AppIcons
                        name="eraser"
                        type="FontAwesome6"
                        size={14}
                        color={drawTool === 'eraser' ? themeColors.toolActiveIcon : themeColors.toolInactiveIcon}
                      />
                    </TouchableOpacity>

                    {/* Color picker — draggable gradient */}
                    <View
                      style={[styles.creativeColorPicker, { height: COLOR_PICKER_HEIGHT }]}
                      {...colorPickerPanResponder.panHandlers}
                    >
                      <Svg width={moderateScale(22)} height={COLOR_PICKER_HEIGHT}>
                        <Defs>
                          <SvgLinearGradient id="rainbow" x1="0" y1="0" x2="0" y2="1">
                            <Stop offset="0" stopColor="#FF0000" />
                            <Stop offset="0.17" stopColor="#FF7700" />
                            <Stop offset="0.33" stopColor="#FFFF00" />
                            <Stop offset="0.5" stopColor="#00FF00" />
                            <Stop offset="0.67" stopColor="#00FFFF" />
                            <Stop offset="0.83" stopColor="#0000FF" />
                            <Stop offset="1" stopColor="#8B00FF" />
                          </SvgLinearGradient>
                        </Defs>
                        <Rect x="0" y="0" width={moderateScale(22)} height={COLOR_PICKER_HEIGHT} rx="11" fill="url(#rainbow)" />
                      </Svg>
                      {/* Selection ring */}
                      <Animated.View
                        style={[
                          styles.creativeColorRing,
                          { top: colorPickerAnimY, borderColor: themeColors.colorRingBorder },
                        ]}
                      />
                    </View>

                    {/* Stroke width slider — vertical track with thumb */}
                    <View
                      style={[styles.creativeStrokeSlider, { height: STROKE_SLIDER_HEIGHT }]}
                      {...strokePanResponder.panHandlers}
                    >
                      <View style={[styles.creativeStrokeTrack, { height: STROKE_SLIDER_HEIGHT, backgroundColor: themeColors.strokeTrackBg }]} />
                      <Animated.View
                        style={[
                          styles.creativeStrokeThumb,
                          { top: strokeSliderAnimY, backgroundColor: themeColors.strokeThumbBg, borderColor: themeColors.strokeThumbBorder },
                        ]}
                      />
                    </View>
                  </View>
                </View>
              </View>
            )}

          </>
        )}
      </KeyboardAwareScrollView>

      {/* Sent! Modal — Social Connection (card 3) */}
      <Modal
        visible={showSentConfirmation}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowSentConfirmation(false)}
      >
        <View style={styles.sentModalOverlay}>
          <View style={[styles.sentModalCard,{ backgroundColor: isLightMode ? 'rgba(255, 255, 255, 0.95)' : 'rgba(36, 36, 36, 0.95)' }]}>
           

            <AppText
              style={[
                styles.sendViaModalTitle,
                { color: themeColors.modalTitle },
              ]}
            >
              Social Connection
            </AppText>
            <AppText
              style={[
                styles.sendViaModalSubtitle,
                { color: themeColors.textPrimary },
              ]}
            >
              Send a positive message to a{'\n'}friend or family.
            </AppText>

            <View style={[styles.sentBadge, { backgroundColor: isLightMode ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.19)' }]}>
              <AppText style={[styles.sentBadgeText, { color: themeColors.modalTitle }]}>
                Sent!
              </AppText>
            </View>
          </View>

          <View style={styles.sentDoneContainer}>
            <TouchableOpacity
              style={styles.sentDoneButton}
              onPress={handleSentDone}
              activeOpacity={0.8}
            >
              <AppText style={styles.sentDoneText}>Done</AppText>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Single Mood Check Modal — shared across all cards */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <LinearGradient
              colors={
                isLightMode
                  ? ['rgba(245, 240, 255, 0.98)', 'rgba(230, 220, 245, 0.98)']
                  : ['rgba(36, 36, 36, 0.75)', 'rgba(95, 83, 104, 0.75)']
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFillObject}
            />

            <AppText
              style={[
                styles.modalTitle,
                { color: themeColors.modalTitle },
              ]}
            >
              Mood Check
            </AppText>
            <AppText
              style={[
                styles.modalSubtitle,
                { color: themeColors.textPrimary },
              ]}
            >
              How do feel after completing this{'\n'}Mental Flex?
            </AppText>

            <View style={styles.moodOptionsContainer}>
              {moodOptions.map(option => (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.moodOption,
                    selectedMood === option.id && styles.moodOptionSelected,
                  ]}
                  onPress={() => setSelectedMood(option.id)}
                  activeOpacity={0.8}
                >
                  <option.Icon width={40} height={40} />
                  <AppText
                    style={[
                      styles.moodOptionText,
                      { color: themeColors.textPrimary },
                    ]}
                  >
                    {option.label}
                  </AppText>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalDoneContainer}>
              <TouchableOpacity
                style={[
                  styles.modalDoneButton,
                  { borderColor: isLightMode ? '#9CA3AF' : '#4A4B4B' },
                  selectedMood && styles.modalDoneButtonActive,
                ]}
                onPress={handleModalDone}
                activeOpacity={0.8}
              >
                <AppText
                  style={[
                    styles.modalDoneText,
                    { color: themeColors.textPrimary },
                    selectedMood && styles.modalDoneTextActive,
                  ]}
                >
                  Done
                </AppText>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Send Via Modal — Social Connection (card 3) */}
      <Modal
        visible={showSendVia}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowSendVia(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.sendViaModalContainer}>
            <LinearGradient
              colors={
                isLightMode
                  ? ['rgba(245, 240, 255, 0.98)', 'rgba(230, 220, 245, 0.98)']
                  : ['rgba(36, 36, 36, 0.95)', 'rgba(95, 83, 104, 0.95)']
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFillObject}
            />

            <AppText
              style={[
                styles.sendViaModalTitle,
                { color: themeColors.modalTitle },
              ]}
            >
              Social Connection
            </AppText>
            <AppText
              style={[
                styles.sendViaModalSubtitle,
                { color: themeColors.textPrimary },
              ]}
            >
              Send a positive message to a{'\n'}friend or family.
            </AppText>

            <AppText
              style={[
                styles.sendViaLabel,
                { color: themeColors.textPrimary },
              ]}
            >
              Send via
            </AppText>

            <View style={styles.sendViaIconsRow}>
              <TouchableOpacity style={styles.sendViaIconWrapper} activeOpacity={0.7}>
                <GreenMessageSvg width={moderateScale(60)} height={moderateScale(60)} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.sendViaIconWrapper} activeOpacity={0.7}>
                <BlueMessageSvg width={moderateScale(60)} height={moderateScale(60)} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.openMessagesButton}
              onPress={handleOpenMessages}
              activeOpacity={0.8}
            >
              <AppText style={styles.openMessagesText}>
                Open Messages and allow on your device
              </AppText>
            </TouchableOpacity>

          </View>

          <TouchableOpacity
            style={styles.sendViaDoneButton}
            onPress={handleSendViaDone}
            activeOpacity={0.8}
          >
            <AppText style={styles.sendViaDoneText}>
              Done
            </AppText>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* Done Button — rendered last for Android elevation to work */}
      {selectedTab === 1 && !showSendVia && (
        <View style={[
          styles.doneButtonContainer,
          Platform.OS === 'android' && { elevation: 10 },
          keyboardHeight > 0 && Platform.OS === 'ios' && {
            bottom: keyboardHeight + moderateScale(10),
          },
          keyboardHeight > 0 && Platform.OS === 'android' && {
            bottom: moderateScale(10),
          },
        ]}>
          <TouchableOpacity
            style={[
              styles.doneButton,
              { borderColor: themeColors.doneButtonBorder },
              hasAnyInput && styles.doneButtonActive,
            ]}
            onPress={handleDone}
            activeOpacity={0.8}
          >
            <AppText
              style={[
                styles.doneButtonText,
                { color: themeColors.textPrimary },
                hasAnyInput && styles.doneButtonTextActive,
              ]}
            >
              Done
            </AppText>
          </TouchableOpacity>
        </View>
      )}
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradientWrapper: {
    borderRadius: moderateScale(10),
    overflow: 'hidden',
  },
  scrollContent: {
    paddingHorizontal: moderateScale(5),
  },
  title: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.DrukWideBold,
    textAlign: 'center',
     marginTop: Platform.OS === 'ios' ? moderateScale(20) : moderateScale(5),
    marginBottom: moderateScale(15),
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: moderateScale(4),
    borderRadius: moderateScale(12),
    alignSelf: 'center',
    marginTop: moderateScale(0),
    marginHorizontal: moderateScale(25),
    padding: moderateScale(5),
  },
  tab: {
    flex: 1,
    paddingVertical: moderateScale(12),
    alignItems: 'center',
    borderRadius: moderateScale(8),
  },
  activeTab: {
    backgroundColor: Colors.tabcolorset,
  },
  tabText: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitBold,
  },
  calendar: {
    borderRadius: moderateScale(14),
    marginHorizontal: moderateScale(16),
    marginBottom: moderateScale(0),
    backgroundColor: 'transparent',
    marginTop: moderateScale(-10),
  },
  historyCard: {
    padding: moderateScale(16),
    marginHorizontal: moderateScale(16),
    marginBottom: moderateScale(50),
    paddingTop: moderateScale(26),
    marginTop: moderateScale(20),
    paddingBottom: moderateScale(70),
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: moderateScale(0),
    marginBottom: moderateScale(20),
  },
  paginationDot: {
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: moderateScale(4),
    backgroundColor: 'rgba(150, 150, 150, 0.30)',
    marginHorizontal: moderateScale(4),
  },
  paginationDotActive: {
    backgroundColor: '#25E9D1',
    width: moderateScale(10),
    height: moderateScale(10),
    borderRadius: moderateScale(5),
  },
  historyTitle: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.OutfitSemiBold,
    marginBottom: moderateScale(12),
    textAlign: 'center',
  },
  DailyTextOne: {
    fontSize: moderateScale(15),
    fontFamily: Fonts.OutfitSemiBold,
    marginBottom: moderateScale(8),
    marginTop: moderateScale(8),
    paddingLeft: moderateScale(10),
  },
  DailyTextTwo: {
    fontSize: moderateScale(20),
    textAlign: 'center',
    fontFamily: Fonts.OutfitSemiBold,
    marginBottom: moderateScale(20),
  },
  DailyTextThree: {
    fontSize: moderateScale(15),
    textAlign: 'center',
    fontFamily: Fonts.SyneMedium,
  },
  // Mental Flex Tab Styles
  mentalFlexDate: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.OutfitSemiBold,
    textAlign: 'center',
    marginTop: moderateScale(15),
  },
  mentalFlexSubtitle: {
    fontSize: moderateScale(15),
    fontFamily: Fonts.OutfitSemiBold,
    marginTop: moderateScale(20),
    marginLeft: moderateScale(20),
    marginBottom: moderateScale(17),
  },
  mentalFlexTitle: {
    fontSize: moderateScale(20),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginTop: moderateScale(10),
    marginBottom: moderateScale(15),
  },
  mentalFlexDescription: {
    fontSize: moderateScale(15),
    fontFamily: Fonts.SyneSemiBold,
    textAlign: 'center',
    marginTop: moderateScale(8),
    marginBottom: moderateScale(25),
    maxWidth: '75%',
    alignSelf: 'center',
  },
  inputsContainer: {
    paddingHorizontal: moderateScale(20),
    gap: moderateScale(15),
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: moderateScale(14.5),
    paddingLeft: moderateScale(20),
    paddingRight: moderateScale(10),
    height: moderateScale(50),
    marginBottom: moderateScale(15),
  },
  inputWrapperActive: {
    borderWidth: 2,
    borderColor: '#23D3BE',
  },
  gratitudeInput: {
    flex: 1,
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitRegular,
    paddingVertical: 0,
  },
  gratitudeInputActive: {
    flex: 1,
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitMedium,
    paddingVertical: 0,
  },
  // Movement Flex Styles (card 4)
  movementSubDescription: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
    textAlign: 'center',
    marginBottom: moderateScale(25),
  },
  movementVideoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: moderateScale(20),
    marginBottom: moderateScale(15),
  },
  movementVideoPlaceholder: {
    width: '70%',
    aspectRatio: 1.1,
    borderRadius: moderateScale(14),
    borderWidth: 2,
    borderColor: 'rgba(37, 233, 209, 0.40)',
    backgroundColor: 'rgba(217, 217, 217, 0.00)',
  },
  movementVideoPlaceholderActive: {
    borderColor: '#25E9D1',
  },
  movementTimer: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.SyneSemiBold,
    textAlign: 'center',
    marginBottom: moderateScale(10),
  },
  // Mindfulness Flex Styles (card 5)
  mindfulnessSubDescription: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
    textAlign: 'center',
    marginBottom: moderateScale(15),
  },
  mindfulnessAnimationContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: moderateScale(20),
  },
  mindfulnessAnimationWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  mindfulnessAnimationListening: {
    opacity: 0.7,
  },
  mindfulnessChipsContainer: {
    paddingHorizontal: moderateScale(16),
    alignItems: 'center',
    gap: moderateScale(8),
    marginBottom: moderateScale(15),
  },
  mindfulnessChipsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: moderateScale(8),
  },
  mindfulnessChip: {
    borderRadius: moderateScale(20),
    paddingVertical: moderateScale(5),
    paddingHorizontal: moderateScale(22),
    minWidth: moderateScale(100),
    height: moderateScale(28),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  mindfulnessChipFilled: {
    borderColor: '#25E9D1',
    borderWidth: 2,
  },
  mindfulnessChipText: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.OutfitMedium,
  },
  mindfulnessChipTextEmpty: {
    opacity: 0.4,
  },
  mindfulnessTimer: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.SyneSemiBold,
    textAlign: 'center',
    marginBottom: moderateScale(-4),
  },
  // Reframe Flex Styles (card 6)
  reframeSubLabel: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
    marginTop: moderateScale(26),
    marginBottom: moderateScale(0),
    textAlign: 'center',
  },
  reframeTextAreaWrapper: {
    borderRadius: moderateScale(14.5),
    paddingLeft: moderateScale(20),
    paddingRight: moderateScale(10),
    paddingTop: moderateScale(12),
    paddingBottom: moderateScale(12),
    minHeight: moderateScale(120),
  },
  reframeTextArea: {
    flex: 1,
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitRegular,
    paddingVertical: 0,
    minHeight: moderateScale(90),
  },
  reframeTextAreaIcon: {
    position: 'absolute',
    right: moderateScale(10),
    top: moderateScale(12),
  },
  // Goal Flex Styles (card 7)
  dailyReminderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: moderateScale(0),
    alignSelf: 'flex-start',
    gap: moderateScale(10),
  },
  dailyReminderText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitMedium,
  },
  // Creative Flex Styles (card 8)
  creativeContainer: {
    marginHorizontal: moderateScale(16),
    borderRadius: moderateScale(14),
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    padding: moderateScale(12),
  },
  creativeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: moderateScale(4),
    position: 'relative',
  },
  creativeTimer: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.SyneSemiBold,
    textAlign: 'center',
  },
  creativeInstruction: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.SyneMedium,
    textAlign: 'center',
    marginBottom: moderateScale(10),
    paddingBottom: moderateScale(8),
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.28)',
  },
  creativeCanvasRow: {
    flexDirection: 'row',
    gap: moderateScale(6),
    
  },
  creativeCanvas: {
    flex: 1,
    borderRadius: moderateScale(10),
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
    overflow: 'hidden',
  },
  creativeCanvasActive: {
    borderColor: '#25E9D1',
  },
  creativeToolsColumn: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: moderateScale(6),
    paddingTop: moderateScale(0),
    width: moderateScale(30),
  },
  creativeToolButton: {
    width: moderateScale(26),
    height: moderateScale(26),
    borderRadius: moderateScale(13),
    alignItems: 'center',
    justifyContent: 'center',
  },
  creativeToolButtonActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  creativeColorPicker: {
    position: 'relative',
    width: moderateScale(22),
    borderRadius: moderateScale(11),
    overflow: 'visible',
    alignItems: 'center',
  },
  creativeColorRing: {
    position: 'absolute',
    width: moderateScale(18),
    height: moderateScale(18),
    borderRadius: moderateScale(9),
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
    backgroundColor: 'transparent',
    left: moderateScale(2),
  },
  creativeStrokeSlider: {
    position: 'relative',
    width: moderateScale(22),
    alignItems: 'center',
    justifyContent: 'center',
  },
  creativeStrokeTrack: {
    width: moderateScale(4),
    borderRadius: moderateScale(2),
    backgroundColor: 'rgba(255, 255, 255, 0.20)',
  },
  creativeStrokeThumb: {
    position: 'absolute',
    width: moderateScale(16),
    height: moderateScale(16),
    borderRadius: moderateScale(8),
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    left: moderateScale(3),
  },
  doneButtonContainer: {
    position: 'absolute',
    bottom: moderateScale(110),
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  doneButton: {
    backgroundColor: 'rgba(217, 217, 217, 0.16)',
    borderRadius: moderateScale(20),
    borderWidth: 3,
    width: moderateScale(99),
    height: moderateScale(39),
    justifyContent: 'center',
    alignItems: 'center',
     zIndex: 10,
     position:'relative',
  },
  doneButtonActive: {
    backgroundColor: 'rgba(37, 233, 209, 0.90)',
    borderWidth: 2,
    borderColor: '#25E9D1',
  },
  doneButtonText: {
    fontSize: moderateScale(15),
    fontFamily: Fonts.SyneBold,
  },
  doneButtonTextActive: {
    color: '#353535',
  },
  // Journaling Spark Styles
  journalContainer: {
    marginHorizontal: moderateScale(20),
    borderRadius: moderateScale(14),
    padding: moderateScale(15),
    // minHeight: moderateScale(100),
    paddingTop: 5,
  },
  journalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: moderateScale(10),
    marginTop: moderateScale(5),
  },
  journalTimer: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.SyneSemiBold,
  },
  journalCharCount: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitMedium,
  },
  journalInput: {
    flex: 1,
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitRegular,
    minHeight: moderateScale(220),
    paddingVertical: 0,
    marginTop: 10,
    paddingLeft: 10,
  },
  journalheight: {
    flex: 1,
    fontSize: moderateScale(13),
    fontFamily: Fonts.SyneMedium,
    minHeight: moderateScale(100),
    paddingVertical: 0,
    marginTop: 10,
    paddingLeft: 10,
  },
  // Breathing Exercise Styles
  breathingDescription: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.SyneSemiBold,
    textAlign: 'center',
    marginBottom: moderateScale(5),
  },
  breathingSubDescription: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
    textAlign: 'center',
    marginBottom: moderateScale(30),
  },
  breathingWaveContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: moderateScale(0),
    paddingHorizontal: moderateScale(20),
  },
  soundWaveWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  soundBar: {
    width: moderateScale(3),
    borderRadius: moderateScale(2),
  },
  breathingInstruction: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.OutfitRegular,
    textAlign: 'left',
    paddingHorizontal: moderateScale(20),
    marginBottom: moderateScale(20),
    lineHeight: moderateScale(20),
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: moderateScale(20),
  },
  modalContainer: {
    width: '100%',
    borderRadius: moderateScale(10),
    padding: moderateScale(20),
    overflow: 'hidden',
    paddingTop: moderateScale(10),
    paddingBottom: 40,
  },
  modalTitle: {
    fontSize: moderateScale(24),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginBottom: moderateScale(10),
  },
  modalSubtitle: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.SyneMedium,
    textAlign: 'center',
    marginBottom: moderateScale(15),
    lineHeight: 30,
  },
  moodOptionsContainer: {
    gap: moderateScale(15),
  },
  moodOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(15),
    borderRadius: moderateScale(10),
    backgroundColor: 'transparent',
  },
  moodOptionSelected: {
    borderWidth: 2,
    borderColor: '#25E9D1',
    borderRadius: moderateScale(20),
    height: moderateScale(85),
    width: '100%',
  },
  moodOptionText: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.SyneRegular,
    marginLeft: moderateScale(16),
    lineHeight: 25,
    flex: 1,
  },
  modalDoneContainer: {
    alignItems: 'center',
    marginTop: moderateScale(30),
  },
  modalDoneButton: {
    backgroundColor: 'rgba(217, 217, 217, 0.16)',
    borderRadius: moderateScale(20),
    borderWidth: 2,
    width: moderateScale(99),
    height: moderateScale(39),
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalDoneButtonActive: {
    backgroundColor: 'rgba(37, 233, 209, 0.90)',
    borderWidth: 2,
    borderColor: '#25E9D1',
  },
  modalDoneText: {
    fontSize: moderateScale(15),
    fontFamily: Fonts.SyneBold,
  },
  modalDoneTextActive: {
    color: '#353535',
  },
  // Send Via Modal Styles
  sendViaModalContainer: {
    width: '100%',
    borderRadius: moderateScale(10),
    overflow: 'hidden',
    paddingTop: moderateScale(25),
    paddingBottom: moderateScale(30),
    paddingHorizontal: moderateScale(20),
  },
  sendViaModalTitle: {
    fontSize: moderateScale(24),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginBottom: moderateScale(8),
    alignSelf: 'center',
  },
  sendViaModalSubtitle: {
    fontSize: moderateScale(15),
    fontFamily: Fonts.SyneMedium,
    textAlign: 'center',
    marginBottom: moderateScale(25),
    lineHeight: moderateScale(24),
    alignSelf: 'center',
  },
  sendViaLabel: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.SyneBold,
    marginBottom: moderateScale(20),
  },
  sendViaIconsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    gap: moderateScale(30),
    marginBottom: moderateScale(30),
  },
  sendViaIconWrapper: {
    width: moderateScale(70),
    height: moderateScale(70),
    borderRadius: moderateScale(35),
    justifyContent: 'center',
    alignItems: 'center',
  },
  openMessagesButton: {
    backgroundColor: 'rgba(36, 216, 194, 0.89)',
    borderRadius: moderateScale(20),
    paddingVertical: moderateScale(14),
    paddingHorizontal: moderateScale(25),
    width: '100%',
    alignItems: 'center',
    borderWidth:3,
    borderColor:'#25E9D1',
  },
  openMessagesText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.SyneBold,
    color: '#515151',
    textAlign: 'center',
  },
  // Sent Modal Styles
  sentModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: moderateScale(20),
  },
  sentDoneContainer: {
    position: 'absolute',
    bottom: moderateScale(80),
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  sentModalCard: {
    width: '100%',
    borderRadius: moderateScale(10),
    overflow: 'hidden',
    paddingTop: moderateScale(25),
    paddingBottom: moderateScale(30),
    paddingHorizontal: moderateScale(20),
    alignItems: 'center',
   
  },
  sentBadge: {
    borderWidth: 2,
    borderColor: '#25E9D1',
    borderRadius: moderateScale(20),
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(40),
    marginTop: moderateScale(10),
  
  },
  sentBadgeText: {
    fontSize: moderateScale(20),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
  },
  sentDoneButton: {
    backgroundColor: 'rgba(37, 233, 209, 0.90)',
    borderRadius: moderateScale(20),
    borderWidth: 2,
    borderColor: '#25E9D1',
    width: moderateScale(99),
    height: moderateScale(39),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: moderateScale(40),
  },
  sentDoneText: {
    fontSize: moderateScale(15),
    fontFamily: Fonts.SyneBold,
    color: '#353535',
  },
  sendViaDoneButton: {
    backgroundColor: 'rgba(217, 217, 217, 0.16)',
    borderRadius: moderateScale(20),
    borderWidth: 2,
    borderColor: '#4D4D4D',
    width: moderateScale(99),
    height: moderateScale(39),
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginTop: moderateScale(50),
  },
  sendViaDoneText: {
    fontSize: moderateScale(15),
    fontFamily: Fonts.SyneBold,
    color: Colors.white,
  },
  // Social Connection Styles
  socialInputWrapper: {
    flex: 1,
    position: 'relative',
  },
  sendIconButton: {
    position: 'absolute',
    bottom: moderateScale(-15),
    right: moderateScale(-10),
    width: moderateScale(36),
    height: moderateScale(36),
    borderRadius: moderateScale(18),
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Unused styles (kept for reference)
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(10),
    width: '100%',
    alignSelf: 'center',
    paddingLeft: moderateScale(40),
  },
  SetRightBorder: {
    width: 5,
    height: 16,
    backgroundColor: Colors.yellowFFD000,
    borderRadius: 300,
    position: 'absolute',
    right: 0,
    top: 50,
  },
  historyTime: {
    width: '25%',
    fontSize: moderateScale(12),
    fontFamily: Fonts.SyneSemiBold,
  },
  historyMood: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.SyneSemiBold,
    marginRight: moderateScale(8),
  },
  historyTitleGray: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.OutfitSemiBold,
    marginBottom: moderateScale(12),
    textAlign: 'center',
    marginTop: 20,
  },
});
