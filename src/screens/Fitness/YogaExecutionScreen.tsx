import React, { JSX, useState } from 'react';
import {
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
  Image,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { AppText, AppView, AppIcons } from '@components/shared';
import { Colors, Fonts, Sizes } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import { useNavigation, useRoute } from '@react-navigation/native';
import Svg, { Rect } from 'react-native-svg';
import images from '@images/index';
import { Logo, Bell, MenuNews, MenuCoachingPortal, PlaypuseSVG, DownloadSvg, Beginnersvg, Invitesvg } from '@svgs/index';
import LinearGradient from 'react-native-linear-gradient';

export default function YogaExecutionScreen() {
  const { theme, mode } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const [isPlaying, setIsPlaying] = useState(false);
  const [timer, setTimer] = useState(10);

  const isDarkMode = mode === 'dark';

  // Theme-aware colors
  const controlTextColor = isDarkMode ? Colors.white : '#1F2937';
  const iconColor = isDarkMode ? Colors.white : '#374151';
  const exerciseContainerBg = isDarkMode ? Colors.black10 : '#E5E5E5';

  // Theme-aware gradient colors for control boxes
  const controlGradient: [string, string] = isDarkMode
    ? ['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)']
    : ['#F8FAFC', '#EEF2F7'];

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleEnd = () => {
    navigation.goBack();
  };

  const handleSpeed = () => {
  };

  const handleMenuPress = () => {
    navigation.navigate('HomeMenuDrawer');
  };

  const renderCircularBars = (): JSX.Element[] => {
    const totalBars = 60;
    const maxTime = 60;
    const activeBars = Math.ceil((timer / maxTime) * totalBars);
    const centerX = 70;
    const centerY = 70;
    const radius = 55;
    const barWidth = 3;
    const barHeight = 8;
    const angleStep = 360 / totalBars;

    const bars: JSX.Element[] = [];
    for (let i = 0; i < totalBars; i++) {
      const angle = (i * angleStep - 90) * (Math.PI / 180);
      const x = centerX + radius * Math.cos(angle);
      const y = centerY + radius * Math.sin(angle);
      const isActive = i < activeBars;

      bars.push(
        <Rect
          key={i}
          x={x - barWidth / 2}
          y={y - barHeight / 2}
          width={barWidth}
          height={barHeight}
          fill={isActive ? theme.homeSubBg : Colors.red1}
          rotation={i * angleStep}
          origin={`${x}, ${y}`}
        />,
      );
    }
    return bars;
  };

  return (
    <AppView
      style={[
        styles.container,
        { backgroundColor: theme.homeBg, paddingTop: insets.top },
      ]}
    >
      {/* Custom Header */}
      <View style={styles.headerRow}>
        <View style={styles.leftIcons}>
          <TouchableOpacity
            style={[styles.headerIcon, { backgroundColor: theme.profileIconBg }]}
            onPress={() => navigation.goBack()}
          >
            <AppIcons
              type="Entypo"
              name="chevron-left"
              size={25}
              color={Colors.red1}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.headerIcon, { backgroundColor: theme.profileIconBg }]}
            onPress={() => navigation.navigate('NutritionDashboard')}
          >
            <MenuNews width={25} height={25} fill={theme.menuNews} />
          </TouchableOpacity>
        </View>

        <View style={styles.logoContainer}>
          <TouchableOpacity
            onPress={() => navigation.reset({ index: 0, routes: [{ name: 'Main' }] })}
            style={styles.logoTouch}
          >
            <Logo width={40} height={40} />
          </TouchableOpacity>
        </View>

        <View style={styles.rightIcons}>
          <TouchableOpacity
            style={[styles.headerIcon, { backgroundColor: theme.profileIconBg }]}
          >
            <Bell fill={theme.menuNews} height={20} width={20} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.headerIcon, { backgroundColor: theme.profileIconBg }]}
            onPress={handleMenuPress}
          >
            <MenuCoachingPortal fill={theme.menuNews} height={19} width={19} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.headerContainer}>
        <AppText style={[styles.title, { color: theme.text }]}>
          Yoga Flow Creator
        </AppText>
        <AppText style={styles.date}>Sept. 20, 2024</AppText>
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <View style={styles.timerContainer}>
          <Svg width={140} height={140}>
            {renderCircularBars()}
          </Svg>
          <View style={styles.timerTextContainer}>
            <AppText style={[styles.timerText, { color: theme.text }]}>
              {timer}
            </AppText>
          </View>
        </View>

        <View style={styles.contentContainer}>
          <AppText style={[styles.sectionLabel, { color: theme.text }]}>
            Current Hold
          </AppText>

          <View style={[styles.exerciseImageContainer, { backgroundColor: exerciseContainerBg }]}>
            <AppText style={[styles.exerciseName, { color: theme.text }]}>
              HOLD NAME
            </AppText>
            <Image
              source={images.DownwardDog}
              style={styles.exerciseImage}
              resizeMode="contain"
            />
          </View>

          <AppText style={[styles.nextLabel, { color: theme.text }]}>
            Next Hold
          </AppText>

          <View style={styles.nextExerciseRow}>
            <View style={[styles.nextExerciseContainer, { backgroundColor: exerciseContainerBg }]}>
              <Image
                source={images.UpwardDog}
                style={styles.nextExerciseImage}
                resizeMode="contain"
              />
            </View>

            <View style={styles.rightControls}>
              <View style={styles.controlsRow}>
                <TouchableOpacity
                  style={styles.controlBoxWrapper}
                  onPress={handlePlayPause}
                  activeOpacity={0.7}>
                  <View style={styles.controlBoxClip}>
                    <LinearGradient
                      colors={controlGradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={StyleSheet.absoluteFillObject}
                    />
                    <View style={styles.controlBoxContent}>
                      <PlaypuseSVG width={30} height={30} color={iconColor} stroke={iconColor} />
                      <AppText style={[styles.controlText, { color: controlTextColor }]}>Pause/Play</AppText>
                    </View>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.controlBoxWrapper}
                  activeOpacity={0.7}>
                  <View style={styles.controlBoxClip}>
                    <LinearGradient
                      colors={controlGradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={StyleSheet.absoluteFillObject}
                    />
                    <View style={styles.controlBoxContent}>
                      <Invitesvg width={30} height={30} color={iconColor} stroke={iconColor} />
                      <AppText style={[styles.controlText, { color: controlTextColor }]}>Invite</AppText>
                    </View>
                  </View>
                </TouchableOpacity>
              </View>

              <View style={styles.controlsRow}>
                <TouchableOpacity
                  style={styles.controlBoxWrapper}
                  onPress={handleSpeed}
                  activeOpacity={0.7}>
                  <View style={styles.controlBoxClip}>
                    <LinearGradient
                      colors={controlGradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={StyleSheet.absoluteFillObject}
                    />
                    <View style={styles.controlBoxContent}>
                      <Beginnersvg width={30} height={30} color={iconColor} stroke={iconColor} />
                      <AppText style={[styles.controlText, { color: controlTextColor }]}>Beginner</AppText>
                    </View>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.controlBoxWrapper}
                  onPress={handleEnd}
                  activeOpacity={0.7}>
                  <View style={styles.controlBoxClip}>
                    <LinearGradient
                      colors={controlGradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={StyleSheet.absoluteFillObject}
                    />
                    <View style={styles.controlBoxContent}>
                      <DownloadSvg width={30} height={30} color={iconColor} stroke={iconColor} />
                      <AppText style={[styles.controlText, { color: controlTextColor }]}>Save</AppText>
                    </View>
                  </View>
                </TouchableOpacity>
              </View>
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(12),
    paddingTop: Sizes.padding3,
  },
  leftIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 1,
  },
  rightIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 1,
  },
  headerIcon: {
    padding: moderateScale(6),
    borderRadius: moderateScale(8),
    marginHorizontal: moderateScale(4),
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    pointerEvents: 'box-none',
  },
  logoTouch: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: moderateScale(8),
  },
  scrollContent: {
    paddingBottom: moderateScale(100),
  },
  headerContainer: {
    alignItems: 'center',
    marginTop: moderateScale(5),
  },
  title: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.DrukWideBold,
    textAlign: 'center',
    color: Colors.white,
    marginTop: Platform.OS === 'ios' ? moderateScale(10) : moderateScale(0),
  },
  date: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
    textAlign: 'center',
    color: Colors.black6,
    marginTop: moderateScale(4),
  },
  timerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: moderateScale(0),
    alignSelf: 'flex-end',
  },
  timerTextContainer: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerText: {
    fontSize: moderateScale(48),
    fontFamily: Fonts.SyneBold,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: moderateScale(20),
    marginTop:moderateScale(-25),
    marginBottom: moderateScale(30),
  },
  sectionLabel: {
    fontSize: moderateScale(19),
    fontFamily: Fonts.SyneBold,
    marginBottom: moderateScale(4),
  },
  exerciseName: {
    fontSize: moderateScale(20),
    fontFamily: Fonts.SyneBold,
    marginBottom: moderateScale(16),
  },
  exerciseImageContainer: {
    borderRadius: moderateScale(20),
    borderWidth: 2,
    borderColor: Colors.red1,
    padding: moderateScale(20),
    alignItems: 'center',
    justifyContent: 'center',
    height: moderateScale(320),
    marginBottom: moderateScale(20),
  },
  exerciseImage: {
    width: '100%',
    height: '100%',
  },
  nextLabel: {
    fontSize: moderateScale(11.41),
    fontFamily: Fonts.SyneBold,
    color: Colors.white,
    marginTop: moderateScale(16),
  },
  nextExerciseRow: {
    flexDirection: 'row',
    gap: moderateScale(16),
    alignItems: 'flex-start',
  },
  nextExerciseContainer: {
    borderRadius: moderateScale(11),
    borderWidth: 1,
    borderColor: Colors.red1,
    padding: moderateScale(16),
    width: moderateScale(127),
    height: moderateScale(125),
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextExerciseImage: {
    width: '100%',
    height: '100%',
  },
  rightControls: {
    flex: 1,
    gap: moderateScale(8),
  },
  controlsRow: {
    flexDirection: 'row',
    gap: moderateScale(8),
  },
  controlBoxWrapper: {
    flex: 1,
  },
  controlBoxClip: {
    borderRadius: moderateScale(12),
    overflow: 'hidden',
  },
  controlBoxContent: {
    paddingVertical: moderateScale(8),
    paddingHorizontal: moderateScale(8),
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlText: {
    fontSize: moderateScale(10),
    fontFamily: Fonts.OutfitSemiBold,
    marginTop: moderateScale(0),
  },
});
