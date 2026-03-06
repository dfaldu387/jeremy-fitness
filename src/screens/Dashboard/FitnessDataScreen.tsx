import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { moderateScale } from 'react-native-size-matters';
import Svg, { Path } from 'react-native-svg';
import { Colors, Fonts, screenWidth, Sizes } from '@styles';
import { AppText, AppView, AppIcons } from '@components/shared';
import { useTheme } from '@context/ThemeContext';
import {
  TabOneSvg,
  TabTwoSvg,
  TabThreeSvgActive,
  TabFourSvg,
} from '@svgs/index';
import PersonalizedWellnessHeader from '@components/custom/PersonalizedWellnessHeader';

const todayWorkouts = [
  { name: 'Resistance Training', detail: '30 min workout | Upper Body', time: '5:35AM' },
  { name: 'HIIT', detail: 'None', time: '' },
  { name: 'Yoga', detail: 'None', time: '' },
  { name: 'Mobility / Stretching', detail: '10 min stretch | Upper Body', time: '7:50PM' },
];

const collapsedSections = ['This Week', 'This Month', 'Last Month'];

const TAB_BAR_HEIGHT = moderateScale(64);
const CURVE_DEPTH = moderateScale(35);
const CORNER_RADIUS = moderateScale(20);
const W = screenWidth;

const tabBarPath = `
  M 0 ${TAB_BAR_HEIGHT}
  L 0 ${CORNER_RADIUS}
  Q 0 0 ${CORNER_RADIUS} 0
  L ${W * 0.36} 0
  C ${W * 0.42} 0 ${W * 0.43} ${CURVE_DEPTH} ${W * 0.5} ${CURVE_DEPTH}
  C ${W * 0.57} ${CURVE_DEPTH} ${W * 0.58} 0 ${W * 0.64} 0
  L ${W - CORNER_RADIUS} 0
  Q ${W} 0 ${W} ${CORNER_RADIUS}
  L ${W} ${TAB_BAR_HEIGHT}
  Z
`;

const FitnessDataScreen = () => {
  const insets = useSafeAreaInsets();
  const { theme, mode } = useTheme();
  const navigation = useNavigation<any>();
  const tabBarColor = mode === 'dark' ? Colors.black : '#D9D9D9';
  const [todayExpanded, setTodayExpanded] = useState(true);

  return (
    <AppView style={[styles.container, { backgroundColor: theme.homeBg, paddingTop: insets.top }]}>
      <StatusBar barStyle={mode === 'dark' ? 'light-content' : 'dark-content'} backgroundColor={theme.homeBg} />
      <PersonalizedWellnessHeader />

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + moderateScale(100) }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Title */}
        <AppText style={styles.title}>Fitness Data</AppText>

        {/* Today Section */}
        <TouchableOpacity
          style={[styles.sectionHeader, { backgroundColor: theme.homeSubBg }]}
          onPress={() => setTodayExpanded(!todayExpanded)}
          activeOpacity={0.7}
        >
          <AppText style={[styles.sectionHeaderText, { color: theme.text }]}>Today</AppText>
          <AppIcons
            type="Entypo"
            name={todayExpanded ? 'chevron-up' : 'chevron-down'}
            size={22}
            color={Colors.red1}
          />
        </TouchableOpacity>

        {todayExpanded &&
          todayWorkouts.map((item, index) => (
            <View key={index} style={[styles.workoutCard, { backgroundColor: theme.buttonBg }]}>
              <View style={styles.workoutLeft}>
                <AppText style={styles.workoutName}>{item.name}</AppText>
                <AppText style={styles.workoutDetail}>{item.detail}</AppText>
              </View>
              {item.time !== '' && (
                <AppText style={styles.workoutTime}>{item.time}</AppText>
              )}
            </View>
          ))}

        {/* Collapsed Sections */}
        {todayExpanded && <View style={{ marginTop: moderateScale(15) }} />}
        {collapsedSections.map((section, index) => (
          <TouchableOpacity key={index} style={[styles.sectionHeader, { backgroundColor: theme.homeSubBg }]} activeOpacity={0.7}>
            <AppText style={[styles.sectionHeaderText, { color: theme.text }]}>{section}</AppText>
            <AppIcons
              type="Entypo"
              name="chevron-down"
              size={22}
              color={Colors.red1}
            />
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Bottom Tab Bar with curved notch */}
      <View style={styles.bottomBarWrapper}>
        <View style={styles.svgContainer}>
          <Svg width={W} height={TAB_BAR_HEIGHT}>
            <Path d={tabBarPath} fill={tabBarColor} />
          </Svg>
          <View style={styles.tabIconsRow}>
            <TouchableOpacity style={styles.tabIcon} onPress={() => navigation.navigate('WellnessOutlook')}>
              <TabOneSvg fill={Colors.gray8} width={moderateScale(24)} height={moderateScale(24)} />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.tabIcon, { paddingRight: 20 }]} onPress={() => navigation.navigate('NutritionDataScreen')}>
              <TabTwoSvg fill={Colors.gray8} width={moderateScale(24)} height={moderateScale(24)} />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.tabIcon, { paddingLeft: 20 }]}>
              <TabThreeSvgActive width={moderateScale(24)} height={moderateScale(24)} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.tabIcon}>
              <TabFourSvg fill={Colors.gray8} width={moderateScale(24)} height={moderateScale(24)} />
            </TouchableOpacity>
          </View>
        </View>
        <View style={{ backgroundColor: tabBarColor, height: insets.bottom }} />
      </View>
    </AppView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Sizes.padding1,
    flexGrow: 1,
  },
  title: {
    fontSize: 24,
    fontFamily: Fonts.SyneBold,
    lineHeight: 38.4,
    textAlign: 'center',
    marginTop: moderateScale(20),
    marginBottom: moderateScale(25),
    letterSpacing: 0.181,
    color: Colors.white,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: moderateScale(8),
    alignSelf: 'stretch',
  },
  sectionHeaderText: {
    fontSize: Sizes.h5,
    fontFamily: Fonts.OutfitSemiBold,
  },
  workoutCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 20,
    height: moderateScale(65),
    paddingHorizontal: moderateScale(16),
    marginBottom: moderateScale(8),
    alignSelf: 'stretch',
  },
  workoutLeft: {
    flex: 1,
  },
  workoutName: {
    fontSize: 18,
    fontFamily: Fonts.SyneBold,
    lineHeight: 22.5,
    color: Colors.white,
    marginBottom: moderateScale(4),
  },
  workoutDetail: {
    fontSize: 14,
    fontFamily: Fonts.OutfitRegular,
    color: '#A0A0A5',
    lineHeight: 18.2,
    letterSpacing: 0.148,
  },
  workoutTime: {
    fontSize: 14,
    fontFamily: Fonts.OutfitRegular,
    color: '#A0A0A5',
    lineHeight: 18.2,
    letterSpacing: 0.148,
    top:15,
  },
  bottomBarWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  svgContainer: {
    width: W,
    height: TAB_BAR_HEIGHT,
  },
  tabIconsRow: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: moderateScale(8),
    paddingHorizontal: 15,
  },
  tabIcon: {
    width: moderateScale(50),
    height: moderateScale(40),
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default FitnessDataScreen;
