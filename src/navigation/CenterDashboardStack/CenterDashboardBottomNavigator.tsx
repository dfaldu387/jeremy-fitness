import React, { useEffect, useRef } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  View,
  TouchableOpacity,
  Keyboard,
  Platform,
  StyleSheet,
  Animated,
} from 'react-native';
import { TabBarVisibilityProvider, useTabBarVisibility } from '@context/TabBarVisibilityContext';
import { Colors, Fonts, screenWidth } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import NutritionCoachStack from './NutritionCoachStack';
import DailyWellnessStack from './DailyWellnessStack';
import MentalHealthCoachStack from './MentalHealthCoachStack';
import CenterDashboardStack from './CenterDashboardStack';
import FitnessCoachStack from './FitnessCoachStack';
import { AppText } from '@components/shared';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '@context/ThemeContext';
import { DailyWellnessCheckIn, FitnessCoach, MentalHealthCoach, NutritionCoach } from '@svgs/index';

const Tab = createBottomTabNavigator();

const CenterDashboardBottomNavigatorTabBar = ({ state, navigation, keyboardTranslateY }: any) => {
  const { theme } = useTheme();
  const { isTabBarVisible } = useTabBarVisibility();
  const hideTabBar = state.routes[state.index].params?.hideTabBar;
  const scrollTranslateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(scrollTranslateY, {
      toValue: isTabBarVisible && !hideTabBar ? 0 : 120,
      useNativeDriver: true,
      tension: 80,
      friction: 12,
    }).start();
  }, [isTabBarVisible, hideTabBar, scrollTranslateY]);

  const combinedTranslateY = Animated.add(scrollTranslateY, keyboardTranslateY || 0);

  const tabs = [
    {
      name: 'NutritionCoachStack',
      icon: 'NutritionCoach',
      subName: 'Nutrition',
    },
    { name: 'FitnessCoachStack', icon: 'FitnessCoach', subName: 'Fitness' },
    {
      name: 'MentalHealthCoachStack',
      icon: 'MentalHealthCoach',
      subName: 'Mental Health',
    },
    {
      name: 'DailyWellnessStack',
      icon: 'DailyWellnessCheckIn',
      subName: 'Check In',
    },
  ];

  const getBottomTabIcon = (iconName: string, isFocused: boolean) => {
    const fillColor = isFocused ? theme.text : Colors.gray8;

    switch (iconName) {
      case 'NutritionCoach':
        return <NutritionCoach fill={fillColor} />;
      case 'FitnessCoach':
        return <FitnessCoach fill={fillColor} />;
      case 'MentalHealthCoach':
        return <MentalHealthCoach fill={fillColor} />;
      case 'DailyWellnessCheckIn':
        return <DailyWellnessCheckIn fill={fillColor} />;
      default:
        return null;
    }
  };

  const tabBarWidth = screenWidth * 0.9;

  return (
    <Animated.View style={[styles.tabBarWrapper, { left: (screenWidth - tabBarWidth) / 2, width: tabBarWidth, transform: [{ translateY: combinedTranslateY }] }]}>
      <View style={styles.relativeContainer}>
        <LinearGradient
          colors={[
            'rgba(150,138,138,0.3)',
            'rgba(150,138,138,0.15)',
            'rgba(150,138,138,0.05)',
            'rgba(150,138,138,0)',
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradientLeft}
        />

        <LinearGradient
          colors={[
            'rgba(150,138,138,0)',
            'rgba(150,138,138,0.05)',
            'rgba(150,138,138,0.15)',
            'rgba(150,138,138,0.3)',
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradientRight}
        />
        <View style={[styles.tabBarContainer, { backgroundColor: theme.appBackground6 }]}>
          {tabs.map((tab, index) => {
            const isFocused = state.routes[state.index].name === tab.name;
            const onPress = () => {
              if (!isFocused) {
                navigation.navigate(tab.name);
              }
            };

            return (
              <View key={index} style={styles.tabItem}>
                <TouchableOpacity
                  onPress={onPress}
                  activeOpacity={0.9}
                  style={[
                    styles.tabButton,
                    isFocused ? styles.tabButtonFocused : styles.tabButtonInactive,
                    {
                      backgroundColor: isFocused ? theme.appBackground6 : 'transparent',
                      borderColor: isFocused ? theme.homeSubBg : 'transparent',
                    },
                  ]}>
                  {getBottomTabIcon(tab.icon, isFocused)}
                  {isFocused && (
                    <AppText
                      style={[
                        styles.tabLabel,
                        {
                          fontSize: tab.subName === 'Mental Health' ? moderateScale(7.5) : moderateScale(9),
                          color: theme.text,
                        },
                      ]}>
                      {tab.subName}
                    </AppText>
                  )}
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      </View>
    </Animated.View>
  );
};

const AnimatedTabBar = (props: any) => {
  const [isKeyboardVisible, setKeyboardVisible] = React.useState(false);
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const showListener = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      () => setKeyboardVisible(true)
    );
    const hideListener = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setKeyboardVisible(false)
    );

    return () => {
      showListener.remove();
      hideListener.remove();
    };
  }, []);

  useEffect(() => {
    Animated.spring(translateY, {
      toValue: isKeyboardVisible ? 120 : 0,
      useNativeDriver: true,
      tension: 80,
      friction: 12,
    }).start();
  }, [isKeyboardVisible, translateY]);

  return <CenterDashboardBottomNavigatorTabBar {...props} keyboardTranslateY={translateY} />;
};

export default function CenterDashboardBottomNavigator() {
  return (
    <TabBarVisibilityProvider>
      <Tab.Navigator
        initialRouteName="CenterDashboardStack"
        screenOptions={{ headerShown: false }}
        tabBar={props => <AnimatedTabBar {...props} />}
      >
        <Tab.Screen name="DailyWellnessStack" component={DailyWellnessStack} />
        <Tab.Screen name="MentalHealthCoachStack" component={MentalHealthCoachStack} />
        <Tab.Screen name="NutritionCoachStack" component={NutritionCoachStack} />
        <Tab.Screen name="FitnessCoachStack" component={FitnessCoachStack} />
        <Tab.Screen name="CenterDashboardStack" component={CenterDashboardStack} />
      </Tab.Navigator>
    </TabBarVisibilityProvider>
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
    zIndex: 2,
  },
  gradientRight: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: moderateScale(40),
    borderTopRightRadius: moderateScale(20),
    borderBottomRightRadius: moderateScale(20),
    zIndex: 2,
  },
  tabBarContainer: {
    flexDirection: 'row',
    borderRadius: moderateScale(20),
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(50),
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    width: '100%',
    justifyContent: 'space-between',
    overflow: 'visible',
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    height: moderateScale(40),
  },
  tabButton: {
    position: 'absolute',
    width: moderateScale(60),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: moderateScale(20),
    borderBottomWidth: 2,
    borderTopWidth: 2,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  tabButtonFocused: {
    top: moderateScale(-20),
    height: moderateScale(80),
    borderWidth: 0.5,
    elevation: 12,
    zIndex: 3,
  },
  tabButtonInactive: {
    top: moderateScale(-5),
    height: moderateScale(50),
    borderWidth: 0,
    elevation: 0,
    zIndex: 1,
  },
  tabLabel: {
    fontFamily: Fonts.OutfitLight,
    marginTop: moderateScale(4),
  },
});
