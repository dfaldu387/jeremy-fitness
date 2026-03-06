import React, { useRef, useState } from 'react';
import { Animated, View, StyleSheet, TouchableOpacity, ScrollView, StatusBar } from 'react-native';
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
  TabTwoSvgActive,
  TabThreeSvg,
  TabFourSvg,
} from '@svgs/index';
import PersonalizedWellnessHeader from '@components/custom/PersonalizedWellnessHeader';

const macrosData = [
  { name: 'Calories', value: '2775', unit: '', change: -2.35, colorType: 'green' as const },
  { name: 'Carbohydrates', value: '197', unit: 'grams', change: -2.35, colorType: 'green' as const },
  { name: 'Protein', value: '60', unit: 'grams', change: 5.10, colorType: 'green' as const },
  { name: 'Fat', value: '29', unit: 'grams', change: 1.93, colorType: 'red' as const },
];

const fatSolubleData = [
  { name: 'Vitamin A' },
  { name: 'Vitamin D' },
  { name: 'Vitamin E' },
  { name: 'Vitamin K' },
];

const waterSolubleData = [
  { name: 'Vitamin C' },
  { name: 'Thiamin (B1)' },
  { name: 'Riboflavin (B2)' },
  { name: 'Niacin (B3)' },
  { name: 'Pantothenic Acid (B5)' },
  { name: 'Pyridoxine (B6)' },
  { name: 'Biotin (B7)' },
  { name: 'Folate (B9)' },
  { name: 'Cobalamin (B12)' },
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

const NutritionDataScreen = () => {
  const insets = useSafeAreaInsets();
  const { theme, mode } = useTheme();
  const navigation = useNavigation<any>();
  const tabBarColor = mode === 'dark' ? Colors.black : '#D9D9D9';
  const microsScrollY = useRef(new Animated.Value(0)).current;
  const [microsContentHeight, setMicrosContentHeight] = useState(0);
  const microsContainerHeight = 335 - moderateScale(32); // minus vertical padding
  const thumbHeight = 50;
  const trackHeight = microsContainerHeight;
  const maxThumbTranslate = trackHeight - thumbHeight;
  const scrollableHeight = microsContentHeight - microsContainerHeight;
  const thumbTranslateY = microsScrollY.interpolate({
    inputRange: [0, Math.max(scrollableHeight, 1)],
    outputRange: [0, maxThumbTranslate],
    extrapolate: 'clamp',
  });
  const [activeTab, setActiveTab] = useState<'macros' | 'micros'>('macros');
  const [todayExpanded, setTodayExpanded] = useState(true);

  return (
    <AppView style={[styles.container, { backgroundColor: theme.homeBg, paddingTop: insets.top }]}>
      <StatusBar barStyle={mode === 'dark' ? 'light-content' : 'dark-content'} backgroundColor={theme.homeBg} />
      <PersonalizedWellnessHeader />

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + moderateScale(100) }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Macros / Micros Toggle */}
        <View style={[styles.toggleContainer, { backgroundColor: theme.homeSubBg }]}>
          <TouchableOpacity
            style={[styles.toggleButton, activeTab === 'macros' && styles.toggleButtonActive]}
            onPress={() => setActiveTab('macros')}
          >
            <AppText style={[styles.toggleText, { color: activeTab === 'macros' ? Colors.white : theme.text }]}>
              Macros
            </AppText>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleButton, activeTab === 'micros' && styles.toggleButtonActive]}
            onPress={() => setActiveTab('micros')}
          >
            <AppText style={[styles.toggleText, { color: activeTab === 'micros' ? Colors.white : theme.text }]}>
              Micros
            </AppText>
          </TouchableOpacity>
        </View>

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

        {todayExpanded && activeTab === 'macros' &&
          macrosData.map((item, index) => {
            const changeColor = item.colorType === 'green' ? theme.green : Colors.red1;
            return (
            <View key={index} style={[styles.nutrientCard, { backgroundColor: theme.buttonBg }]}>
              <View style={styles.nutrientLeft}>
                <AppText style={[styles.nutrientName, { color: theme.text }]}>{item.name}</AppText>
                <View style={styles.changeRow}>
                  <AppText style={[styles.changeLabel, { color: theme.text1 }]}>24 hr  </AppText>
                  <AppIcons
                    type="AntDesign"
                    name={item.change >= 0 ? 'caretup' : 'caretdown'}
                    size={10}
                    color={changeColor}
                  />
                  <AppText
                    style={[
                      styles.changeValue,
                      { color: changeColor },
                    ]}
                  >
                    {Math.abs(item.change).toFixed(2)}%
                  </AppText>
                </View>
              </View>
              <View style={styles.nutrientRight}>
                <AppText style={styles.nutrientValue}>{item.value}</AppText>
                {item.unit !== '' && (
                  <AppText style={styles.nutrientUnit}>{item.unit}</AppText>
                )}
              </View>
            </View>
            );
          })}

        {todayExpanded && activeTab === 'micros' && (
          <View style={[styles.microsContainer, { backgroundColor: theme.buttonBg }]}>
            <ScrollView
              style={styles.microsScroll}
              showsVerticalScrollIndicator={false}
              nestedScrollEnabled
              onScroll={Animated.event(
                [{ nativeEvent: { contentOffset: { y: microsScrollY } } }],
                { useNativeDriver: false },
              )}
              scrollEventThrottle={15}
              onContentSizeChange={(_, h) => setMicrosContentHeight(h)}
            >
              <AppText style={[styles.microsGroupTitle, { color: theme.text }]}>Fat-Soluble</AppText>
              {fatSolubleData.map((item, index) => (
                <View key={index} style={styles.microsRow}>
                  <AppText style={styles.microsItemName}>{item.name}</AppText>
                  <AppText style={styles.microsItemValue}>%</AppText>
                </View>
              ))}

              <AppText style={[styles.microsGroupTitle, { color: theme.text, marginTop: moderateScale(20) }]}>Water-Soluble</AppText>
              {waterSolubleData.map((item, index) => (
                <View key={index} style={styles.microsRow}>
                  <AppText style={styles.microsItemName}>{item.name}</AppText>
                  <AppText style={styles.microsItemValue}>%</AppText>
                </View>
              ))}
            </ScrollView>
            <View style={styles.microsTrack}>
              <Animated.View style={[styles.microsThumb, { transform: [{ translateY: thumbTranslateY }] }]} />
            </View>
          </View>
        )}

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
            <TouchableOpacity style={[styles.tabIcon, { paddingRight: 20 }]}>
              <TabTwoSvgActive width={moderateScale(24)} height={moderateScale(24)} />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.tabIcon, { paddingLeft: 20 }]} onPress={() => navigation.navigate('FitnessDataScreen')}>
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
  scrollContent: {
    paddingHorizontal: Sizes.padding1,
    flexGrow: 1,
  },
  toggleContainer: {
    flexDirection: 'row',
    borderRadius: 12,
    height: 60,
    alignItems: 'center',
    marginTop: moderateScale(35),
    marginBottom: moderateScale(35),
    paddingHorizontal: moderateScale(6),
  },
  toggleButton: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
  },
  toggleButtonActive: {
    backgroundColor: '#CA3C3D',
  },
  toggleText: {
    fontSize: 16,
    fontFamily: Fonts.OutfitSemiBold,
    color: Colors.white,
    lineHeight: 25.6,
    letterSpacing: 0.181,
  },
  toggleTextActive: {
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
  nutrientCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 20,
    height: moderateScale(65),
    paddingHorizontal: moderateScale(16),
    marginBottom: moderateScale(8),
    alignSelf: 'stretch',
  },
  nutrientLeft: {
    flex: 1,
  },
  nutrientName: {
    fontSize: 18,
    fontFamily: Fonts.SyneBold,
    lineHeight: 22.5,
    marginBottom: moderateScale(4),
  },
  changeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  changeLabel: {
    fontSize: 9.5,
    fontFamily: Fonts.OutfitRegular,
    lineHeight: 12.4,
    letterSpacing: 0.148,
  },
  changeValue: {
    fontSize: 9.5,
    fontFamily: Fonts.OutfitBold,
    lineHeight: 11.9,
    marginLeft: moderateScale(3),
  },
  nutrientRight: {
    alignItems: 'flex-end',
  },
  nutrientValue: {
    fontSize: 38,
    fontFamily: Fonts.SyneBold,
    color: '#CA3C3D',
    lineHeight: 47.5,
    marginTop: -10,
  },
  nutrientUnit: {
    fontSize: 21,
    fontFamily: Fonts.SyneBold,
    color: '#CA3C3D',
    lineHeight: 26,
    marginTop: moderateScale(-7),
  },
  microsContainer: {
    borderRadius: 20,
    height: 335,
    paddingLeft: moderateScale(16),
    paddingRight: moderateScale(8),
    paddingVertical: moderateScale(16),
    marginBottom: moderateScale(8),
    alignSelf: 'stretch',
    flexDirection: 'row',
    overflow: 'hidden',
  },
  microsScroll: {
    flex: 1,
    paddingRight: moderateScale(8),
  },
  microsTrack: {
    width: 5,
    height: '100%',
    // backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 2,
  },
  microsThumb: {
    width: 5,
    height: 173,
    backgroundColor: '#CA3C3D',
    borderRadius: 173,
  },
  microsGroupTitle: {
    fontSize: 18,
    fontFamily: Fonts.SyneBold,
    lineHeight: 22.5,
    marginBottom: moderateScale(5),
  },
  microsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  microsItemName: {
    fontSize: 14,
    fontFamily: Fonts.OutfitRegular,
    color: '#A0A0A5',
    letterSpacing: 0.148,
  },
  microsItemValue: {
    fontSize: 14,
    fontFamily: Fonts.OutfitRegular,
    color: '#A0A0A5',
    letterSpacing: 0.148,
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

export default NutritionDataScreen;
