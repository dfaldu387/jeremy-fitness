import React, { useEffect, useState } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, TouchableOpacity, Keyboard, StyleSheet } from 'react-native';
import { Colors, Fonts, screenWidth } from '@styles';
import { useTheme } from '@context/ThemeContext';
import { moderateScale } from 'react-native-size-matters';
import { AppText, AppView } from '@components/shared';
import LinearGradient from 'react-native-linear-gradient';
import FitnessDashboard from '@screens/Fitness/FitnessTabFlowDashboardScreens/FitnessDashboard';
import WorkoutStack from '@navigation/FitnessStack/WorkoutStack';
import InteliRopeStack from '@navigation/FitnessStack/InteliRopeStack';
import HealthStack from '@navigation/FitnessStack/HealthStack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Tabfirstsvg, SecondTabSvg, Workouttabsvg, FourTabSvg, FiveTabSVG, SixTabSvg } from '@svgs/index';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import BiometricsStack from '@navigation/FitnessStack/BiometricsStack';
import TrainingPlanStack from '@navigation/FitnessStack/TrainingPlanStack';
import FitnessSettingStack from '@navigation/FitnessStack/FitnessSettingStack';
import FitnessDashBoardStack from '@navigation/FitnessStack/FitnessDashBoardStack';



// Screens where tab bar should be hidden
const HIDDEN_TAB_SCREENS = ['ExerciseHistoryScreen'];

const Tab = createBottomTabNavigator();

// Dummy Screen for tabs without content
const DummyScreen = ({ title }: { title: string }) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <AppView style={[dummyStyles.container, { backgroundColor: theme.homeBg, paddingTop: insets.top }]}>
      <AppText style={[dummyStyles.title, { color: theme.text }]}>{title}</AppText>
      <AppText style={[dummyStyles.subtitle, { color: theme.text1 }]}>Coming Soon</AppText>
    </AppView>
  );
};

const dummyStyles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: moderateScale(24),
    fontFamily: Fonts.DrukWideBold,
    marginBottom: moderateScale(10),
  },
  subtitle: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitRegular,
  },
});

