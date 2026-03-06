import React from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { moderateScale } from 'react-native-size-matters';
import Svg, { Path } from 'react-native-svg';
import { Colors, Fonts, screenWidth, Sizes } from '@styles';
import { AppText, AppView, AppIcons } from '@components/shared';
import { useTheme } from '@context/ThemeContext';
import {
  Logo,
  MenuNews,
  CalendarIcon,
  Profile,
  Nutrition,
  Dumbbell,
  BrainAdd,
  BadgeCheck,
  TabOneSvg,
  TabOneSvgActive,
  TabTwoSvg,
  TabThreeSvg,
  TabFourSvg,
} from '@svgs/index';
import PersonalizedWellnessHeader from '@components/custom/PersonalizedWellnessHeader';

const outlookSections = [
  {
    title: '7 Day Outlook',
    description:
      'Over the last 7 days you have improved your nutrition intake and exercise duration. This likely has been why your sleep has improved.',
  },
  {
    title: '2 Week Outlook',
    description:
      'Your sleep over the last 2 week span has dramatically improved. Continue with your current fitness and nutrition habits and your 1 month results will likely be better than you hoped.',
  },
  {
    title: '1 Month Outlook',
    description:
      "You have made major transformations the last month. It wasn't easy, but your dedication and willingness to keep going paid off. Keep uo the great work and you'll hit your goals.",
  },
  {
    title: '3+ Month Outlook',
    description:
      'If you continue with your current habits you will likely reach your weigh loss goal in 4 to 5 months',
  },
];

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

const WellnessOutlook = () => {
  const insets = useSafeAreaInsets();
  const { theme, mode } = useTheme();
  const navigation = useNavigation<any>();
  const tabBarColor = mode === 'dark' ? Colors.black : '#D9D9D9';

  return (
    <AppView style={[styles.container, { backgroundColor: theme.homeBg, paddingTop: insets.top }]}>
      <StatusBar barStyle={mode === 'dark' ? 'light-content' : 'dark-content'} backgroundColor={theme.homeBg} />
      <PersonalizedWellnessHeader />

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + moderateScale(100) }]}
        showsVerticalScrollIndicator={false}
      >
        <AppText style={[styles.title, { color: theme.text }]}>
          My personalized wellness{'\n'}outlook.
        </AppText>

        <AppText style={styles.subtitle}>Week 27: 07-July-2024</AppText>

        {outlookSections.map((section, index) => (
          <View key={index} style={styles.section}>
            <AppText style={[styles.sectionTitle, { color: theme.text }]}>
              {section.title}
            </AppText>
            <AppText style={[styles.sectionDescription, { color: theme.text1 }]}>
              {section.description}
            </AppText>
          </View>
        ))}
      </ScrollView>

      {/* Bottom Tab Bar with curved notch */}
      <View style={styles.bottomBarWrapper}>
        <View style={styles.svgContainer}>
          <Svg width={W} height={TAB_BAR_HEIGHT}>
            <Path d={tabBarPath} fill={tabBarColor} />
          </Svg>
          <View style={styles.tabIconsRow}>
            <TouchableOpacity style={styles.tabIcon}>
              <TabOneSvgActive width={moderateScale(24)} height={moderateScale(24)} />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.tabIcon,{paddingRight:20}]} onPress={() => navigation.navigate('NutritionDataScreen')}>
              <TabTwoSvg fill={Colors.gray8} width={moderateScale(24)} height={moderateScale(24)} />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.tabIcon,{paddingLeft:20}]} onPress={() => navigation.navigate('FitnessDataScreen')}>
              <TabThreeSvg fill={Colors.gray8} width={moderateScale(24)} height={moderateScale(24)} />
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(12),
  },
  headerLeft: {
    flexDirection: 'row',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    padding: moderateScale(10),
    borderRadius: moderateScale(8),
    marginHorizontal: moderateScale(4),
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingHorizontal: Sizes.padding1,
    flexGrow: 1,
  },
  title: {
    fontSize: moderateScale(21),
    fontFamily: Fonts.SyneMedium,
    lineHeight: moderateScale(28),
    textAlign: 'center',
    marginTop: moderateScale(20),
    marginBottom: moderateScale(8),
    letterSpacing: 1.5,
    fontWeight: '900',
  },
  subtitle: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitSemiBold,
    color: Colors.redcolor2,
    textAlign: 'center',
    marginBottom: moderateScale(20),
  },
  section: {
    marginBottom: moderateScale(20),
  },
  sectionTitle: {
    fontSize: Sizes.h3,
    fontFamily: Fonts.OutfitSemiBold,
    marginBottom: moderateScale(3),
  },
  sectionDescription: {
    fontSize: Sizes.h6,
    fontFamily: Fonts.OutfitRegular,
    lineHeight: moderateScale(20),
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

export default WellnessOutlook;
