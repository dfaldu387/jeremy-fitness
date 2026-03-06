import React, { useState, useRef, useEffect, useCallback } from 'react';
import { StyleSheet, ScrollView, View, TouchableOpacity, Modal, Image, StatusBar, Platform, ActivityIndicator, FlatList } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '@context/ThemeContext';
import { AppIcons, AppText, AppView } from '@components/shared';
import { Colors, Fonts, screenWidth } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import FitnessToolsHeader from '@components/custom/FitnessToolsHeader';
import LinearGradient from 'react-native-linear-gradient';
import { Badge, Badgempty, FemaleSvgtwo, PlaypuseSVG, Invitesvg, DownloadSvg, GraphCountSvg } from '@svgs/index';
import { LineChart } from 'react-native-gifted-charts';
import NativeSensorService from '@services/NativeSensorService';
import BLEJumpRopeService, { BLEJumpRopeDevice } from '@services/BLEJumpRopeService';
import { useJumpRopeDashboard, useCreateJumpRopeSession, useJumpRopeChart } from '@customHooks';
import type { JumpRopeDashboard, JumpRopeBadgeItem } from '@customHooks';

// GradientCard component for iOS gradient compatibility
const GradientCard = ({
  colors,
  children,
  style,
  contentStyle,
  start = { x: 0, y: 0 },
  end = { x: 0, y: 1 },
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

type TabType = 'Recent' | 'Best' | 'Total';
type ChartTabType = 'Jumps' | 'Duration' | 'Burned' | 'Workout';
type PeriodType = 'Day' | 'Week' | 'Month' | 'Year';

export default function InteliRopeScreen() {
  const { theme, mode } = useTheme();
  const insets = useSafeAreaInsets();
  const [selectedTab, setSelectedTab] = useState<TabType>('Recent');
  const [selectedChartTab, setSelectedChartTab] = useState<ChartTabType>('Jumps');
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodType>('Day');
  const [showDropdown, setShowDropdown] = useState(false);
  const [showWorkoutModal, setShowWorkoutModal] = useState(false);
  const [showViewAllDataModal, setShowViewAllDataModal] = useState(false);
  const [showNewWorkoutModal, setShowNewWorkoutModal] = useState(false);
  const [isWorkoutPlaying, setIsWorkoutPlaying] = useState(false);
  const [workoutTimer, setWorkoutTimer] = useState(0); // in seconds
  const [totalJumps, setTotalJumps] = useState(0);
  const [caloriesBurned, setCaloriesBurned] = useState(0);
  const [showEndSession, setShowEndSession] = useState(false);
  const [lastSessionJumps, setLastSessionJumps] = useState(0);
  const [lastSessionDuration, setLastSessionDuration] = useState(0);
  const [lastSessionCalories, setLastSessionCalories] = useState(0);
  const sensorUnsubscribeRef = useRef<(() => void) | null>(null);
  const [selectedPointIndex, setSelectedPointIndex] = useState<number | null>(6);
  const chartTabScrollRef = useRef<ScrollView>(null);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // BLE Smart Rope state
  const [showRopeScanner, setShowRopeScanner] = useState(false);
  const [bleDevices, setBleDevices] = useState<BLEJumpRopeDevice[]>([]);
  const [bleConnected, setBleConnected] = useState(false);
  const [bleDeviceName, setBleDeviceName] = useState<string | null>(null);
  const [bleScanning, setBleScanning] = useState(false);
  const [bleConnecting, setBleConnecting] = useState(false);
  const [useBLERope, setUseBLERope] = useState(false);
  const bleJumpUnsubscribeRef = useRef<(() => void) | null>(null);
  const bleConnectionUnsubscribeRef = useRef<(() => void) | null>(null);

  // API hooks
  const { fetchDashboard, loading: dashboardLoading, dashboard } = useJumpRopeDashboard();
  const { createSession: apiCreateSession, loading: savingSession } = useCreateJumpRopeSession();
  const { fetchChartData, loading: chartLoading, chartData: apiChartData } = useJumpRopeChart();

  // Fetch dashboard on screen focus
  useFocusEffect(
    useCallback(() => {
      fetchDashboard();
    }, [])
  );

  // Fetch chart data when chart tab or period changes
  useEffect(() => {
    const typeMap: Record<string, 'jumps' | 'duration' | 'burned' | 'workout'> = {
      'Jumps': 'jumps', 'Duration': 'duration', 'Burned': 'burned', 'Workout': 'workout'
    };
    const periodMap: Record<string, 'day' | 'week' | 'month'> = {
      'Day': 'day', 'Week': 'week', 'Month': 'month', 'Year': 'month'
    };
    fetchChartData(typeMap[selectedChartTab], periodMap[selectedPeriod]);
  }, [selectedChartTab, selectedPeriod]);

  // Derive stats from dashboard based on selected tab
  const getStatsByTab = () => {
    if (!dashboard) return { jumps: 0, duration_seconds: 0, calories: 0 };
    switch (selectedTab) {
      case 'Recent':
        return dashboard.recent || { jumps: 0, duration_seconds: 0, calories: 0 };
      case 'Best':
        return dashboard.best;
      case 'Total':
        return dashboard.total;
      default:
        return { jumps: 0, duration_seconds: 0, calories: 0 };
    }
  };

  // Timer effect for workout
  useEffect(() => {
    if (isWorkoutPlaying) {
      timerIntervalRef.current = setInterval(() => {
        setWorkoutTimer(prev => prev + 1);
      }, 1000);
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    }
    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, [isWorkoutPlaying]);

  // Calculate calories dynamically as workout progresses
  useEffect(() => {
    if (workoutTimer > 0) {
      // MET-based: jump rope moderate = MET 11.8, ~70kg default body weight
      // Simplified: ~14 cal per minute
      const durationMinutes = workoutTimer / 60;
      const cal = durationMinutes * 14;
      setCaloriesBurned(parseFloat(cal.toFixed(1)));
    }
  }, [workoutTimer]);

  // Cleanup sensors on unmount
  useEffect(() => {
    return () => {
      if (sensorUnsubscribeRef.current) {
        sensorUnsubscribeRef.current();
        sensorUnsubscribeRef.current = null;
      }
      if (NativeSensorService.isCurrentlyTracking()) {
        NativeSensorService.stopTracking();
      }
      // Cleanup BLE subscriptions on unmount
      if (bleJumpUnsubscribeRef.current) {
        bleJumpUnsubscribeRef.current();
        bleJumpUnsubscribeRef.current = null;
      }
      if (bleConnectionUnsubscribeRef.current) {
        bleConnectionUnsubscribeRef.current();
        bleConnectionUnsubscribeRef.current = null;
      }
    };
  }, []);

  // BLE connection state listener
  useEffect(() => {
    const unsubscribe = BLEJumpRopeService.onConnectionChange((connected) => {
      setBleConnected(connected);
      if (!connected) {
        setBleDeviceName(null);
        setUseBLERope(false);
      }
    });
    bleConnectionUnsubscribeRef.current = unsubscribe;
    return () => {
      unsubscribe();
    };
  }, []);

  // Open scanner modal and start BLE scan
  const handleOpenRopeScanner = useCallback(() => {
    setBleDevices([]);
    setShowRopeScanner(true);
    setBleScanning(true);

    const unsubDeviceFound = BLEJumpRopeService.onDeviceFound((device) => {
      setBleDevices(prev => {
        if (prev.find(d => d.id === device.id)) return prev;
        // Sort: rope-likely devices first, then by RSSI
        const updated = [...prev, device];
        updated.sort((a, b) => {
          if (a.isLikelyRope && !b.isLikelyRope) return -1;
          if (!a.isLikelyRope && b.isLikelyRope) return 1;
          return (b.rssi || -100) - (a.rssi || -100);
        });
        return updated;
      });
    });

    BLEJumpRopeService.startScan().then(() => {
      // Scan auto-stops after 15s; update scanning state
      setTimeout(() => setBleScanning(false), 15500);
    });

    // Cleanup device-found listener when scanner closes
    return () => {
      unsubDeviceFound();
      BLEJumpRopeService.stopScan();
      setBleScanning(false);
    };
  }, []);

  // Connect to a BLE rope device
  const handleConnectRopeDevice = useCallback(async (deviceId: string) => {
    setBleConnecting(true);
    const success = await BLEJumpRopeService.connectToDevice(deviceId);
    setBleConnecting(false);

    if (success) {
      const name = BLEJumpRopeService.getConnectedDeviceName();
      setBleConnected(true);
      setBleDeviceName(name);
      setUseBLERope(true);
      setShowRopeScanner(false);
    }
  }, []);

  // Disconnect BLE rope
  const handleDisconnectRope = useCallback(async () => {
    await BLEJumpRopeService.disconnect();
    setBleConnected(false);
    setBleDeviceName(null);
    setUseBLERope(false);
  }, []);

  // Rescan for devices
  const handleRescan = useCallback(() => {
    setBleDevices([]);
    setBleScanning(true);

    BLEJumpRopeService.startScan().then(() => {
      setTimeout(() => setBleScanning(false), 15500);
    });
  }, []);

  // Convert totalJumps to display digits (min 3 digits)
  const jumpDigits = totalJumps.toString().padStart(3, '0').split('').map(Number);

  // Format timer to HH:MM:SS
  const formatTimer = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Handle start/pause workout
  const handlePlayPause = () => {
    if (!isWorkoutPlaying) {
      // Starting or resuming
      if (useBLERope && bleConnected) {
        // BLE smart rope mode
        if (!bleJumpUnsubscribeRef.current) {
          BLEJumpRopeService.resetJumpCount();
          const unsubscribe = BLEJumpRopeService.onJumpCount((count) => {
            setTotalJumps(count);
          });
          bleJumpUnsubscribeRef.current = unsubscribe;
        }
      } else {
        // Phone accelerometer fallback
        if (!NativeSensorService.isCurrentlyTracking()) {
          NativeSensorService.resetStepCount();
          NativeSensorService.startTracking();
          const unsubscribe = NativeSensorService.subscribe((data) => {
            if (data.steps !== undefined) {
              setTotalJumps(data.steps);
            }
          });
          sensorUnsubscribeRef.current = unsubscribe;
        } else {
          NativeSensorService.resume();
        }
      }
    } else {
      // Pausing
      if (!useBLERope) {
        NativeSensorService.pause();
      }
    }
    setIsWorkoutPlaying(!isWorkoutPlaying);
  };

  // Handle save workout - pause sensors and show End Session summary
  const handleSaveWorkout = () => {
    setIsWorkoutPlaying(false);
    if (NativeSensorService.isCurrentlyTracking()) {
      NativeSensorService.pause();
    }
    setShowEndSession(true);
  };

  // Handle end session - stop sensors, save to API, close modal and reset
  const handleEndSession = async () => {
    // Stop and clean up sensors
    if (sensorUnsubscribeRef.current) {
      sensorUnsubscribeRef.current();
      sensorUnsubscribeRef.current = null;
    }
    if (NativeSensorService.isCurrentlyTracking()) {
      NativeSensorService.stopTracking();
    }
    // Clean up BLE jump subscription (but keep connection alive)
    if (bleJumpUnsubscribeRef.current) {
      bleJumpUnsubscribeRef.current();
      bleJumpUnsubscribeRef.current = null;
    }

    // Save session to API
    try {
      const avgJpm = workoutTimer > 0 ? totalJumps / (workoutTimer / 60) : 0;
      await apiCreateSession({
        jump_count: totalJumps,
        duration_seconds: workoutTimer,
        calories_burned: caloriesBurned,
        session_date: new Date().toISOString().split('T')[0],
        avg_jumps_per_minute: parseFloat(avgJpm.toFixed(1)),
        trip_count: 0,
        rope_device_id: bleConnected ? (bleDeviceName || undefined) : undefined,
      });
      // Refresh dashboard after saving
      fetchDashboard();
    } catch (err) {
      console.error('Failed to save jump rope session:', err);
    }

    // Save session data before resetting
    setLastSessionJumps(totalJumps);
    setLastSessionDuration(workoutTimer);
    setLastSessionCalories(caloriesBurned);
    setShowEndSession(false);
    setShowNewWorkoutModal(false);
    // Reset all workout data
    setWorkoutTimer(0);
    setTotalJumps(0);
    setCaloriesBurned(0);
  };

  // Get current date formatted
  const getCurrentDate = () => {
    const date = new Date();
    const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' };
    return date.toLocaleDateString('en-US', options).replace(',', ',');
  };

  // Theme-aware colors
  const cardGradient = mode === 'light'
    ? ['#F8FAFC', '#EEF2F7']
    : ['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)'];
  const textColor = mode === 'light' ? '#1F2937' : Colors.white;
  const subtextColor = mode === 'light' ? '#9AA3AC' : '#6C7278';

  // Modal theme colors
  const modalOverlayBg = mode === 'light' ? 'rgba(0, 0, 0, 0.5)' : '#000000';
  const modalGradient = mode === 'light'
    ? ['#FFFFFF', '#F5F7FA']
    : ['rgba(31, 41, 55, 0.95)', 'rgba(17, 24, 39, 0.95)'];
  const workoutModalGradient = mode === 'light'
    ? ['#FFFFFF', '#F5F7FA']
    : ['rgba(31, 41, 55, 0.99)', 'rgba(17, 24, 39, 0.99)'];
  const newWorkoutModalGradient = mode === 'light'
    ? ['rgba(248, 250, 252, 0.95)', 'rgba(241, 245, 249, 0.95)']
    : ['rgba(64, 84, 112, 0.99)', 'rgba(29, 41, 67, 0.99)'];
  const modalTextColor = mode === 'light' ? '#1F2937' : Colors.white;
  const modalSubtextColor = mode === 'light' ? '#6B7280' : Colors.white;
  const statRowBg = mode === 'light' ? '#F1F5F9' : 'rgba(255, 255, 255, 0.11)';
  const statCardBg = mode === 'light' ? '#F8FAFC' : 'rgba(255, 255, 255, 0.11)';
  const statCardShadow = mode === 'light' ? '#94A3B8' : 'rgba(0, 0, 0, 0.15)';
  const counterBorderColor = mode === 'light' ? '#1F2937' : '#C4BEBE';
  const timerTextColor = mode === 'light' ? '#8B0020' : '#C4BEBE';
  const activeTabTextColor = mode === 'light' ? '#FF0029' : Colors.white;
  const closeButtonBg = mode === 'light' ? '#F1F5F9' : 'rgba(255, 255, 255, 0.11)';

  const tabs: TabType[] = ['Recent', 'Best', 'Total'];
  const chartTabs: ChartTabType[] = ['Jumps', 'Duration', 'Burned', 'Workout'];
  const periods: PeriodType[] = ['Day', 'Week', 'Month', 'Year',];

  // Build gifted-charts LineChart data from API response
  const chartSpacing = moderateScale(38);
  const giftedChartData = (() => {
    if (!apiChartData?.data?.length) return [{ value: 0, label: '' }, { value: 0, label: '' }];
    // Find today's label to highlight it
    const now = new Date();
    const todayDay = String(now.getDate()).padStart(2, '0');
    const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const todayMonth = monthNames[now.getMonth()];
    const todayWeekLabel = ''; // complex, skip highlight for weeks

    return apiChartData.data.map((point) => {
      let label = point.label || '';
      let isToday = false;
      if (label.includes('-W')) {
        label = label.split('-')[1];
      } else if (label.length === 7) {
        const parsed = monthNames[parseInt(label.split('-')[1]) - 1] || label;
        isToday = parsed === todayMonth;
        label = parsed;
      } else if (label.length === 10) {
        const dayStr = label.split('-')[2];
        isToday = dayStr === todayDay && label.startsWith(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`);
        label = dayStr;
      }
      return {
        value: point.value || 0,
        label,
        labelTextStyle: isToday ? { color: '#FF0029', fontFamily: 'Manrope-Bold', fontSize: moderateScale(12) } : undefined,
      };
    });
  })();

  const maxChartValue = Math.max(...giftedChartData.map(d => d.value));

  // Calculate initial scroll to center current date
  const currentDateIndex = (() => {
    if (!apiChartData?.data?.length) return 0;
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const idx = apiChartData.data.findIndex(p => p.label === todayStr);
    return idx >= 0 ? idx : apiChartData.data.length - 1;
  })();
  const chartVisibleWidth = screenWidth - moderateScale(72);
  const initialScrollOffset = Math.max(0, (currentDateIndex * chartSpacing) - (chartVisibleWidth / 2) + chartSpacing);

  // Handle chart tab selection with auto scroll
  const handleChartTabPress = (tab: ChartTabType, index: number) => {
    setSelectedChartTab(tab);
    setSelectedPointIndex(null);

    if (index >= 2 && chartTabScrollRef.current) {
      const scrollPosition = (index - 1) * (moderateScale(105) + moderateScale(10));
      chartTabScrollRef.current.scrollTo({ x: scrollPosition, animated: true });
    }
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
      <FitnessToolsHeader />
      <AppText style={[styles.title, { color: theme.text }]}>Inteli Jump Rope</AppText>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* New Jump Rope Workout Button */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setShowNewWorkoutModal(true)}
        >
          <GradientCard
            colors={['#B5621A', '#FF9D2C']}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.newWorkoutButton}
            contentStyle={styles.newWorkoutButtonContent}
          >
            <AppText style={styles.newWorkoutText}>New Jump Rope Workout</AppText>
          </GradientCard>
        </TouchableOpacity>

        {/* Weekly Goal & Streaks Cards */}
        <View style={styles.cardsRow}>
          <GradientCard
            colors={cardGradient}
            style={styles.goalCard}
            contentStyle={styles.goalCardContent}
          >
            <AppText style={[styles.cardTitle, { color: textColor }]}>Weekly Goal</AppText>
            <AppText style={[styles.cardValue, { color: textColor }]}>{dashboard ? `${dashboard.weekly_goal.completed}/${dashboard.weekly_goal.target}` : '0/7'}</AppText>
            <AppText style={[styles.cardSubtext, { color: subtextColor }]}>{dashboard ? `${Math.max(0, dashboard.weekly_goal.target - dashboard.weekly_goal.completed)} workouts left!` : 'Loading...'}</AppText>
          </GradientCard>

          <GradientCard
            colors={cardGradient}
            style={styles.goalCard}
            contentStyle={styles.goalCardContent}
          >
            <AppText style={[styles.cardTitle, { color: textColor }]}>Streaks</AppText>
            <View style={styles.streakValueRow}>
              <AppText style={[styles.cardValue, { color: textColor }]}>{dashboard?.streak?.current ?? 0}</AppText>
              <AppText style={[styles.streakDays, { color: textColor }]}>Days</AppText>
            </View>
            <AppText style={[styles.cardSubtext, { color: subtextColor }]}>{dashboard?.streak?.current ? `Best: ${dashboard.streak.longest} days` : 'Get Started'}</AppText>
          </GradientCard>
        </View>

        {/* Stats Tab Selector */}
        <GradientCard
          colors={cardGradient}
          style={styles.tabContainer}
          contentStyle={styles.tabContainerContent}
        >
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab}
              onPress={() => setSelectedTab(tab)}
              activeOpacity={0.7}
              style={[
                styles.tab,
                selectedTab === tab && styles.tabSelected,
              ]}
            >
              <AppText
                style={[
                  styles.tabText,
                  { color: selectedTab === tab ? activeTabTextColor : subtextColor },
                ]}
              >
                {tab}
              </AppText>
            </TouchableOpacity>
          ))}
        </GradientCard>

        {/* Stats Cards - show live data during workout, otherwise dashboard data by tab */}
        <View style={styles.statsRow}>
          {(() => {
            const stats = getStatsByTab();
            const displayJumps = showNewWorkoutModal ? totalJumps : (stats?.jumps ?? 0);
            const displayDuration = showNewWorkoutModal ? workoutTimer : (stats?.duration_seconds ?? 0);
            const displayCalories = showNewWorkoutModal ? caloriesBurned : (stats?.calories ?? 0);

            return (
              <>
                <GradientCard
                  colors={cardGradient}
                  style={styles.statCard}
                  contentStyle={styles.statCardContent}
                >
                  <AppText style={[styles.statLabel, { color: subtextColor }]}>Jumps</AppText>
                  <AppText style={[styles.statValue, { color: textColor }]}> {displayJumps}</AppText>
                </GradientCard>

                <GradientCard
                  colors={cardGradient}
                  style={styles.statCard}
                  contentStyle={styles.statCardContent}
                >
                  <AppText style={[styles.statLabel, { color: subtextColor }]}>Duration</AppText>
                  <View style={styles.durationRow}>
                    <AppText style={[styles.statValue, { color: textColor }]}> {Math.floor(displayDuration / 60)}</AppText>
                    <AppText style={[styles.durationUnit, { color: textColor }]}>m   </AppText>
                    <AppText style={[styles.statValue, { color: textColor }]}>{(displayDuration % 60).toString().padStart(1, '0')}</AppText>
                    <AppText style={[styles.durationUnit, { color: textColor }]}>s</AppText>
                  </View>
                </GradientCard>

                <GradientCard
                  colors={cardGradient}
                  style={styles.statCard}
                  contentStyle={styles.statCardContent}
                >
                  <AppText style={[styles.statLabel, { color: subtextColor }]}>Burned</AppText>
                  <View style={styles.burnedRow}>
                    <AppText style={[styles.statValue, { color: textColor }]}>{displayCalories}</AppText>
                    <AppText style={[styles.calUnit, { color: textColor }]}>Cal</AppText>
                  </View>
                </GradientCard>
              </>
            );
          })()}
        </View>
        <View  style={styles.buttonCenter}>
        <TouchableOpacity
          style={styles.ViewAllButton}
          onPress={() => setShowViewAllDataModal(true)}
          activeOpacity={0.8}
        >
          <AppText style={styles.endSessionButtonText}>View All Data</AppText>
        </TouchableOpacity>
        </View>
        {/* Badge Section */}
        <AppText style={[styles.BadgeText, { color: theme.text }]}>Badge</AppText>
        <View style={styles.FlexRowSpace}>
          {(dashboard?.badges ?? Array(5).fill({ earned: false })).map((badge: JumpRopeBadgeItem | { earned: boolean }, index: number) => (
            <View key={index} style={styles.Width20}>
              {badge.earned ? <Badge /> : <Badgempty />}
            </View>
          ))}
        </View>

        {/* Chart Tab Selector - Horizontal Scrollable */}
        <ScrollView
          ref={chartTabScrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chartTabScrollContent}
          style={styles.chartTabScrollContainer}
        >
          {chartTabs.map((tab, index) => (
            <TouchableOpacity
              key={tab}
              onPress={() => handleChartTabPress(tab, index)}
              activeOpacity={0.7}
              style={[
                styles.chartTabWrapper,
                selectedChartTab === tab && styles.chartTabWrapperSelected,
              ]}
            >
              <View style={styles.chartTab}>
                <LinearGradient
                  colors={cardGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={StyleSheet.absoluteFillObject}
                />
                <AppText
                  style={[
                    styles.chartTabText,
                    { color: selectedChartTab === tab ? activeTabTextColor : subtextColor },
                  ]}
                >
                  {tab}
                </AppText>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Chart Card */}
        <GradientCard
          colors={cardGradient}
          style={styles.chartCard}
          contentStyle={styles.chartCardContent}
        >
          {/* Day Selector - top right inside card */}
          <View style={styles.chartDaySelectorRow}>
            <View />
            <View>
              <TouchableOpacity
                style={styles.daySelector}
                onPress={() => setShowDropdown(!showDropdown)}
                activeOpacity={0.7}
              >
                <AppText style={[styles.dayText, { color: '#6C7278' }]}>{selectedPeriod}</AppText>
                <AppIcons type="Entypo" name="chevron-down" size={17} color="#6C7278" />
              </TouchableOpacity>
              {showDropdown && (
                <View style={[styles.inlineDropdown, { backgroundColor: mode === 'light' ? '#F8FAFC' : '#1F2937' }]}>
                  {periods.map((period) => (
                    <TouchableOpacity
                      key={period}
                      style={[styles.dropdownItem, selectedPeriod === period && styles.dropdownItemSelected]}
                      onPress={() => { setSelectedPeriod(period); setShowDropdown(false); }}
                    >
                      <AppText style={[styles.dropdownItemText, { color: selectedPeriod === period ? '#FF0029' : textColor }]}>
                        {period}
                      </AppText>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          </View>

          {/* Gifted LineChart - Figma style */}
          <View style={styles.giftedChartWrap}>
            <LineChart
              data={giftedChartData}
              height={moderateScale(95)}
              curved
              areaChart
              overflowTop={moderateScale(45)}
              hideDataPoints={false}
              dataPointsColor={Colors.white}
              dataPointsRadius={3}
              color="#FF0029"
              thickness={2}
              startFillColor={mode === 'light' ? 'rgba(255, 0, 41, 0.08)' : 'rgba(255, 0, 41, 0.15)'}
              endFillColor={mode === 'light' ? 'rgba(255, 0, 41, 0.01)' : 'rgba(255, 0, 41, 0.02)'}
              startOpacity={0.3}
              endOpacity={0.02}
              initialSpacing={moderateScale(12)}
              endSpacing={moderateScale(12)}
              spacing={chartSpacing}
              noOfSections={4}
              hideYAxisText
              hideRules
              yAxisColor="transparent"
              xAxisColor="transparent"
              xAxisLabelTextStyle={{ color: '#6C7278', fontSize: moderateScale(12), fontFamily: 'Manrope-Medium', letterSpacing: -0.24 }}
              showVerticalLines={false}
              scrollToIndex={currentDateIndex > 3 ? currentDateIndex - 2 : undefined}
              scrollAnimation
              focusedDataPointColor={Colors.white}
              focusedDataPointRadius={6}
              pointerConfig={{
                initialPointerIndex: currentDateIndex,
                persistPointer: true,
                pointerStripColor: mode === 'light' ? 'rgba(0,0,0,0.15)' : 'rgba(255,255,255,0.15)',
                pointerStripWidth: 1,
                strokeDashArray: [4, 4],
                pointerColor: Colors.white,
                radius: 6,
                pointerStripUptoDataPoint: true,
                pointerLabelWidth: moderateScale(80),
                pointerLabelHeight: moderateScale(40),
                activatePointersOnLongPress: false,
                autoAdjustPointerLabelPosition: true,
                pointerLabelComponent: (items: any) => (
                  <View style={styles.pointerLabelWrap}>
                    <View style={styles.pointerBubble}>
                      <GraphCountSvg width={moderateScale(70)} height={moderateScale(32)} />
                      <View style={styles.pointerBubbleContent}>
                        <View style={styles.pointerArrowCircle}>
                          <AppIcons type="AntDesign" name="arrowup" size={moderateScale(8)} color={Colors.white} />
                        </View>
                        <AppText style={styles.pointerLabelText}>{Math.round(items[0]?.value ?? 0)}</AppText>
                      </View>
                    </View>
                  </View>
                ),
              }}
            />
          </View>
        </GradientCard>


        {/* Workout Modal */}
        <Modal
          visible={showWorkoutModal}
          transparent
          animationType="slide"
          onRequestClose={() => setShowWorkoutModal(false)}
        >
          <View style={styles.workoutModalOverlay}>
            <GradientCard
              colors={workoutModalGradient}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.workoutModalContainer}
              contentStyle={styles.workoutModalContent}
            >
              {/* Close Button */}
              <TouchableOpacity
                style={[styles.workoutModalClose, { backgroundColor: closeButtonBg }]}
                onPress={() => setShowWorkoutModal(false)}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <AppIcons name="x" type="Feather" size={16} color={Colors.red1} />
              </TouchableOpacity>

              {/* Title */}
              <AppText style={[styles.workoutModalTitle, { color: modalTextColor }]}>{dashboard?.total?.sessions ?? 0} Workout{(dashboard?.total?.sessions ?? 0) !== 1 ? 's' : ''} - {Math.floor((dashboard?.recent?.duration_seconds ?? 0) / 60)}m {((dashboard?.recent?.duration_seconds ?? 0) % 60)}s</AppText>
              <AppText style={[styles.workoutModalDate, { color: modalTextColor }]}>{dashboard?.recent?.session_date ? new Date(dashboard.recent.session_date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : getCurrentDate()}</AppText>

              {/* Stats Cards */}
              <View style={styles.workoutModalStatsRow}>
                <View style={[styles.workoutModalStatCard, { backgroundColor: statCardBg, shadowColor: statCardShadow }]}>
                  <AppText style={[styles.workoutModalStatLabel, { color: modalSubtextColor }]}>Jumps</AppText>
                  <AppText style={[styles.workoutModalStatValue, { color: modalTextColor }]}>{dashboard?.recent?.jumps ?? 0}</AppText>
                </View>

                <View style={[styles.workoutModalStatCard, { backgroundColor: statCardBg, shadowColor: statCardShadow }]}>
                  <AppText style={[styles.workoutModalStatLabel, { color: modalSubtextColor }]}>Duration</AppText>
                  <View style={styles.workoutModalDurationRow}>
                    <AppText style={[styles.workoutModalStatValue, { color: modalTextColor }]}>{Math.floor((dashboard?.recent?.duration_seconds ?? 0) / 60)}</AppText>
                    <AppText style={[styles.workoutModalDurationUnit, { color: modalTextColor }]}>m </AppText>
                    <AppText style={[styles.workoutModalStatValue, { color: modalTextColor }]}>{((dashboard?.recent?.duration_seconds ?? 0) % 60)}</AppText>
                    <AppText style={[styles.workoutModalDurationUnit, { color: modalTextColor }]}>s</AppText>
                  </View>
                </View>
              </View>

              {/* View All Data Button */}
              <TouchableOpacity
                style={styles.viewAllDataButton}
                activeOpacity={0.8}
                onPress={() => {
                  setShowWorkoutModal(false);
                  setShowViewAllDataModal(true);
                }}
              >
                <AppText style={styles.viewAllDataText}>View All Data</AppText>
              </TouchableOpacity>
            </GradientCard>
          </View>
        </Modal>

        {/* View All Data Modal */}
        <Modal
          visible={showViewAllDataModal}
          transparent
          animationType="slide"
          onRequestClose={() => setShowViewAllDataModal(false)}
        >
          <View style={styles.viewAllDataModalOverlay}>
            <GradientCard
              colors={modalGradient}
              style={styles.viewAllDataModalContainer}
              contentStyle={styles.viewAllDataModalContent}
            >
              {/* Close Button */}
              <TouchableOpacity
                style={[styles.viewAllDataModalClose, { backgroundColor: closeButtonBg }]}
                onPress={() => setShowViewAllDataModal(false)}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <AppIcons name="x" type="Feather" size={16} color={Colors.red1} />
              </TouchableOpacity>

              {/* Header */}
              <AppText style={[styles.workoutModalStatValuebig, { color: modalTextColor }]}>{dashboard?.recent?.jumps ?? lastSessionJumps}</AppText>
              <AppText style={[styles.viewAllDataModalDate, { color: modalTextColor }]}>{dashboard?.recent?.session_date ? new Date(dashboard.recent.session_date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : getCurrentDate()}</AppText>

              {/* Stats List */}
              <View style={styles.viewAllDataStatsList}>
                {/* Burned */}
                <View style={[styles.viewAllDataStatRow, { backgroundColor: statRowBg, shadowColor: statCardShadow }]}>
                  <AppText style={[styles.viewAllDataStatLabel, { color: modalTextColor }]}>Burned</AppText>
                  <View style={styles.viewAllDataStatValueRow}>
                    <AppText style={[styles.viewAllDataStatValue, { color: modalTextColor }]}>{dashboard?.recent?.calories ?? lastSessionCalories}</AppText>
                    <AppText style={[styles.viewAllDataStatUnit, { color: modalTextColor }]}> Kcal</AppText>
                  </View>
                </View>

                {/* Duration */}
                <View style={[styles.viewAllDataStatRow, { backgroundColor: statRowBg, shadowColor: statCardShadow }]}>
                  <AppText style={[styles.viewAllDataStatLabel, { color: modalTextColor }]}>Duration</AppText>
                  <View style={styles.viewAllDataStatValueRow}>
                    <AppText style={[styles.viewAllDataStatValue, { color: modalTextColor }]}>{Math.floor((dashboard?.recent?.duration_seconds ?? lastSessionDuration) / 60)}</AppText>
                    <AppText style={[styles.viewAllDataStatUnit, { color: modalTextColor }]}>m </AppText>
                    <AppText style={[styles.viewAllDataStatValue, { color: modalTextColor }]}>{((dashboard?.recent?.duration_seconds ?? lastSessionDuration) % 60)}</AppText>
                    <AppText style={[styles.viewAllDataStatUnit, { color: modalTextColor }]}>s</AppText>
                  </View>
                </View>

                {/* Avg Frequency */}
                <View style={[styles.viewAllDataStatRow, { backgroundColor: statRowBg, shadowColor: statCardShadow }]}>
                  <AppText style={[styles.viewAllDataStatLabel, { color: modalTextColor }]}>Avg Frequency</AppText>
                  <View style={styles.viewAllDataStatValueRow}>
                    <AppText style={[styles.viewAllDataStatValue, { color: modalTextColor }]}>{dashboard?.recent?.duration_seconds ? Math.round((dashboard.recent.jumps / (dashboard.recent.duration_seconds / 60))) : 0}</AppText>
                    <AppText style={[styles.viewAllDataStatUnit, { color: modalTextColor }]}>  rpm</AppText>
                  </View>
                </View>

                {/* Fastest Frequency */}
                <View style={[styles.viewAllDataStatRow, { backgroundColor: statRowBg, shadowColor: statCardShadow }]}>
                  <AppText style={[styles.viewAllDataStatLabel, { color: modalTextColor }]}>Fastest Frequency</AppText>
                  <View style={styles.viewAllDataStatValueRow}>
                    <AppText style={[styles.viewAllDataStatValue, { color: modalTextColor }]}>{dashboard?.best?.jumps ? Math.round(dashboard.best.jumps / (dashboard.best.duration_seconds / 60)) : 0}</AppText>
                    <AppText style={[styles.viewAllDataStatUnit, { color: modalTextColor }]}>  rpm</AppText>
                  </View>
                </View>

                {/* Max Consecutive Jumps */}
                <View style={[styles.viewAllDataStatRow, { backgroundColor: statRowBg, shadowColor: statCardShadow }]}>
                  <AppText style={[styles.viewAllDataStatLabel, { color: modalTextColor }]}>Max Consecutive Jumps</AppText>
                  <AppText style={[styles.viewAllDataStatValue, { color: modalTextColor }]}>{dashboard?.best?.jumps ?? 0}</AppText>
                </View>

                {/* Trip Ups */}
                <View style={[styles.viewAllDataStatRow, { backgroundColor: statRowBg, shadowColor: statCardShadow }]}>
                  <AppText style={[styles.viewAllDataStatLabel, { color: modalTextColor }]}>Trip Ups</AppText>
                  <AppText style={[styles.viewAllDataStatValue, { color: modalTextColor }]}>0</AppText>
                </View>
              </View>
            </GradientCard>
          </View>
        </Modal>

        {/* New Workout Modal */}
        <Modal
          visible={showNewWorkoutModal}
          transparent
          animationType="slide"
          onRequestClose={() => {
            setIsWorkoutPlaying(false);
            setShowEndSession(false);
            setShowNewWorkoutModal(false);
            // Clean up sensors
            if (sensorUnsubscribeRef.current) {
              sensorUnsubscribeRef.current();
              sensorUnsubscribeRef.current = null;
            }
            if (NativeSensorService.isCurrentlyTracking()) {
              NativeSensorService.stopTracking();
            }
            // Clean up BLE jump subscription (keep connection alive)
            if (bleJumpUnsubscribeRef.current) {
              bleJumpUnsubscribeRef.current();
              bleJumpUnsubscribeRef.current = null;
            }
            setWorkoutTimer(0);
            setTotalJumps(0);
            setCaloriesBurned(0);
          }}
        >
          <View style={styles.newWorkoutModalOverlay}>
            <GradientCard
              colors={newWorkoutModalGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 0.4, y: 1 }}
              style={styles.newWorkoutModalContainer}
              contentStyle={styles.newWorkoutModalContent}
            >
              {/* Header */}
              <AppText style={[styles.newWorkoutModalTitle, { color: modalTextColor }]}>Jump Session #{(dashboard?.total?.sessions ?? 0) + 1}</AppText>
              <AppText style={[styles.newWorkoutModalDate, { color: modalSubtextColor }]}>{getCurrentDate()}</AppText>

              {showEndSession ? (
                /* End Session Summary */
                <View style={styles.endSessionSummaryContainer}>
                  <AppText style={[styles.endSessionSummaryTitle, { color: modalTextColor }]}>
                    Session Summary
                  </AppText>

                  <View style={styles.endSessionStatsRow}>
                    <View style={[styles.endSessionStatItem, { backgroundColor: statCardBg }]}>
                      <AppText style={[styles.endSessionStatValue, { color: modalTextColor }]}>
                        {totalJumps}
                      </AppText>
                      <AppText style={[styles.endSessionStatLabel, { color: modalSubtextColor }]}>
                        Jumps
                      </AppText>
                    </View>

                    <View style={[styles.endSessionStatItem, { backgroundColor: statCardBg }]}>
                      <AppText style={[styles.endSessionStatValue, { color: modalTextColor }]}>
                        {Math.floor(workoutTimer / 60)}m {(workoutTimer % 60).toString().padStart(2, '0')}s
                      </AppText>
                      <AppText style={[styles.endSessionStatLabel, { color: modalSubtextColor }]}>
                        Duration
                      </AppText>
                    </View>

                    <View style={[styles.endSessionStatItem, { backgroundColor: statCardBg }]}>
                      <AppText style={[styles.endSessionStatValue, { color: modalTextColor }]}>
                        {caloriesBurned}
                      </AppText>
                      <AppText style={[styles.endSessionStatLabel, { color: modalSubtextColor }]}>
                        Burned Cal
                      </AppText>
                    </View>
                  </View>

                  <TouchableOpacity
                    style={styles.endSessionConfirmButton}
                    onPress={handleEndSession}
                    activeOpacity={0.8}
                    disabled={savingSession}
                  >
                    {savingSession ? (
                      <ActivityIndicator size="small" color={Colors.white} />
                    ) : (
                      <AppText style={styles.endSessionButtonText}>End Session</AppText>
                    )}
                  </TouchableOpacity>
                </View>
              ) : (
                <>
                  {/* Jump Counter Display - Dynamic */}
                  <View style={styles.jumpCounterContainer}>
                    <View style={[styles.jumpCounterBox, { borderColor: counterBorderColor }]}>
                      {jumpDigits.map((digit, index) => (
                        <React.Fragment key={index}>
                          {index > 0 && (
                            <View style={[styles.jumpCounterDivider, { backgroundColor: counterBorderColor }]} />
                          )}
                          {index === jumpDigits.length - 1 ? (
                            <View style={styles.jumpCounterLastDigitContainer}>
                              <AppText style={[styles.jumpCounterDigit, { color: counterBorderColor }]}>{digit}</AppText>
                            </View>
                          ) : (
                            <AppText style={[styles.jumpCounterDigit, { color: counterBorderColor }]}>{digit}</AppText>
                          )}
                        </React.Fragment>
                      ))}
                    </View>
                  </View>

                  {/* Jump Rope Image */}
                  <View style={styles.jumpRopeImageContainer}>
                    <FemaleSvgtwo width={193} height={290} />
                  </View>

                  {/* Timer Display */}
                  <AppText style={[styles.workoutTimerText, { color: timerTextColor }]}>{formatTimer(workoutTimer)}</AppText>

                  {/* Action Buttons */}
                  <View style={styles.workoutActionButtons}>
                    {/* Pause/Play Button */}
                    <TouchableOpacity
                      style={styles.workoutActionButton}
                      onPress={handlePlayPause}
                      activeOpacity={0.7}
                    >
                      <View style={[styles.workoutActionIconContainer, { backgroundColor: statRowBg }]}>
                        <PlaypuseSVG color={modalTextColor} width={35} height={33} />
                        <AppText style={[styles.workoutActionLabel, { color: modalTextColor }]}>
                          Pause/Play
                        </AppText>
                      </View>
                    </TouchableOpacity>

                    {/* Invite Button */}
                    <TouchableOpacity
                      style={styles.workoutActionButton}
                      activeOpacity={0.7}
                    >
                      <View style={[styles.workoutActionIconContainer, { backgroundColor: statRowBg }]}>
                        <Invitesvg width={35} height={33} color={modalTextColor} />
                        <AppText style={[styles.workoutActionLabel, { color: modalTextColor }]}>Invite</AppText>
                      </View>
                    </TouchableOpacity>

                    {/* Save Button */}
                    <TouchableOpacity
                      style={styles.workoutActionButton}
                      onPress={handleSaveWorkout}
                      activeOpacity={0.7}
                    >
                      <View style={[styles.workoutActionIconContainer, { backgroundColor: statRowBg }]}>
                        <DownloadSvg width={32} height={28} color={modalTextColor} />
                        <AppText style={[styles.workoutActionLabel, { color: modalTextColor }]}>Save</AppText>
                      </View>
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </GradientCard>
          </View>
        </Modal>

        {/* BLE Rope Scanner Modal */}
        <Modal
          visible={showRopeScanner}
          transparent
          animationType="fade"
          onRequestClose={() => {
            BLEJumpRopeService.stopScan();
            setBleScanning(false);
            setShowRopeScanner(false);
          }}
        >
          <View style={styles.scannerModalOverlay}>
            <View style={[styles.scannerModalContainer, { backgroundColor: mode === 'light' ? '#FFFFFF' : '#1F2937' }]}>
              {/* Scanner Header */}
              <View style={styles.scannerHeader}>
                <AppText style={[styles.scannerTitle, { color: modalTextColor }]}>Smart Rope Scanner</AppText>
                <TouchableOpacity
                  onPress={() => {
                    BLEJumpRopeService.stopScan();
                    setBleScanning(false);
                    setShowRopeScanner(false);
                  }}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <AppIcons name="x" type="Feather" size={20} color={modalSubtextColor} />
                </TouchableOpacity>
              </View>

              {/* Scanning Indicator */}
              {bleScanning && (
                <View style={styles.scanningRow}>
                  <ActivityIndicator size="small" color="#3B82F6" />
                  <AppText style={[styles.scanningText, { color: modalSubtextColor }]}>Scanning for devices...</AppText>
                </View>
              )}

              {/* Connecting Overlay */}
              {bleConnecting && (
                <View style={styles.connectingOverlay}>
                  <ActivityIndicator size="large" color="#3B82F6" />
                  <AppText style={[styles.connectingText, { color: modalTextColor }]}>Connecting...</AppText>
                </View>
              )}

              {/* Device List */}
              <FlatList
                data={bleDevices}
                keyExtractor={(item) => item.id}
                style={styles.deviceList}
                ListEmptyComponent={
                  !bleScanning ? (
                    <View style={styles.emptyDeviceList}>
                      <AppIcons type="MaterialCommunityIcons" name="bluetooth" size={40} color={modalSubtextColor} />
                      <AppText style={[styles.emptyDeviceText, { color: modalSubtextColor }]}>
                        No devices found
                      </AppText>
                    </View>
                  ) : null
                }
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.deviceRow,
                      { backgroundColor: mode === 'light' ? '#F8FAFC' : 'rgba(255,255,255,0.06)' },
                      item.isLikelyRope && styles.deviceRowRope,
                    ]}
                    onPress={() => handleConnectRopeDevice(item.id)}
                    activeOpacity={0.7}
                    disabled={bleConnecting}
                  >
                    <View style={styles.deviceInfo}>
                      <AppIcons
                        type="MaterialCommunityIcons"
                        name={item.isLikelyRope ? 'jump-rope' : 'bluetooth'}
                        size={22}
                        color={item.isLikelyRope ? '#FF0029' : '#3B82F6'}
                      />
                      <View style={styles.deviceTextContainer}>
                        <AppText style={[styles.deviceName, { color: modalTextColor }]} numberOfLines={1}>
                          {item.name}
                        </AppText>
                        <AppText style={[styles.deviceRssi, { color: modalSubtextColor }]}>
                          Signal: {item.rssi ?? '--'} dBm
                        </AppText>
                      </View>
                    </View>
                    <View style={styles.deviceConnectBtn}>
                      <AppText style={styles.deviceConnectBtnText}>Connect</AppText>
                    </View>
                  </TouchableOpacity>
                )}
              />

              {/* Scan Again Button */}
              {!bleScanning && (
                <TouchableOpacity
                  style={styles.scanAgainButton}
                  onPress={handleRescan}
                  activeOpacity={0.7}
                >
                  <AppIcons type="MaterialCommunityIcons" name="bluetooth" size={18} color={Colors.white} />
                  <AppText style={styles.scanAgainText}>Scan Again</AppText>
                </TouchableOpacity>
              )}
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
  gradientCardWrapper: {
    overflow: 'hidden',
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
    paddingBottom: moderateScale(100),
  },
  newWorkoutButton: {
    borderRadius: moderateScale(14.5),
    shadowColor: '#FFA200',
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 7,
    elevation: 8,
    marginTop: 15,
  },
  newWorkoutButtonContent: {
    paddingVertical: moderateScale(16),
    paddingHorizontal: moderateScale(24),
    alignItems: 'center',
    justifyContent: 'center',
  },
  newWorkoutText: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitSemiBold,
    color: Colors.white,
  },
  cardsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: moderateScale(24),
    gap: moderateScale(12),
  },
  goalCard: {
    flex: 1,
    borderRadius: moderateScale(20),
    shadowColor: 'rgba(0, 0, 0, 0.15)',
    shadowOffset: { width: 0, height: 24 },
    shadowOpacity: 1,
    shadowRadius: 34,
    elevation: 10,
  },
  goalCardContent: {
    paddingVertical: moderateScale(20),
    paddingHorizontal: moderateScale(16),
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitSemiBold,
    marginBottom: moderateScale(8),
    fontWeight: '700',
  },
  cardValue: {
    fontSize: moderateScale(36),
    fontFamily: Fonts.SyneBold,
    fontWeight: '700',
  },
  streakValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  streakDays: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitRegular,
    marginLeft: moderateScale(4),
    fontWeight: '700',
  },
  cardSubtext: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitRegular,
    marginTop: moderateScale(8),
    fontWeight: '500',
  },
  tabContainer: {
    marginTop: moderateScale(24),
    borderRadius: moderateScale(12),
  },
  tabContainerContent: {
    flexDirection: 'row',
    padding: moderateScale(4),
  },
  tab: {
    flex: 1,
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(16),
    borderRadius: moderateScale(8),
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabSelected: {
    borderColor: '#FF0029',
  },
  tabText: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitSemiBold,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: moderateScale(16),
    gap: moderateScale(10),
  },
  statCard: {
    flex: 1,
    borderRadius: moderateScale(12),
    height: 110,
  },
  statCardContent: {
    paddingVertical: moderateScale(16),
    paddingHorizontal: moderateScale(12),
    alignItems: 'center',
  },
  statLabel: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitRegular,
    marginBottom: moderateScale(8),
    fontWeight: '700',
  },
  statValue: {
    fontSize: moderateScale(36),
    fontFamily: Fonts.OutfitBold,
  },
  durationRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  durationUnit: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitBold,
    fontWeight: '700',
  },
  burnedRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  calUnit: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
    marginLeft: moderateScale(4),
  },
  BadgeText: {
    fontFamily: Fonts.SyneBold,
    fontSize: 18,
    marginTop: 20,
    marginBottom: 10,
  },
  FlexRowSpace: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 20,
  },
  Width20: {
    width: '20%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chartTabScrollContainer: {
    flexGrow: 0,
  },
  chartTabScrollContent: {
    flexDirection: 'row',
    gap: moderateScale(10),
    paddingRight: moderateScale(10),
  },
  chartTabWrapper: {
    width: moderateScale(105),
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: 'transparent',
    overflow: 'hidden',
  },
  chartTabWrapperSelected: {
    borderColor: '#FF0029',
  },
  chartTab: {
    paddingVertical: moderateScale(14),
    paddingHorizontal: moderateScale(12),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: moderateScale(11),
    overflow: 'hidden',
  },
  chartTabText: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitSemiBold,
    fontWeight: '600',
  },
  chartCard: {
    marginTop: moderateScale(20),
    borderRadius: moderateScale(20),
  },
  chartCardContent: {
    paddingTop: moderateScale(8),
    paddingBottom: moderateScale(6),
  },
  chartDaySelectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: moderateScale(16),
    marginBottom: moderateScale(2),
    zIndex: 100,
  },
  daySelector: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  giftedChartWrap: {
    paddingHorizontal: moderateScale(4),
  },
  pointerLabelWrap: {
    alignItems: 'center',
    marginBottom: moderateScale(2),
  },
  pointerBubble: {
    position: 'relative',
    width: moderateScale(70),
    height: moderateScale(32),
  },
  pointerBubbleContent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: moderateScale(5),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pointerArrowCircle: {
    width: moderateScale(18),
    height: moderateScale(18),
    borderRadius: moderateScale(9),
    backgroundColor: '#FF0029',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: moderateScale(6),
  },
  pointerLabelText: {
    color: Colors.black,
    fontSize: moderateScale(12),
    letterSpacing: -0.24,
    fontWeight:'700'
  },
  dayText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
    marginRight: moderateScale(4),
  },
  dayArrow: {
    fontSize: moderateScale(14),
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  inlineDropdown: {
    position: 'absolute',
    bottom: moderateScale(30),
    right: 0,
    borderRadius: moderateScale(12),
    padding: moderateScale(6),
    minWidth: moderateScale(110),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 100,
  },
  dropdownItem: {
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(16),
    borderRadius: moderateScale(8),
  },
  dropdownItemSelected: {
    backgroundColor: 'rgba(255, 0, 41, 0.1)',
  },
  dropdownItemText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitSemiBold,
    textAlign: 'center',
  },
  workoutModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'flex-end',
  },
  workoutModalContainer: {
    borderTopLeftRadius: moderateScale(20),
    borderTopRightRadius: moderateScale(20),
  },
  workoutModalContent: {
    paddingHorizontal: moderateScale(24),
    paddingTop: moderateScale(24),
    paddingBottom: moderateScale(40),
  },
  workoutModalClose: {
    position: 'absolute',
    top: moderateScale(16),
    right: moderateScale(16),
    padding: moderateScale(10),
    borderRadius: moderateScale(10),
    // backgroundColor: 'rgba(255, 255, 255, 0.11)',
    // shadowColor: 'rgba(0, 0, 0, 0.15)',
    shadowOffset: { width: 0, height: 24 },
    shadowOpacity: 1,
    shadowRadius: 34,
    elevation: 10,
    zIndex: 100,
  },
  workoutModalTitle: {
    fontSize: moderateScale(24),
    fontFamily: Fonts.SyneBold,
    color: Colors.white,
    textAlign: 'center',
    marginBottom: moderateScale(4),
  },
  workoutModalDate: {
    fontSize: moderateScale(24),
    fontFamily: Fonts.SyneBold,
    color: Colors.white,
    textAlign: 'center',
    // fontWeight:'700',
    marginBottom: moderateScale(24),
  },
  workoutModalStatsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: moderateScale(16),
    marginBottom: moderateScale(15),
  },
  workoutModalStatCard: {
    borderRadius: moderateScale(20),
    paddingVertical: moderateScale(20),
    paddingHorizontal: moderateScale(32),
    alignItems: 'center',
    minWidth: moderateScale(130),
    backgroundColor: 'rgba(255, 255, 255, 0.11)',
    // shadowColor: 'rgba(0, 0, 0, 0.15)',
    // shadowOffset: { width: 0, height: 24 },
    shadowOpacity: 1,
    shadowRadius: 34,
    elevation: 10,
  },
  workoutModalStatLabel: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitSemiBold,
    marginBottom: moderateScale(8),
  },
  workoutModalStatValue: {
    fontSize: moderateScale(36),
    fontFamily: Fonts.SyneBold,
    color: Colors.white,
  },
  workoutModalStatValuebig: {
    fontSize: moderateScale(74),
    fontFamily: Fonts.SyneBold,
    color: Colors.white,
    textAlign: 'center',
  },
  workoutModalDurationRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  workoutModalDurationUnit: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitRegular,
    color: Colors.white,
  },
  viewAllDataButton: {
    backgroundColor: Colors.redbutton,
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(16),
    paddingHorizontal: moderateScale(40),
    alignSelf: 'center',
    width: '55%',
  },
  viewAllDataText: {
    fontSize: moderateScale(15),
    fontFamily: Fonts.OutfitSemiBold,
    color: Colors.white,
  },
  // View All Data Modal Styles
  viewAllDataModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'flex-end',
  },
  viewAllDataModalContainer: {
    borderTopLeftRadius: moderateScale(20),
    borderTopRightRadius: moderateScale(20),
  },
  viewAllDataModalContent: {
    paddingHorizontal: moderateScale(20),
    paddingTop: moderateScale(10),
    paddingBottom: moderateScale(40),
  },
  viewAllDataModalClose: {
    position: 'absolute',
    top: moderateScale(16),
    right: moderateScale(16),
    padding: moderateScale(10),
    borderRadius: moderateScale(10),
    backgroundColor: 'rgba(255, 255, 255, 0.11)',
    zIndex: 100,
  },
  viewAllDataModalTitle: {
    fontSize: moderateScale(72),
    fontFamily: Fonts.SyneBold,
    color: Colors.white,
    textAlign: 'center',
    marginTop: moderateScale(10),
  },
  viewAllDataModalDate: {
    fontSize: moderateScale(24),
    fontFamily: Fonts.SyneBold,
    color: Colors.white,
    textAlign: 'center',
    marginBottom: moderateScale(20),
    marginTop:-10
  },
  viewAllDataStatsList: {
    gap: moderateScale(10),
  },
  viewAllDataStatRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    alignSelf: 'stretch',
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(16),
    borderRadius: moderateScale(20),
    backgroundColor: 'rgba(255, 255, 255, 0.11)',
    shadowColor: 'rgba(0, 0, 0, 0.15)',
    shadowOffset: { width: 0, height: 24 },
    shadowOpacity: 1,
    shadowRadius: 34,
    elevation: 10,
    gap: moderateScale(8),
  },
  viewAllDataStatLabel: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitBold,
    color: Colors.white,
    flexShrink: 1,
    flexWrap: 'wrap',
  },
  viewAllDataStatValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexShrink: 0,
  },
  viewAllDataStatValue: {
    fontSize: moderateScale(28),
    fontFamily: Fonts.OutfitBold,
    color: Colors.white,
  },
  viewAllDataStatUnit: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitBold,
    color: Colors.white,
  },
  // New Workout Modal Styles
  newWorkoutModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'flex-end',

  },
  newWorkoutModalContainer: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  newWorkoutModalContent: {
    paddingHorizontal: moderateScale(20),
    paddingTop: moderateScale(20),
    paddingBottom: moderateScale(20),
    alignItems: 'center',
  },
  newWorkoutModalTitle: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.SyneBold,
    color: Colors.white,
    textAlign: 'center',
    marginTop: moderateScale(0),
  },
  newWorkoutModalDate: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.SyneBold,
    color: '#9CA3AF',
    textAlign: 'center',
    marginTop: moderateScale(10),
    marginBottom: moderateScale(20),
  },
  jumpCounterContainer: {
    alignItems: 'center',
    marginTop: moderateScale(40),
  },
  jumpCounterBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#C4BEBE',
    height: moderateScale(85),
    borderRadius: moderateScale(16),
    // paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(24),
  },
  jumpCounterDigit: {
    fontSize: moderateScale(55),
    fontFamily: Fonts.OutfitBold,
    // color: Colors.white,
    minWidth: moderateScale(40),
    textAlign: 'center',
    color: '#C4BEBE'
  },
  jumpCounterDivider: {
    width: 4,
    height: moderateScale(53),
    backgroundColor: '#C4BEBE',
    marginHorizontal: moderateScale(16),
  },
  jumpCounterLastDigitContainer: {
    position: 'relative',
  },
  jumpRopeImageContainer: {
    marginTop: 10,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  jumpRopeImage: {
    width: moderateScale(200),
    height: moderateScale(250),
  },
  endSessionButton: {
    position: 'absolute',
    backgroundColor: Colors.redbutton,
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(30),
    borderRadius: moderateScale(12),
    alignItems: 'center',
    justifyContent: 'center',
    width: 200
  },
  // End Session Summary Styles
  endSessionSummaryContainer: {
    alignItems: 'center',
    paddingVertical: moderateScale(40),
    paddingHorizontal: moderateScale(16),
  },
  endSessionSummaryTitle: {
    fontSize: moderateScale(22),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginBottom: moderateScale(30),
  },
  endSessionStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: moderateScale(10),
    marginBottom: moderateScale(30),
  },
  endSessionStatItem: {
    flex: 1,
    alignItems: 'center',
    borderRadius: moderateScale(16),
    paddingVertical: moderateScale(20),
    paddingHorizontal: moderateScale(8),
  },
  endSessionStatValue: {
    fontSize: moderateScale(24),
    fontFamily: Fonts.OutfitBold,
    textAlign: 'center',
  },
  endSessionStatLabel: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.OutfitRegular,
    marginTop: moderateScale(6),
  },
  endSessionConfirmButton: {
    backgroundColor: Colors.redbutton,
    paddingVertical: moderateScale(14),
    paddingHorizontal: moderateScale(40),
    borderRadius: moderateScale(12),
    alignItems: 'center',
    justifyContent: 'center',
    width: '60%',
  },
  ViewAllButton: {
    // position: 'absolute',
    backgroundColor: Colors.redbutton,
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(30),
    borderRadius: moderateScale(12),
    alignItems: 'center',
    justifyContent: 'center',
    width: 200
  },
  buttonCenter: {
    flexDirection:'row',
    alignItems:'center',
    justifyContent:'center',
    marginTop:10,
  },
  endSessionButtonText: {
    fontSize: moderateScale(15),
    fontFamily: Fonts.OutfitSemiBold,
    color: Colors.white,
  },
  workoutTimerText: {
    fontSize: moderateScale(55),
    fontFamily: Fonts.OutfitBold,
    color: '#C4BEBE',
    textAlign: 'center',
    marginBottom: moderateScale(10),
  },
  workoutActionButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: moderateScale(30),
    marginBottom: moderateScale(0),
  },
  workoutActionButton: {
    alignItems: 'center',
  },
  workoutActionIconContainer: {
    width: moderateScale(91),
    height: moderateScale(64),
    borderRadius: moderateScale(16),
    backgroundColor: 'rgba(255, 255, 255, 0.11)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: moderateScale(0),
  },
  workoutActionLabel: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.SyneBold,
    color: Colors.white,
    textAlign: 'center',
  },
  // BLE Connect Button styles
  bleConnectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(16),
    borderRadius: moderateScale(12),
    gap: moderateScale(8),
    marginBottom: moderateScale(8),
  },
  bleConnectButtonText: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.OutfitSemiBold,
  },
  bleConnectedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(34, 197, 94, 0.15)',
    paddingVertical: moderateScale(8),
    paddingHorizontal: moderateScale(14),
    borderRadius: moderateScale(20),
    gap: moderateScale(6),
    marginBottom: moderateScale(8),
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.3)',
  },
  bleConnectedText: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitSemiBold,
    color: '#22C55E',
    maxWidth: moderateScale(150),
  },
  // Scanner Modal styles
  scannerModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: moderateScale(24),
  },
  scannerModalContainer: {
    width: '100%',
    maxHeight: '70%',
    borderRadius: moderateScale(20),
    padding: moderateScale(20),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 10,
  },
  scannerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: moderateScale(16),
  },
  scannerTitle: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.SyneBold,
  },
  scanningRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(8),
    marginBottom: moderateScale(12),
  },
  scanningText: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.OutfitRegular,
  },
  connectingOverlay: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: moderateScale(20),
  },
  connectingText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitSemiBold,
    marginTop: moderateScale(10),
  },
  deviceList: {
    maxHeight: moderateScale(300),
  },
  emptyDeviceList: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: moderateScale(40),
    gap: moderateScale(10),
  },
  emptyDeviceText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
  },
  deviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(14),
    borderRadius: moderateScale(12),
    marginBottom: moderateScale(8),
  },
  deviceRowRope: {
    borderWidth: 1.5,
    borderColor: 'rgba(255, 0, 41, 0.4)',
  },
  deviceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: moderateScale(10),
  },
  deviceTextContainer: {
    flex: 1,
  },
  deviceName: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitSemiBold,
  },
  deviceRssi: {
    fontSize: moderateScale(11),
    fontFamily: Fonts.OutfitRegular,
    marginTop: moderateScale(2),
  },
  deviceConnectBtn: {
    backgroundColor: '#3B82F6',
    paddingVertical: moderateScale(6),
    paddingHorizontal: moderateScale(14),
    borderRadius: moderateScale(8),
  },
  deviceConnectBtnText: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitSemiBold,
    color: Colors.white,
  },
  scanAgainButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3B82F6',
    paddingVertical: moderateScale(12),
    borderRadius: moderateScale(12),
    gap: moderateScale(8),
    marginTop: moderateScale(12),
  },
  scanAgainText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitSemiBold,
    color: Colors.white,
  },
});