const TabBar = ({ state, navigation }: any) => {
  const { theme, mode } = useTheme();

  const tabs = [
    { name: 'ExerciseLog', icon: 'tab1', subName: 'Exercise Log' },
    { name: 'Biometrics', icon: 'tab2', subName: 'Biometrics' },
    { name: 'WorkoutGenerator', icon: 'tab3', subName: 'Workout Generator' },
    { name: 'Calendar', icon: 'tab4', subName: 'Training Plan' },
    { name: 'InteliRope', icon: 'tab5', subName: 'Inteli-Rope' },
    { name: 'Settings', icon: 'tab6', subName: 'Settings' }
  ];

  // Theme-specific colors for proper visibility
  const unfocusedColor = mode === 'light' ? Colors.gray8 : '#888888';
  const tabBarBg = mode === 'light' ? 'rgba(245, 245, 245, 0.95)' : '#111111';
  const tabBarBorder = mode === 'light' ? 'rgba(0, 0, 0, 0.1)' : theme.homeSubBg;

  const getBottomTabIcon = (iconName: string, isFocused: boolean) => {
    const iconColor = isFocused ? theme.text : unfocusedColor;
    const iconSize = isFocused ? 31 : 20;

    switch (iconName) {
      case 'tab1':
        return <Tabfirstsvg fill={iconColor} color={iconColor} height={iconSize} width={iconSize} />;
      case 'tab2':
        return <SecondTabSvg fill={iconColor} color={iconColor} height={iconSize} width={iconSize} />;
      case 'tab3':
        return <Workouttabsvg fill={iconColor} color={iconColor} height={iconSize} width={iconSize} />;
      case 'tab4':
        return <FourTabSvg fill={iconColor} color={iconColor} height={iconSize} width={iconSize} />;
      case 'tab5':
        return <FiveTabSVG fill={iconColor} color={iconColor} height={iconSize} width={iconSize} />;
      case 'tab6':
        return <SixTabSvg fill={iconColor} color={iconColor} height={iconSize} width={iconSize} />;
      default:
        return null;
    }
  };

  const tabBarWidth = screenWidth * 0.95;

  // Gradient colors for light/dark mode
  const gradientColorStart = mode === 'light'
    ? ['rgba(200,200,200,0.4)', 'rgba(200,200,200,0.2)', 'rgba(200,200,200,0.1)', 'rgba(200,200,200,0)']
    : ['rgba(150,138,138,0.3)', 'rgba(150,138,138,0.15)', 'rgba(150,138,138,0.05)', 'rgba(150,138,138,0)'];

  const gradientColorEnd = mode === 'light'
    ? ['rgba(200,200,200,0)', 'rgba(200,200,200,0.1)', 'rgba(200,200,200,0.2)', 'rgba(200,200,200,0.4)']
    : ['rgba(150,138,138,0)', 'rgba(150,138,138,0.05)', 'rgba(150,138,138,0.15)', 'rgba(150,138,138,0.3)'];

  return (
    <View style={[styles.tabBarWrapper, { left: (screenWidth - tabBarWidth) / 2, width: tabBarWidth }]}>
      <View style={styles.relativeContainer}>
        <LinearGradient
          colors={gradientColorStart}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradientLeft}
          pointerEvents="none"
        />

        <LinearGradient
          colors={gradientColorEnd}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradientRight}
          pointerEvents="none"
        />

        <View
          style={[
            styles.tabBarContainer,
            {
              backgroundColor: tabBarBg,
              borderColor: tabBarBorder,
            },
          ]}>
          {tabs.map((tab, index) => {
            const isFocused = state.routes[state.index].name === tab.name;
            return (
              <TouchableOpacity
                key={index}
                onPress={() => {
                  if (!isFocused) {
                    navigation.navigate(tab.name);
                  }
                }}
                activeOpacity={0.7}
                style={[styles.tabItem, { zIndex: isFocused ? 20 : 10 }]}>
                {isFocused ? (
                  <View
                    style={[
                      styles.focusedTabWrapper,
                      {
                        backgroundColor: tabBarBg,
                        borderColor: tabBarBorder,
                      },
                    ]}
                    pointerEvents="none">
                    {getBottomTabIcon(tab.icon, true)}
                    <AppText
                      numberOfLines={2}
                      style={[styles.tabLabel, { color: theme.text }]}>
                      {tab.subName}
                    </AppText>
                  </View>
                ) : (
                  <View style={styles.tabButton} pointerEvents="none">
                    {getBottomTabIcon(tab.icon, false)}
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
};

export default function FitnessTabNavigator() {
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () =>
      setKeyboardVisible(true),
    );
    const hideSub = Keyboard.addListener('keyboardDidHide', () =>
      setKeyboardVisible(false),
    );

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
        lazy: false,
      }}
      tabBar={props => {
        // Check if current screen should hide tab bar
        const currentRoute = props.state.routes[props.state.index];
        const nestedRouteName = getFocusedRouteNameFromRoute(currentRoute);

        // Also check deeper in the navigation state for nested stacks
        const routeState = currentRoute.state;
        const deepNestedRouteName = routeState?.routes?.[routeState.index ?? 0]?.name;

        const shouldHideTabBar = HIDDEN_TAB_SCREENS.includes(nestedRouteName || '') ||
          HIDDEN_TAB_SCREENS.includes(deepNestedRouteName || '');

        if (isKeyboardVisible || shouldHideTabBar) {
          return null;
        }
        return <TabBar {...props} />;
      }}
    >
      {/* Home - FitnessDashboard (initial screen, hidden from tab bar) */}
      <Tab.Screen name="Home" component={FitnessDashBoardStack} />

      {/* 6 Visible Tabs */}
      <Tab.Screen
        name="ExerciseLog"
        component={HealthStack}
        options={({ route }) => {
          const routeName = getFocusedRouteNameFromRoute(route) ?? 'ExerciseLogScreen';
          return {
            tabBarStyle: HIDDEN_TAB_SCREENS.includes(routeName) ? { display: 'none' } : undefined,
          };
        }}
      />
      <Tab.Screen name="Biometrics"  options={({ route }) => {
          const routeName = getFocusedRouteNameFromRoute(route) ?? 'ExerciseLogScreen';
          return {
            tabBarStyle: HIDDEN_TAB_SCREENS.includes(routeName) ? { display: 'none' } : undefined,
          };
        }} component={BiometricsStack} />
      <Tab.Screen name="WorkoutGenerator"  options={({ route }) => {
          const routeName = getFocusedRouteNameFromRoute(route) ?? 'ExerciseLogScreen';
          return {
            tabBarStyle: HIDDEN_TAB_SCREENS.includes(routeName) ? { display: 'none' } : undefined,
          };
        }} component={WorkoutStack} />
      <Tab.Screen name="Calendar"  options={({ route }) => {
          const routeName = getFocusedRouteNameFromRoute(route) ?? 'ExerciseLogScreen';
          return {
            tabBarStyle: HIDDEN_TAB_SCREENS.includes(routeName) ? { display: 'none' } : undefined,
          };
        }} component={TrainingPlanStack} />
      <Tab.Screen name="InteliRope"  options={({ route }) => {
          const routeName = getFocusedRouteNameFromRoute(route) ?? 'ExerciseLogScreen';
          return {
            tabBarStyle: HIDDEN_TAB_SCREENS.includes(routeName) ? { display: 'none' } : undefined,
          };
        }} component={InteliRopeStack} />
      <Tab.Screen name="Settings"  options={({ route }) => {
          const routeName = getFocusedRouteNameFromRoute(route) ?? 'ExerciseLogScreen';
          return {
            tabBarStyle: HIDDEN_TAB_SCREENS.includes(routeName) ? { display: 'none' } : undefined,
          };
        }} component={FitnessSettingStack} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBarWrapper: {
    position: 'absolute',
    bottom: moderateScale(20),
    alignItems: 'center',
  },
  relativeContainer: {
    position: 'relative',
    width: '100%',
  },
  gradientLeft: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: moderateScale(40),
    borderTopLeftRadius: moderateScale(20),
    borderBottomLeftRadius: moderateScale(20),
    zIndex: -1,
  },
  gradientRight: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: moderateScale(40),
    borderTopRightRadius: moderateScale(20),
    borderBottomRightRadius: moderateScale(20),
    zIndex: -1,
  },
  tabBarContainer: {
    flexDirection: 'row',
    borderRadius: moderateScale(20),
    paddingVertical: moderateScale(16),
    paddingHorizontal: moderateScale(0),
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    width: '100%',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderWidth: 1,
    overflow: 'visible',
  },
  tabItem: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    overflow: 'visible',
  },
  focusedTabWrapper: {
    position: 'absolute',
    top: -moderateScale(40),
    bottom: -moderateScale(8),
    zIndex: 10,
    height: moderateScale(80),
    minWidth: moderateScale(58),
    borderRadius: moderateScale(16),
    borderWidth: 0.5,
    borderBottomWidth: 2,
    borderTopWidth: 2,
    paddingTop: moderateScale(10),
    paddingHorizontal: moderateScale(5),
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  tabLabel: {
    fontSize: moderateScale(7.5),
    fontFamily: Fonts.OutfitLight,
    // marginTop: moderateScale(8),
    textAlign: 'center',
    marginTop:6,
    fontWeight:'700',
  },
  tabButton: {
    paddingVertical: moderateScale(8),
    paddingHorizontal: moderateScale(6),
  },
});
