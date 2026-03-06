import React, { useState } from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  View,
  ScrollView,
  TextInput,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { AppText, AppView } from '@components/shared';
import { Colors, Fonts } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import MentalHealthHeaderBar from '@components/custom/MentalHealthHeaderBar';
import LinearGradient from 'react-native-linear-gradient';
import CustomToggle from './CustomToggle';
import {
  StressSvg,
  AnxietySvg,
  DepressionSvg,
  IrritabilitySvg,
  Bedtime,
  Bed,
  Waketime,
  Clock,
  MoodWaveBlue,
  SleepOne,
  HeartOne,
  Sleepbadblack,
} from "@svgs/index";
import Svg, { Path, Circle, Line } from 'react-native-svg';

// iOS-compatible GradientSection component
interface GradientSectionProps {
  children: React.ReactNode;
  style?: any;
  backgroundColor?: string;
  isLightMode?: boolean;
}
interface GradientSectionPropstwo {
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
      colors={isLightMode
        ? ['rgba(245, 240, 255, 0.95)', 'rgba(230, 220, 245, 0.95)']
        : ['rgba(36, 36, 36, 0.75)', 'rgba(95, 83, 104, 0.75)']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={StyleSheet.absoluteFillObject}
    />
    <View style={styles.sectionContent}>{children}</View>
  </View>
);
const GradientSectiontwo: React.FC<GradientSectionPropstwo> = ({
  children,
  style,
  backgroundColor,
  isLightMode = false,
}) => (
  <View style={[styles.section, { backgroundColor }, style]}>
    <LinearGradient
      colors={isLightMode
        ? ['rgba(245, 240, 255, 0.95)', 'rgba(230, 220, 245, 0.95)']
        : ['rgba(36, 36, 36, 0.75)', 'rgba(95, 83, 104, 0.75)']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={StyleSheet.absoluteFillObject}
    />
    <View style={[styles.sectionContent,{paddingHorizontal:13,}]}>{children}</View>
  </View>
);

export default function MentalHealthDashboard() {
  const { theme, mode } = useTheme();
  const isLightMode = mode === 'light';

  // Theme-aware colors for Sleep & HRV sections (light theme only changes)
  const chartColors = {
    sectionBg: isLightMode ? '#F5F0FF' : '#181f3093',
    barFill: isLightMode ? '#7C3AED' : Colors.purpleA855F7,
    lineStroke: isLightMode ? '#7C3AED' : Colors.purpleA855F7,
    dotFill: isLightMode ? '#7C3AED' : Colors.purpleA855F7,
    valueText: isLightMode ? '#7C3AED' : Colors.purpleA855F7,
    labelText: isLightMode ? '#6B7280' : Colors.gray7,
    gridLine: isLightMode ? 'rgba(124, 58, 237, 0.15)' : 'rgba(168, 85, 247, 0.3)',
    iconBg: isLightMode ? '#EDE9FE' : Colors.purpleA855F7,
    subtitleText: isLightMode ? '#6B7280' : Colors.gray7,
    // Additional light mode colors
    moodTime: isLightMode ? '#4B5563' : Colors.white,
    moodDescription: isLightMode ? '#374151' : Colors.white,
    sleepLabel: isLightMode ? '#6B7280' : Colors.gray7,
    dayText: isLightMode ? '#374151' : Colors.white,
    dayTextActive: isLightMode ? '#303030' : '#303030',
    dayCircleInnerBg: isLightMode ? '#F3F4F6' : Colors.darkBg3,
    inputBg: isLightMode ? '#E5E7EB' : theme.homeSubBg,
    placeholderText: isLightMode ? '#9CA3AF' : Colors.gray,
    levelRowBg: isLightMode ? '#F9FAFB' : theme.appBackground,
    levelLabel: isLightMode ? '#374151' : Colors.gray8,
    resilienceSubtitle: isLightMode ? '#374151' : Colors.white,
    resilienceTitle: isLightMode ? '#1F2937' : Colors.white,
    resilienceDescription: isLightMode ? '#4B5563' : Colors.white,
    dateBadgeDot: isLightMode ? '#14B8A6' : Colors.borderTeal,
    dateBadgeText: isLightMode ? '#1F2937' : Colors.white,
  };
  const insets = useSafeAreaInsets();
  const [typedMood, setTypedMood] = useState('');
  const [spokenMood, setSpokenMood] = useState('');
  const [activeDays, setActiveDays] = useState<boolean[]>([false, true, true, true, true, true, false]);
  const [stressOn, setStressOn] = useState(false);
  const [anxietyOn, setAnxietyOn] = useState(false);
  const [depressionOn, setDepressionOn] = useState(false);
  const [irritabilityOn, setIrritabilityOn] = useState(false);

  const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  return (
    <AppView
      style={[
        styles.container,
        { backgroundColor: theme.homeBg, paddingTop: insets.top },
      ]}
    >
      <MentalHealthHeaderBar  />

      <AppText style={[styles.title, { color: theme.text }]}>
        Mental Health Dashboard
      </AppText>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <AppText style={[styles.sectionTitle, { color: theme.text }]}>
          Sleep Schedule
        </AppText>
        <GradientSection backgroundColor={theme.homeSubBg} isLightMode={isLightMode}>
          <View style={styles.daysRow}>
            {days.map((day, index) => {
              const isActive = activeDays[index];
              return (
                <TouchableOpacity
                  key={index}
                  style={styles.dayCircleWrapper}
                  activeOpacity={0.7}
                  onPress={() => {
                    setActiveDays(prev => {
                      const updated = [...prev];
                      updated[index] = !updated[index];
                      return updated;
                    });
                  }}>
                  {isActive ? (
                    <LinearGradient
                      colors={[Colors.gradientPurple, Colors.gradientOrange]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.dayCircleActive}>
                      <AppText style={[styles.dayTextActive, { color: chartColors.dayTextActive }]}>{day}</AppText>
                    </LinearGradient>
                  ) : (
                    <View style={styles.dayCircleBorder}>
                      <LinearGradient
                        colors={[Colors.blue5916F1, Colors.orangeFEB013]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={StyleSheet.absoluteFillObject}
                      />
                      <View style={[styles.dayCircleInner, { backgroundColor: chartColors.dayCircleInnerBg }]}>
                        <AppText style={[styles.dayText, { color: chartColors.dayText }]}>{day}</AppText>
                      </View>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.sleepTimesRow}>
            <View style={styles.sleepTimeItem}>
              <View style={styles.sleepIconRow}>
                <Bedtime />
                <AppText style={[styles.sleepLabel, { color: chartColors.sleepLabel }]}> Bedtime</AppText>
              </View>
              <AppText style={[styles.sleepTime, { color: theme.text }]}>
                8:50 PM
              </AppText>
            </View>

            <View style={styles.sleepTimeItem}>
              <View style={styles.sleepIconRow}>
                <Waketime />
                <AppText style={[styles.sleepLabel, { color: chartColors.sleepLabel }]}> Wake Up</AppText>
              </View>
              <AppText style={[styles.sleepTimetwo, { color: theme.text }]}>
                5:15 AM
              </AppText>
            </View>
          </View>

          <View style={styles.sleepBar}>
            <LinearGradient
              colors={[Colors.gradientPurple, Colors.gradientOrange]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.sleepBarGradient}>
                <View style={{width:'100%',flexDirection:'row',justifyContent:'space-around',paddingHorizontal:30,}}>
              {[...Array(7)].map((_, i) => (
                <View key={i} style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',}}>
                <View
                  style={[styles.sleepBarLine, {
                    left: `${(i + 1) * 5}%`,
                    backgroundColor: i >= 4 ? 'rgba(255, 255, 255, 0.20)' : 'rgba(0, 0, 0, 0.20)'
                  }]}
                />
                </View>
              ))}
              </View>
              <View
                style={[
                  styles.sleepBarIconContainer,
                  { left: moderateScale(8) }]}>
                <Sleepbadblack />
              </View>

              <View
                style={[
                  styles.sleepBarIconContainer,
                  { right: moderateScale(11) },
                ]}>
                <Clock />
              </View>
            </LinearGradient>
          </View>

          <AppText style={[styles.sleepDuration, { color: theme.text }]}>
            9 hr 25 min
          </AppText>
        </GradientSection>

        <AppText style={[styles.sectionTitle, { color: theme.text }]}>
          Recent Mood
        </AppText>
        <GradientSection backgroundColor={theme.homeSubBg} isLightMode={isLightMode}>
          <View style={styles.moodHeaderRow}>
            <View style={styles.moodHeaderLeft}>
              <AppText style={[styles.moodDate, { color: theme.text }]} numberOfLines={1}>
                Friday, April 11 2025
              </AppText>

              <View
                style={[
                  styles.moodRow,
                  {
                    marginTop: moderateScale(4),
                    marginLeft: moderateScale(10),
                    gap: moderateScale(8),
                  },
                ]}>
                <AppText style={[styles.moodTime, { color: chartColors.moodTime }]} numberOfLines={1}>7:50 pm</AppText>
                <AppText style={[styles.moodDescription, { color: chartColors.moodDescription }]} numberOfLines={1}>
                  Tired/Exhausted
                </AppText>
              </View>
            </View>
            <TouchableOpacity style={styles.logMoodButton}>
              <AppText style={styles.logMoodButtonText} numberOfLines={1}>Log Mood</AppText>
            </TouchableOpacity>
          </View>
          <View style={{marginTop:30,}}>
          <AppText
            style={[
              styles.sectionTitle,
              { color: theme.text, marginTop: moderateScale(16),paddingLeft:0, },
            ]}>
            Log Your Mood
          </AppText>
          <View style={[styles.inputRowGray, { backgroundColor: chartColors.inputBg }]}>
            <TextInput
              style={[styles.textInput, { color: isLightMode ? '#374151' : '#898383' }]}
              placeholder="Type here..."
              placeholderTextColor={chartColors.placeholderText}
              value={typedMood}
              onChangeText={setTypedMood}
            />
            <TouchableOpacity style={styles.logButton}>
              {/* <AppText style={styles.logButtonText}>Log</AppText> */}
              <MoodWaveBlue />
            </TouchableOpacity>
          </View>
          </View>
          {/* <View style={styles.speakMoodContainer}>
            <View style={styles.inputRowGrayNarrow}>
              <TextInput
                style={[styles.textInput]}
                placeholder="speak your mood..."
                placeholderTextColor={Colors.white}
                value={spokenMood}
                onChangeText={setSpokenMood}
              />
              <TouchableOpacity style={styles.logButton}>
                <AppText style={styles.logButtonText}>Log</AppText>
              </TouchableOpacity>
            </View>
            <MoodWave />
          </View> */}
        </GradientSection>

        <AppText style={[styles.sectionTitle, { color: theme.text }]}>
          Current Mental Levels
        </AppText>
        <GradientSectiontwo backgroundColor={theme.homeSubBg} isLightMode={isLightMode}>
          <View style={[styles.levelRow, { backgroundColor: chartColors.levelRowBg }]}>
            <View style={styles.leftBox}>
              <CustomToggle
                isOn={stressOn}
                onToggle={setStressOn}
                ThumbSvg={StressSvg}
              />
            </View>

            <View style={styles.centerBox}>
              <AppText style={[styles.levelLabel, { color: chartColors.levelLabel }]}>
                Stress
              </AppText>
            </View>

            <View style={styles.rightBox} />
          </View>

          <View style={[styles.levelRow, { backgroundColor: chartColors.levelRowBg }]}>
            <View style={styles.leftBox}>
              <CustomToggle
                isOn={anxietyOn}
                onToggle={setAnxietyOn}
                ThumbSvg={AnxietySvg}
              />
            </View>

            <View style={styles.centerBox}>
              <AppText style={[styles.levelLabel, { color: chartColors.levelLabel }]}>
                Anxiety
              </AppText>
            </View>

            <View style={styles.rightBox} />
          </View>

          <View style={[styles.levelRow, { backgroundColor: chartColors.levelRowBg }]}>
            <View style={styles.leftBox}>
              <CustomToggle
                isOn={depressionOn}
                onToggle={setDepressionOn}
                ThumbSvg={DepressionSvg}
              />
            </View>

            <View style={styles.centerBox}>
              <AppText style={[styles.levelLabel, { color: chartColors.levelLabel }]}>
                Depression
              </AppText>
            </View>

            <View style={styles.rightBox} />
          </View>

          <View style={[styles.levelRow, { backgroundColor: chartColors.levelRowBg }]}>
            <View style={styles.leftBox}>
              <CustomToggle
                isOn={irritabilityOn}
                onToggle={setIrritabilityOn}
                ThumbSvg={IrritabilitySvg}
              />
            </View>

            <View style={styles.centerBox}>
              <AppText style={[styles.levelLabel, { color: chartColors.levelLabel }]}>
                Irritability
              </AppText>
            </View>

            <View style={styles.rightBox} />
          </View>
        </GradientSectiontwo>

        <AppText style={[styles.sectionTitle, { color: theme.text }]}>
          Building Resilience
        </AppText>
        <GradientSection backgroundColor={theme.homeSubBg} isLightMode={isLightMode}>
          <View style={styles.resilienceDateRow}>
            <AppText
              style={[
                styles.resilienceDate,
                { color: theme.text,marginTop:5 },
              ]}>
              Friday, April 11 2025
            </AppText>
            <View style={styles.dateBadgeContainer}>
              {[...Array(12)].map((_, i) => {
                const angle = (i * 30 - 90) * (Math.PI / 180);
                const radius = moderateScale(20);
                const dotX = Math.cos(angle) * radius;
                const dotY = Math.sin(angle) * radius;
                return (
                  <View
                    key={i}
                    style={[
                      styles.dateBadgeDot,
                      {
                        backgroundColor: chartColors.dateBadgeDot,
                        transform: [
                          { translateX: dotX },
                          { translateY: dotY },
                        ],
                      },
                    ]}
                  />
                );
              })}
              <AppText style={[styles.dateBadgeText, { color: chartColors.dateBadgeText }]}>11</AppText>
            </View>
          </View>
          <View style={styles.resilienceCard}>
            <View style={styles.resilienceHeader}>
              <AppText style={[styles.resilienceSubtitle, { color: chartColors.resilienceSubtitle }]}>
                Daily Mental Flex
              </AppText>
            </View>
            <View style={[styles.flexContentBox,{paddingBottom:0,}]}>
              <AppText style={[styles.resilienceTitle, { color: chartColors.resilienceTitle }]}>
                Gratitude Flex
              </AppText>

              <AppText style={[styles.resilienceDescription, { color: chartColors.resilienceDescription }]}>
                List 3 things you're grateful for today.
              </AppText>
            </View>
          </View>
        </GradientSection>

        {/* Sleep Section */}
        {/* <GradientSection backgroundColor={chartColors.sectionBg}>
          <View style={styles.sleepCardHeader}>
            <View style={styles.sleepCardTitleRow}>
              <View style={[styles.sleepMoonIcon, { backgroundColor: chartColors.iconBg }]}>
                <SleepOne width={20} height={20} />
              </View>
              <View>
                <AppText style={[styles.sleepCardTitle, { color: theme.text }]}>Sleep</AppText>
                <AppText style={[styles.sleepCardSubtitle, { color: chartColors.subtitleText }]}>Total Duration</AppText>
              </View>
            </View>
            <View style={styles.sleepCardValueRow}>
              <AppText style={[styles.sleepCardValue, { color: chartColors.valueText }]}>7h 32m</AppText>
              <AppText style={styles.sleepCardChangeGreen}>↑ +5%</AppText>
            </View>
          </View>
          <View style={styles.sleepChartContainer}>
            <View style={styles.sleepYAxisNew}>
              <AppText style={[styles.sleepYAxisLabel, { color: chartColors.labelText }]}>8</AppText>
              <AppText style={[styles.sleepYAxisLabel, { color: chartColors.labelText }]}>6</AppText>
              <AppText style={[styles.sleepYAxisLabel, { color: chartColors.labelText }]}>4</AppText>
              <AppText style={[styles.sleepYAxisLabel, { color: chartColors.labelText }]}>2</AppText>
              <AppText style={[styles.sleepYAxisLabel, { color: chartColors.labelText }]}>0</AppText>
            </View>
            <View style={styles.sleepBarChartNew}>
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => {
                const heights = [75, 87, 68, 82, 90, 95, 78];
                return (
                  <View key={day} style={styles.sleepBarColumn}>
                    <View style={[styles.sleepBarFill, { height: `${heights[index]}%`, backgroundColor: chartColors.barFill }]} />
                    <AppText style={[styles.sleepBarLabel, { color: chartColors.labelText }]}>{day}</AppText>
                  </View>
                );
              })}
            </View>
          </View>
        </GradientSection> */}

        {/* Heart Rate Variability Section */}
        {/* <GradientSection backgroundColor={chartColors.sectionBg}>
          <View style={styles.sleepCardHeader}>
            <View style={styles.sleepCardTitleRow}>
              <View style={[styles.hrvIcon, { backgroundColor: chartColors.iconBg }]}>
                <HeartOne width={20} height={20} />
              </View>
              <View>
                <AppText style={[styles.sleepCardTitle, { color: theme.text }]}>Heart Rate Variability</AppText>
                <AppText style={[styles.sleepCardSubtitle, { color: chartColors.subtitleText }]}>HRV</AppText>
              </View>
            </View>
            <View style={styles.sleepCardValueRow}>
              <AppText style={[styles.sleepCardValue, { color: chartColors.valueText }]}>58ms</AppText>
              <AppText style={styles.sleepCardChangeGreen}>↑ +4ms</AppText>
            </View>
          </View>
          <View style={styles.hrvChartContainer}>
            <View style={styles.hrvYAxisNew}>
              <AppText style={[styles.hrvYAxisLabel, { color: chartColors.labelText }]}>60</AppText>
              <AppText style={[styles.hrvYAxisLabel, { color: chartColors.labelText }]}>40</AppText>
              <AppText style={[styles.hrvYAxisLabel, { color: chartColors.labelText }]}>20</AppText>
              <AppText style={[styles.hrvYAxisLabel, { color: chartColors.labelText }]}>0</AppText>
            </View>
            <View style={styles.hrvGraphContainerNew}>
            
              <View style={[styles.hrvGridLine, { bottom: '100%', backgroundColor: chartColors.gridLine }]} />
              <View style={[styles.hrvGridLine, { bottom: '66.6%', backgroundColor: chartColors.gridLine }]} />
              <View style={[styles.hrvGridLine, { bottom: '33.3%', backgroundColor: chartColors.gridLine }]} />
              <View style={[styles.hrvGridLine, { bottom: '0%', backgroundColor: chartColors.gridLine }]} />

             
              <Svg height="100%" width="100%" style={styles.hrvSvg}>
                <Path
                  d="M 15 15 L 55 20 L 95 12 L 135 18 L 175 10 L 215 15 L 255 18"
                  stroke={chartColors.lineStroke}
                  strokeWidth="2"
                  fill="none"
                />
                <Circle cx="15" cy="15" r="4" fill={chartColors.dotFill} />
                <Circle cx="55" cy="20" r="4" fill={chartColors.dotFill} />
                <Circle cx="95" cy="12" r="4" fill={chartColors.dotFill} />
                <Circle cx="135" cy="18" r="4" fill={chartColors.dotFill} />
                <Circle cx="175" cy="10" r="4" fill={chartColors.dotFill} />
                <Circle cx="215" cy="15" r="4" fill={chartColors.dotFill} />
                <Circle cx="255" cy="18" r="4" fill={chartColors.dotFill} />
              </Svg>

              <View style={styles.hrvXAxisLabels}>
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                  <AppText key={day} style={[styles.hrvXLabel, { color: chartColors.labelText }]}>{day}</AppText>
                ))}
              </View>
            </View>
          </View>
        </GradientSection> */}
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
    marginTop: Platform.OS === 'ios' ? moderateScale(10) : moderateScale(5),
    marginBottom: moderateScale(20),
  },
  section: {
    marginBottom: moderateScale(13),
    borderRadius: moderateScale(10),
    overflow: 'hidden',
  },
  sectionContent: {
    padding: moderateScale(16),
    paddingBottom:moderateScale(5),
    paddingTop:moderateScale(13),
  },
  sectionTitle: {
    fontSize: moderateScale(15),
    fontFamily: Fonts.OutfitSemiBold,
    marginBottom: moderateScale(2),
    paddingLeft:moderateScale(13),
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: moderateScale(16),
  },
  dayCircleWrapper: {
    width: moderateScale(40),
    height: moderateScale(40),
  },
  dayCircleBorder: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    padding: moderateScale(1),
    overflow: 'hidden',
  },
  dayCircleInner: {
    flex: 1,
    borderRadius: moderateScale(20),
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircleActive: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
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
    marginBottom: moderateScale(6),
    alignItems: 'center',
    // backgroundColor: 'red'
  },
  sleepTimeItem: {
    flex: 1,
    alignItems: 'center',
  },
  sleepIcon: {
    fontSize: moderateScale(24),
  },
  sleepLabel: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.SyneMedium,
  },
  sleepTime: {
    fontSize: moderateScale(20),
    fontFamily: Fonts.SyneBold,
    marginTop:-3,
    textAlign: 'center',
  },
   sleepTimetwo: {
    fontSize: moderateScale(20),
    fontFamily: Fonts.SyneBold,
    marginTop:-3,
    textAlign: 'center',
  },
  sleepBar: {
    height: moderateScale(30),
    borderRadius: moderateScale(20),
    overflow: 'hidden',
    marginBottom: moderateScale(6),
    position: 'relative',
    paddingHorizontal:moderateScale(20),
  },
  sleepBarGradient: {
    flex: 1,
    borderRadius: moderateScale(20),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'relative',
  },
  sleepBarLine: {
    width: moderateScale(3),
    borderRadius: moderateScale(4),
    height:moderateScale(17),
  },
  sleepBarIconContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
   
  },
  sleepDuration: {
    fontSize: moderateScale(20),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
  },
  moodDate: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.OutfitSemiBold,
  },
  moodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  moodTime: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.SyneSemiBold,
  },
  moodDescription: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.SyneSemiBold,
  },
  logMoodButton: {
    backgroundColor: Colors.yellowF6D42E,
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(10),
    borderRadius: moderateScale(20),
    flexShrink: 0,
  },
  logMoodButtonText: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.SyneSemiBold,
    color: Colors.textDark,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: moderateScale(20),
  },
  input: {
    flex: 1,
    borderRadius: moderateScale(20),
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(12),
  },
  inputPlaceholder: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
    color: Colors.gray7,
  },
  logButton: {
    paddingHorizontal: moderateScale(12),
    borderRadius: moderateScale(20),
  },
  logButtonText: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.SyneSemiBold,
    color: Colors.black,
  },
  waveformBar: {
    width: moderateScale(3),
    backgroundColor: Colors.yellowF6D42E,
    borderRadius: moderateScale(2),
  },
  levelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(16),
    borderRadius: moderateScale(16),
    padding: moderateScale(4),
  },
  levelToggle: {
    marginRight: moderateScale(16),
  },
  toggleTrack: {
    width: moderateScale(40),
    height: moderateScale(24),
    borderRadius: moderateScale(12),
    justifyContent: 'center',
    paddingHorizontal: moderateScale(2),
  },
  toggleThumb: {
    width: moderateScale(20),
    height: moderateScale(20),
    borderRadius: moderateScale(10),
    backgroundColor: Colors.blue4F46E5,
  },
  levelLabel: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.SyneMedium,
    textAlign: 'center',
  },
  resilienceDate: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.OutfitBold,
    marginBottom: moderateScale(16),
    textAlign: 'center',
  },
  resilienceCard: {
    // backgroundColor: Colors.darkBg2,
    borderRadius: moderateScale(16),
    padding: moderateScale(16),
  },
  resilienceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: moderateScale(0),
  },
  resilienceSubtitle: {
    fontSize: moderateScale(15),
    fontFamily: Fonts.OutfitSemiBold,
  },
  resilienceIcon: {
    fontSize: moderateScale(24),
  },
  resilienceTitle: {
    fontSize: moderateScale(20),
    fontFamily: Fonts.SyneSemiBold,
    marginBottom: moderateScale(8),
    textAlign: 'center',
  },
  resilienceDescription: {
    fontSize: moderateScale(15),
    fontFamily: Fonts.SyneMedium,
    textAlign: 'center',
  },
  textInput: {
    flex: 1,
    borderRadius: moderateScale(0),
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(10),
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitRegular,
  },
  leftBox: {
    width: moderateScale(44),
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rightBox: {
    width: moderateScale(44),
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  sleepIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodHeaderRow: {
    justifyContent: 'space-between',
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    gap: moderateScale(8),
  },
  moodHeaderLeft: {
    flex: 1,
    minWidth: 0,
  },
  inputRowGray: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: moderateScale(14),
    backgroundColor: Colors.gray,
    marginTop:moderateScale(8),
    marginBottom:moderateScale(13),
  },
  speakMoodContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  inputRowGrayNarrow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: moderateScale(20),
    backgroundColor: Colors.inputBgTransparent,
    width: '80%',
  },
  resilienceDateRow: {
    flexDirection: 'row',
    justifyContent:'center',
  },
  dateBadgeContainer: {
    position: 'absolute',
    right: 0,
    width: moderateScale(50),
    height: moderateScale(50),
    alignItems: 'center',
    justifyContent: 'center',
    top:moderateScale(-5),
  },
  dateBadgeDot: {
    position: 'absolute',
    width: moderateScale(3),
    height: moderateScale(3),
    borderRadius: moderateScale(4),
  },
  dateBadgeText: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.SyneBold,
  },
  flexContentBox: {
    // backgroundColor: Colors.gray18,
    borderRadius: moderateScale(10),
    padding: moderateScale(10),
  },
  sleepCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: moderateScale(16),
  },
  sleepCardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sleepMoonIcon: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(12),
    backgroundColor: '#a955f73f',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: moderateScale(10),
  },
  moonEmoji: {
    fontSize: moderateScale(16),
  },
  sleepCardTitle: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitSemiBold,
  },
  sleepCardSubtitle: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitRegular,
    color: Colors.gray7,
  },
  sleepCardValueRow: {
    alignItems: 'flex-end',
  },
  sleepCardValue: {
    fontSize: moderateScale(22),
    fontFamily: Fonts.SyneBold,
    color: Colors.purpleA855F7,
  },
  sleepCardChange: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitRegular,
    color: Colors.purpleA855F7,
  },
  sleepCardChangeGreen: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitRegular,
    color: Colors.intakeGreen,
  },
  sleepChartContainer: {
    flexDirection: 'row',
  },
  sleepYAxisNew: {
    width: moderateScale(20),
    height: moderateScale(100),
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingRight: moderateScale(4),
  },
  sleepBarChartNew: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: moderateScale(100),
  },
  sleepBarChart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: moderateScale(100),
    paddingLeft: moderateScale(24),
  },
  sleepBarColumn: {
    alignItems: 'center',
    flex: 1,
    height: '100%',
    justifyContent: 'flex-end',
  },
  sleepBarFill: {
    width: moderateScale(20),
    borderRadius: moderateScale(4),
    marginBottom: moderateScale(4),
  },
  sleepBarLabel: {
    fontSize: moderateScale(10),
    fontFamily: Fonts.OutfitRegular,
    color: Colors.gray7,
  },
  sleepYAxis: {
    position: 'absolute',
    left: moderateScale(16),
    top: moderateScale(60),
    height: moderateScale(100),
    justifyContent: 'space-between',
  },
  sleepYAxisLabel: {
    fontSize: moderateScale(10),
    fontFamily: Fonts.OutfitRegular,
    color: Colors.gray7,
  },
  hrvIcon: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(12),
    backgroundColor: '#a955f73f',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: moderateScale(10),
  },
  hrvEmoji: {
    fontSize: moderateScale(16),
  },
  hrvChart: {
    flexDirection: 'row',
    height: moderateScale(100),
  },
  hrvYAxis: {
    width: moderateScale(30),
    justifyContent: 'space-between',
    paddingVertical: moderateScale(10),
  },
  hrvYAxisLabel: {
    fontSize: moderateScale(10),
    fontFamily: Fonts.OutfitRegular,
    color: Colors.gray7,
  },
  hrvGraphContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    position: 'relative',
  },
  hrvLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '45%',
    height: moderateScale(2),
    backgroundColor: Colors.purpleA855F7,
  },
  hrvPointColumn: {
    alignItems: 'center',
    flex: 1,
    height: '100%',
    justifyContent: 'flex-end',
  },
  hrvPoint: {
    position: 'absolute',
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: moderateScale(4),
    backgroundColor: Colors.purpleA855F7,
  },
  hrvXLabel: {
    fontSize: moderateScale(10),
    fontFamily: Fonts.OutfitRegular,
    color: Colors.gray7,
  },
  hrvChartContainer: {
    flexDirection: 'row',
  },
  hrvYAxisNew: {
    width: moderateScale(24),
    height: moderateScale(100),
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingRight: moderateScale(4),
  },
  hrvGraphContainerNew: {
    flex: 1,
    height: moderateScale(100),
    position: 'relative',
  },
  hrvGridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
  },
  hrvSvg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: moderateScale(20),
  },
  hrvXAxisLabels: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(4),
  },
});
