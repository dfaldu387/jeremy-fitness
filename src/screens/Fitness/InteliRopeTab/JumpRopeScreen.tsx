import React, { useState } from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  View,
  ScrollView,
  Modal,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { AppText, AppView } from '@components/shared';
import { Colors, Fonts, screenWidth } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import { useNavigation } from '@react-navigation/native';
import { LineChart } from 'react-native-chart-kit';
import { BlurView } from '@react-native-community/blur';
import images from '@images/index';
import { Image } from 'react-native';
import { ArrowUpSmall } from '@svgs/index';

type TabType = 'Recent' | 'Best' | 'Total';
type StatType = 'Jumps' | 'Duration' | 'Burned' | 'Workout';


export default function JumpRopeScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const [selectedTab, setSelectedTab] = useState<TabType>('Recent');
  const [selectedStat, setSelectedStat] = useState<StatType>('Jumps');
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showWorkoutModal, setShowWorkoutModal] = useState(false);
  const [jumpCount, setJumpCount] = useState(0);
  const [timer, setTimer] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  const handleNewWorkout = () => {
    setShowWorkoutModal(true);
    setJumpCount(0);
    setTimer(0);
    setIsTimerRunning(false);
  };

  const handleViewAllData = () => {
    setShowSummaryModal(true);
  };

  const handleViewAllDataFromSummary = () => {
    setShowSummaryModal(false);
    setShowDetailsModal(true);
  };

  const closeSummaryModal = () => {
    setShowSummaryModal(false);
  };

  const closeDetailsModal = () => {
    setShowDetailsModal(false);
  };

  const closeWorkoutModal = () => {
    setShowWorkoutModal(false);
    setIsTimerRunning(false);
  };

  const handleStartStop = () => {
    setIsTimerRunning(!isTimerRunning);
  };

  const handleJumpIncrement = () => {
    setJumpCount(prev => prev + 1);
    if (!isTimerRunning) {
      setIsTimerRunning(true);
    }
  };

  React.useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning]);

  const formatTimer = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const formatJumpCount = (count: number) => {
    return String(count).padStart(3, '0').split('');
  };

  const getStatValues = () => {
    const statData = {
      Recent: {
        Jumps: '214',
        Duration: { minutes: '1', seconds: '2' },
        Burned: '17',
      },
      Best: {
        Jumps: '297',
        Duration: { minutes: '2', seconds: '15' },
        Burned: '25',
      },
      Total: {
        Jumps: '2548',
        Duration: { minutes: '18', seconds: '45' },
        Burned: '178',
      },
    };

    return statData[selectedTab];
  };

  const getChartData = () => {
    const baseData = {
      Jumps: [150, 180, 200, 297, 250, 180, 200, 220, 190, 210, 240, 214],
      Duration: [15, 18, 20, 22, 19, 16, 18, 19, 17, 18, 20, 21],
      Burned: [80, 90, 95, 101, 88, 75, 85, 90, 82, 87, 95, 92],
      Workout: [180, 190, 200, 214.8, 205, 185, 195, 205, 192, 198, 210, 208],
    };

    return {
      labels: [
        '16',
        '17',
        '18',
        '19',
        '20',
        '21',
        '22',
        '23',
        '24',
        '25',
        '26',
        '27',
      ],
      datasets: [
        {
          data: baseData[selectedStat],
          color: (opacity = 1) => Colors.red1,
          strokeWidth: 2,
        },
      ],
    };
  };

  const getMaxValue = () => {
    const data = getChartData().datasets[0].data;
    return Math.max(...data);
  };

  return (
    <AppView style={[styles.container, { backgroundColor: theme.homeBg, paddingTop: insets.top }]}>
      <CommonHeaderNewsContents
        menuIconPressScreen="NutritionDashboard"
        type={'news'} />

      <AppText style={[styles.title, { color: theme.text }]}>
        S11 Jump Rope
      </AppText>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <TouchableOpacity
          style={[styles.newWorkoutButton, { backgroundColor: theme.homeSubBg }]}
          onPress={handleNewWorkout}
          activeOpacity={0.7}>
          <AppText style={[styles.newWorkoutButtonText, { color: theme.text }]}>
            New Jump Rope Workout
          </AppText>
        </TouchableOpacity>

        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: theme.homeSubBg }]}>
            <AppText style={styles.statCardLabel}>Weekly Goal</AppText>
            <AppText style={styles.statCardValue}>1/7</AppText>
            <AppText style={styles.statCardSubtext}>6 workouts left!</AppText>
          </View>

          <View style={[styles.statCard, { backgroundColor: theme.homeSubBg }]}>
            <AppText style={styles.statCardLabel}>Streaks</AppText>
            <AppText style={styles.statCardValue}>
              1 <AppText style={styles.statCardUnit}>Days</AppText>
            </AppText>
            <AppText style={styles.statCardSubtext}>Get Started</AppText>
          </View>
        </View>

        <View style={[styles.tabsContainer, { backgroundColor: theme.homeSubBg }]}>
          {(['Recent', 'Best', 'Total'] as TabType[]).map(tab => (
            <TouchableOpacity
              key={tab}
              style={[
                styles.tab,
                selectedTab === tab && styles.tabSelected,
              ]}
              onPress={() => setSelectedTab(tab)}
              activeOpacity={0.7}>
              <AppText
                style={[
                  styles.tabText,
                  selectedTab === tab && styles.tabTextSelected,
                ]}>
                {tab}
              </AppText>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.statTypesRow}>
          {(['Jumps', 'Duration', 'Burned'] as StatType[]).map(
            stat => {
              const statValues = getStatValues();
              return (
                <View
                  key={stat}
                  style={[
                    styles.statTypeCard,
                    { backgroundColor: theme.homeSubBg },
                  ]}>
                  <AppText style={styles.statTypeLabel}>{stat}</AppText>
                  <AppText style={styles.statTypeValue}>
                    {stat === 'Jumps' && statValues.Jumps}
                    {stat === 'Duration' && (
                      <>
                        {statValues.Duration.minutes}
                        <AppText style={styles.statTypeUnit}>m</AppText>{' '}
                        {statValues.Duration.seconds}
                        <AppText style={styles.statTypeUnit}>s</AppText>
                      </>
                    )}
                    {stat === 'Burned' && (
                      <>
                        {statValues.Burned}{' '}
                        <AppText style={styles.statTypeUnit}>Cal</AppText>
                      </>
                    )}
                  </AppText>
                </View>
              );
            },
          )}
        </View>

        <TouchableOpacity
          style={styles.viewAllDataButton}
          onPress={handleViewAllData}
          activeOpacity={0.7}>
          <AppText style={styles.viewAllDataButtonText}>View All Data</AppText>
        </TouchableOpacity>

        <View style={styles.graphSection}>
          <View style={styles.graphHeader}>
            <AppText style={[styles.badgeTitle, { color: theme.text }]}>
              Badge
            </AppText>
          </View>

          <View style={styles.badgesRowSmall}>
            {[1, 2, 3, 4, 5].map((badge, index) => (
              <View
                key={badge}
                style={[
                  styles.badgeCircleSmall,
                  { backgroundColor: theme.homeSubBg },

                  index === 0 && styles.badgeCircleEarned,
                ]}>
                {index === 0 && (
                  <AppText style={styles.badgeTextSmall}>🏅</AppText>
                )}
              </View>
            ))}
          </View>

          <View style={styles.statTabsRow}>
            {(['Jumps', 'Duration', 'Burned', 'Workout'] as StatType[]).map(stat => (
              <TouchableOpacity
                key={stat}
                style={[
                  styles.statTab,
                  { backgroundColor: theme.homeSubBg },
                  selectedStat === stat && styles.statTabSelected,
                ]}
                onPress={() => setSelectedStat(stat)}
                activeOpacity={0.7}>
                <AppText
                  style={[
                    styles.statTabText,
                    selectedStat === stat && styles.statTabTextSelected,
                  ]}>
                  {stat}
                </AppText>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.daySelector}>
            <AppText style={styles.daySelectorText}>Day</AppText>
            <AppText style={styles.daySelectorArrow}>▼</AppText>
          </View>

          <View style={[styles.chartContainer, { backgroundColor: theme.homeSubBg }]}>
            <View style={styles.chartWrapper}>
              <LineChart
                data={getChartData()}
                width={screenWidth - moderateScale(80)}
                height={200}
                chartConfig={{
                  backgroundColor: Colors.black15,
                  backgroundGradientFrom: Colors.black15,
                  backgroundGradientTo: Colors.black15,
                  decimalPlaces: 0,
                  color: (opacity = 1) => Colors.black14,
                  labelColor: (opacity = 1) => Colors.gray7,
                  style: {
                    borderRadius: 16,
                  },
                  propsForDots: {
                    r: '0',
                    strokeWidth: '0',
                  },
                  propsForBackgroundLines: {
                    strokeDasharray: '',
                    stroke: 'transparent',
                    strokeWidth: 1,
                  },
                  fillShadowGradient: Colors.black14,
                  fillShadowGradientOpacity: 0.3,
                }}
                bezier
                style={styles.chart}
                withVerticalLines={false}
                withHorizontalLines={false}
                withDots={false}
                withShadow={true}
                withInnerLines={false}
                withOuterLines={false}
                segments={0}
              />
              <View style={styles.peakIndicator}>
                <View style={styles.peakIconContainer}>
                  <ArrowUpSmall width={6} height={11} fill={Colors.white} />
                </View>
                <AppText style={styles.peakValue}>{getMaxValue()}</AppText>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={showSummaryModal}
        transparent={true}
        animationType="slide"
        onRequestClose={closeSummaryModal}>
        <BlurView
          style={styles.modalOverlay}
          blurType="dark"
          blurAmount={10}
          reducedTransparencyFallbackColor="black"
        >
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={closeSummaryModal}
          >
            <TouchableOpacity
              activeOpacity={1}
              onPress={(e) => e.stopPropagation()}
              style={styles.modalContainer}>
              <View style={[styles.modalContent, { backgroundColor: theme.homeSubBg }]}>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={closeSummaryModal}
                  activeOpacity={0.7}>
                  <AppText style={styles.closeButtonText}>✕</AppText>
                </TouchableOpacity>

                <AppText style={styles.modalTitle}>1 Workout - 1m 2s</AppText>
                <AppText style={styles.modalDate}>July 23, 2024</AppText>

                <View style={styles.modalStatsRow}>
                  <View style={[styles.modalStatCard, { backgroundColor: theme.homeSubBg }]}>
                    <AppText style={styles.modalStatLabel}>Jumps</AppText>
                    <AppText style={styles.modalStatValue}>214</AppText>
                  </View>

                  <View style={[styles.modalStatCard, { backgroundColor: theme.homeSubBg }]}>
                    <AppText style={styles.modalStatLabel}>Duration</AppText>
                    <AppText style={styles.modalStatValue}>
                      1<AppText style={styles.modalStatUnit}>m</AppText> 2
                      <AppText style={styles.modalStatUnit}>s</AppText>
                    </AppText>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.modalButton}
                  onPress={handleViewAllDataFromSummary}
                  activeOpacity={0.7}>
                  <AppText style={styles.modalButtonText}>View All Data</AppText>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          </TouchableOpacity>
        </BlurView>
      </Modal>

      <Modal
        visible={showDetailsModal}
        transparent={true}
        animationType="slide"
        onRequestClose={closeDetailsModal}>
        <BlurView
          style={styles.modalOverlay}
          blurType="dark"
          blurAmount={10}
          reducedTransparencyFallbackColor="black">
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={closeDetailsModal}>
            <TouchableOpacity
              activeOpacity={1}
              onPress={(e) => e.stopPropagation()}
              style={styles.modalContainer}>
              <View style={[styles.detailsModalContent, { backgroundColor: theme.homeSubBg }]}>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={closeDetailsModal}
                  activeOpacity={0.7}>
                  <AppText style={styles.closeButtonText}>✕</AppText>
                </TouchableOpacity>

                <AppText style={styles.detailsModalTitle}>214</AppText>
                <AppText style={styles.modalDate}>July 23, 2024</AppText>

                <View style={styles.detailsStatsContainer}>
                  <View style={[styles.detailsStatRow, { backgroundColor: theme.homeSubBg }]}>
                    <AppText style={styles.detailsStatLabel}>Burned</AppText>
                    <AppText style={styles.detailsStatValue}>
                      17.0 <AppText style={styles.detailsStatUnit}>Kcal</AppText>
                    </AppText>
                  </View>

                  <View style={[styles.detailsStatRow, { backgroundColor: theme.homeSubBg }]}>
                    <AppText style={styles.detailsStatLabel}>Duration</AppText>
                    <AppText style={styles.detailsStatValue}>
                      1<AppText style={styles.detailsStatUnit}>m</AppText> 2
                      <AppText style={styles.detailsStatUnit}>s</AppText>
                    </AppText>
                  </View>

                  <View style={[styles.detailsStatRow, { backgroundColor: theme.homeSubBg }]}>
                    <AppText style={styles.detailsStatLabel}>Avg Frequency</AppText>
                    <AppText style={styles.detailsStatValue}>
                      211 <AppText style={styles.detailsStatUnit}>rpm</AppText>
                    </AppText>
                  </View>

                  <View style={[styles.detailsStatRow, { backgroundColor: theme.homeSubBg }]}>
                    <AppText style={styles.detailsStatLabel}>Fastest Frequency</AppText>
                    <AppText style={styles.detailsStatValue}>
                      211 <AppText style={styles.detailsStatUnit}>rpm</AppText>
                    </AppText>
                  </View>

                  <View style={[styles.detailsStatRow, { backgroundColor: theme.homeSubBg }]}>
                    <AppText style={styles.detailsStatLabel}>Max Consecutive Jumps</AppText>
                    <AppText style={styles.detailsStatValue}>214</AppText>
                  </View>

                  <View style={[styles.detailsStatRow, { backgroundColor: theme.homeSubBg }]}>
                    <AppText style={styles.detailsStatLabel}>Trip Ups</AppText>
                    <AppText style={styles.detailsStatValue}>0</AppText>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          </TouchableOpacity>
        </BlurView>
      </Modal>

      <Modal
        visible={showWorkoutModal}
        transparent={false}
        animationType="slide"
        onRequestClose={closeWorkoutModal}>
        <AppView
          style={[
            styles.workoutModalContainer,
            { backgroundColor: theme.homeBg, paddingTop: insets.top },
          ]}>
          <View style={styles.workoutModalHeader}>
            <AppText style={[styles.workoutModalTitle, { color: theme.text }]}>
              S11 Jump Rope
            </AppText>
          </View>

          <ScrollView
            contentContainerStyle={[styles.workoutModalContent, { backgroundColor: theme.homeSubBg }]}
            showsVerticalScrollIndicator={false}>
            <AppText style={[styles.sessionTitle, { color: theme.text }]}>
              {/* Jump Session #24 */}
            </AppText>
            <AppText style={styles.sessionDate}>Sept. 28, 2025</AppText>

            <View style={[styles.counterContainer, { backgroundColor: theme.homeSubBg }]}>
              {formatJumpCount(jumpCount).map((digit, index) => (
                <View key={index} style={styles.counterBox}>
                  <AppText style={styles.counterDigit}>{digit}</AppText>
                </View>
              ))}
            </View>

            <TouchableOpacity
              onPress={handleJumpIncrement}
              activeOpacity={0.8}
              style={styles.imageContainer}>
              <View style={styles.imageWrapper}>
                <Image
                  source={images.RopeMan}
                  style={styles.ropeManImage}
                  resizeMode="contain"
                />
                <AppText style={styles.jumpCountLabel}>
                  {jumpCount} / {jumpCount + 10}
                </AppText>
              </View>
            </TouchableOpacity>

            <AppText style={[styles.timerText, { color: Colors.white8 }]}>
              {formatTimer(timer)}
            </AppText>

            <TouchableOpacity
              style={[
                styles.workoutButton,
                isTimerRunning && styles.workoutButtonStop,
              ]}
              onPress={handleStartStop}
              activeOpacity={0.7}>
              <AppText style={styles.workoutButtonText}>
                {isTimerRunning ? 'Stop' : 'Start'}
              </AppText>
            </TouchableOpacity>
          </ScrollView>
        </AppView>
      </Modal>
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
    fontSize: moderateScale(16),
    fontFamily: Fonts.DrukWideBold,
    textAlign: 'center',
    marginTop: moderateScale(20),
  },
  newWorkoutButton: {
    borderWidth: 2,
    borderColor: Colors.red1,
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(16),
    marginBottom: moderateScale(20),
    marginTop: moderateScale(60),
  },
  newWorkoutButtonText: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(16),
    color: Colors.white,
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: moderateScale(16),
    marginBottom: moderateScale(20),
  },
  statCard: {
    flex: 1,
    borderRadius: moderateScale(16),
    paddingVertical: moderateScale(20),
    paddingHorizontal: moderateScale(16),
    alignItems: 'center',
  },
  statCardLabel: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitBold,
    color: Colors.white,
    marginBottom: moderateScale(8),
  },
  statCardValue: {
    fontSize: moderateScale(36),
    fontFamily: Fonts.OutfitBold,
    color: Colors.white,
    marginBottom: moderateScale(4),
  },
  statCardUnit: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitBold,
    color: Colors.white,
  },
  statCardSubtext: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitRegular,
    color: Colors.gray7,
  },
  tabsContainer: {
    flexDirection: 'row',
    gap: moderateScale(12),
    marginBottom: moderateScale(20),
    borderRadius: moderateScale(12),
    padding: moderateScale(4),
  },
  tab: {
    flex: 1,
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(12),
    alignItems: 'center',
  },
  tabSelected: {
    backgroundColor: Colors.red1,
  },
  tabText: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitSemiBold,
    color: Colors.white,
  },
  tabTextSelected: {
    color: Colors.white,
  },
  statTypesRow: {
    flexDirection: 'row',
    gap: moderateScale(12),
    marginBottom: moderateScale(20),
    flexWrap: 'wrap',
  },
  statTypeCard: {
    flex: 1,
    minWidth: '30%',
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(16),
    paddingHorizontal: moderateScale(12),
    alignItems: 'center',
  },
  statTypeLabel: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitBold,
    color: Colors.white,
    marginBottom: moderateScale(8),
  },
  statTypeValue: {
    fontSize: moderateScale(36),
    fontFamily: Fonts.OutfitBold,
    color: Colors.white,
  },
  statTypeUnit: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitBold,
    color: Colors.white,
  },
  viewAllDataButton: {
    backgroundColor: Colors.red1,
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(16),
    marginBottom: moderateScale(20),
  },
  viewAllDataButtonText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(16),
    color: Colors.white,
    textAlign: 'center',
  },
  badgeSection: {
    marginBottom: moderateScale(30),
  },
  badgeTitle: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.SyneBold,
    color: Colors.white,
    marginBottom: moderateScale(12),
  },
  badgesRow: {
    flexDirection: 'row',
    gap: moderateScale(12),
  },
  badgeCircleEarned: {
    backgroundColor: Colors.red8B7355,
  },
  badgeText: {
    fontSize: moderateScale(24),
  },
  badgesRowSmall: {
    flexDirection: 'row',
    gap: moderateScale(12),
    marginBottom: moderateScale(16),
  },
  badgeCircleSmall: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeTextSmall: {
    fontSize: moderateScale(20),
  },
  graphSection: {
    marginTop: moderateScale(20),
  },
  graphHeader: {
    marginBottom: moderateScale(12),
  },
  statTabsRow: {
    flexDirection: 'row',
    gap: moderateScale(12),
    marginBottom: moderateScale(16),
  },
  statTab: {
    flex: 1,
    borderRadius: moderateScale(8),
    paddingVertical: moderateScale(10),
    alignItems: 'center',
  },
  statTabSelected: {
    backgroundColor: Colors.red1,
  },
  statTabText: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitSemiBold,
    color: Colors.white,
  },
  statTabTextSelected: {
    color: Colors.white,
  },
  daySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: moderateScale(8),
    marginBottom: moderateScale(16),
  },
  daySelectorText: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitRegular,
    color: Colors.gray8,
  },
  daySelectorArrow: {
    fontSize: moderateScale(10),
    color: Colors.gray8,
  },
  chartContainer: {
    marginBottom: moderateScale(20),
    borderRadius: moderateScale(16),
    padding: moderateScale(16),
  },
  chartWrapper: {
    position: 'relative',
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  peakIndicator: {
    position: 'absolute',
    top: moderateScale(30),
    left: '50%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    paddingHorizontal: moderateScale(10),
    paddingVertical: moderateScale(6),
    borderRadius: moderateScale(12),
    transform: [{ translateX: -moderateScale(30) }],
    shadowColor: Colors.black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  peakIconContainer: {
    width: moderateScale(16),
    height: moderateScale(16),
    borderRadius: moderateScale(8),
    backgroundColor: Colors.red1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: moderateScale(6),
  },
  peakValue: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitBold,
    color: Colors.black,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: Colors.black18,
  },
  modalContainer: {
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: moderateScale(24),
    borderTopRightRadius: moderateScale(24),
    paddingHorizontal: moderateScale(20),
    paddingTop: moderateScale(30),
    paddingBottom: moderateScale(40),
    minHeight: moderateScale(300),
  },
  closeButton: {
    position: 'absolute',
    top: moderateScale(16),
    right: moderateScale(16),
    width: moderateScale(34),
    height: moderateScale(34),
    borderRadius: moderateScale(10),
    backgroundColor: Colors.black13,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  closeButtonText: {
    fontSize: moderateScale(18),
    color: Colors.red1,
    fontFamily: Fonts.OutfitSemiBold,
  },
  modalTitle: {
    fontSize: moderateScale(24),
    fontFamily: Fonts.SyneBold,
    color: Colors.white,
    textAlign: 'center',
    marginBottom: moderateScale(8),
  },
  modalDate: {
    fontSize: moderateScale(24),
    fontFamily: Fonts.SyneBold,
    color: Colors.white,
    textAlign: 'center',
    marginBottom: moderateScale(30),
  },
  modalStatsRow: {
    flexDirection: 'row',
    gap: moderateScale(16),
    marginBottom: moderateScale(24),
  },
  modalStatCard: {
    flex: 1,
    borderRadius: moderateScale(16),
    paddingVertical: moderateScale(24),
    paddingHorizontal: moderateScale(16),
    alignItems: 'center',
  },
  modalStatLabel: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitBold,
    color: Colors.white,
    marginBottom: moderateScale(12),
  },
  modalStatValue: {
    fontSize: moderateScale(36),
    fontFamily: Fonts.OutfitBold,
    color: Colors.white,
  },
  modalStatUnit: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitBold,
    color: Colors.white,
  },
  modalButton: {
    backgroundColor: Colors.red1,
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(16),
  },
  modalButtonText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(16),
    color: Colors.white,
    textAlign: 'center',
  },
  detailsModalContent: {
    borderTopLeftRadius: moderateScale(24),
    borderTopRightRadius: moderateScale(24),
    paddingHorizontal: moderateScale(20),
    paddingTop: moderateScale(30),
    paddingBottom: moderateScale(40),
    minHeight: moderateScale(500),
  },
  detailsModalTitle: {
    fontSize: moderateScale(74),
    fontFamily: Fonts.SyneBold,
    color: Colors.white,
    textAlign: 'center',
    marginBottom: moderateScale(8),
  },
  detailsStatsContainer: {
    gap: moderateScale(12),
  },
  detailsStatRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(8),
    paddingHorizontal: moderateScale(20),
  },
  detailsStatLabel: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitBold,
    color: Colors.white,
  },
  detailsStatValue: {
    fontSize: moderateScale(36),
    fontFamily: Fonts.OutfitBold,
    color: Colors.white,
  },
  detailsStatUnit: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitBold,
    color: Colors.white,
  },
  workoutModalContainer: {
    flex: 1,
  },
  workoutModalHeader: {
    paddingVertical: moderateScale(20),
    alignItems: 'center',
  },
  workoutModalTitle: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.DrukWideBold,
    textAlign: 'center',
  },
  workoutModalContent: {
    paddingHorizontal: moderateScale(20),
    alignItems: 'center',
    paddingBottom: moderateScale(100),
    borderTopRightRadius: moderateScale(20),
    borderTopLeftRadius: moderateScale(20),
  },
  sessionTitle: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginBottom: moderateScale(4),
    marginTop: moderateScale(20),
  },
  sessionDate: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.SyneBold,
    color: Colors.gray7,
    textAlign: 'center',
    marginBottom: moderateScale(40),
  },
  counterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: moderateScale(8),
    paddingHorizontal: moderateScale(20),
    paddingVertical: moderateScale(12),
    borderRadius: moderateScale(16),
    marginBottom: moderateScale(40),
  },
  counterBox: {
    borderWidth: 2,
    borderColor: Colors.gray7,
    borderRadius: moderateScale(8),
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(8),
    minWidth: moderateScale(60),
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterDigit: {
    fontSize: moderateScale(55),
    fontFamily: Fonts.OutfitBold,
    color: Colors.white,
  },
  imageContainer: {
    marginBottom: moderateScale(40),
  },
  imageWrapper: {
    borderWidth: 3,
    borderColor: Colors.blue4A90E2,
    borderRadius: moderateScale(16),
    padding: moderateScale(20),
    alignItems: 'center',
    position: 'relative',
  },
  ropeManImage: {
    width: moderateScale(200),
    height: moderateScale(250),
  },
  jumpCountLabel: {
    position: 'absolute',
    bottom: moderateScale(10),
    backgroundColor: Colors.blue4A90E2,
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(4),
    borderRadius: moderateScale(8),
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitBold,
    color: Colors.white,
  },
  timerText: {
    fontSize: moderateScale(55),
    fontFamily: Fonts.OutfitBold,
    textAlign: 'center',
  },
  workoutButton: {
    backgroundColor: Colors.red1,
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(16),
    paddingHorizontal: moderateScale(60),
    minWidth: moderateScale(200),
  },
  workoutButtonStop: {
    backgroundColor: Colors.orangeFF6B6B,
  },
  workoutButtonText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(18),
    color: Colors.white,
    textAlign: 'center',
  },
});
