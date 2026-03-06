import React, { useEffect, useState } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, TouchableOpacity, Keyboard, StyleSheet } from 'react-native';
import { Colors, Fonts, screenWidth } from '@styles';
import { useTheme } from '@context/ThemeContext';
import { moderateScale } from 'react-native-size-matters';
import { AppText } from '@components/shared';
import LinearGradient from 'react-native-linear-gradient';
import MentalHealthDashboard from '@screens/MentalHealth/MentalHealthDashboard';
import MoodTrackingScreen from '@screens/MentalHealth/MoodTrackingScreen';
import MindfullnessMeditationScreen from '@screens/MentalHealth/MindfullnessMeditationScreen';
import SleepTab from '@screens/MentalHealth/SleepTab';
import SleepDataTabScreen from '@screens/MentalHealth/SleepDataTabScreen';
import ResilienceStack from './ResilienceStack';
import { Meditation, Mood, Resilience, Sleep, Cloud } from '@svgs/index';

const Tab = createBottomTabNavigator();

const TabBar = ({ state, navigation }: any) => {
  const { theme, mode } = useTheme();
  const isLightMode = mode === 'light';
  const tabs = [
    { name: 'Mood', icon: 'mood', subName: 'Mood Tracking' },
    { name: 'Meditation', icon: 'meditation', subName: 'Mindfulness' },
    { name: 'Resilience', icon: 'resilience', subName: 'Resilience Building' },
    { name: 'Sleep', icon: 'sleep', subName: 'Sleep' },
    { name: 'Cloud', icon: 'cloud', subName: 'Data' }
  ];

  const getBottomTabIcon = (iconName: string, isFocused: boolean) => {
    const iconColor = isFocused
      ? (isLightMode ? Colors.black : Colors.white)
      : Colors.gray8;
    const iconSize = isFocused ? 28 : 24;

    switch (iconName) {
      case 'mood':
        return <Mood color={iconColor} height={iconSize} width={iconSize} />;
      case 'meditation':
        return <Meditation color={iconColor} height={iconSize} width={iconSize} />;
      case 'resilience':
        return <Resilience color={iconColor} height={iconSize} width={iconSize} />;
      case 'sleep':
        return <Sleep color={iconColor} height={iconSize} width={iconSize} />;
      case 'cloud':
        return <Cloud color={iconColor} height={iconSize} width={iconSize} />;
      default:
        return null;
    }
  };

  const tabBarWidth = screenWidth * 0.95;

  return (
    <View style={[styles.tabBarWrapper, { left: (screenWidth - tabBarWidth) / 2, width: tabBarWidth }]}>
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

        <View
          style={[
            styles.tabBarContainer,
            {
              backgroundColor: theme.appBackground6,
              borderColor: theme.homeSubBg,
            },
          ]}>
          {tabs.map((tab, index) => {
            const isFocused = state.routes[state.index].name === tab.name;
            return (
              <View key={index} style={styles.tabItem}>
                {isFocused && (
                  <View
                    style={[
                      styles.focusedTabWrapper,
                      {
                        backgroundColor: theme.appBackground6,
                        borderColor: theme.homeSubBg,
                      },
                    ]}>
                    {getBottomTabIcon(tab.icon, true)}
                    <AppText
                      numberOfLines={1}
                      style={[styles.tabLabel, { color: theme.text }]}>
                      {tab.subName}
                    </AppText>
                  </View>
                )}

                <TouchableOpacity
                  onPress={() => !isFocused && navigation.navigate(tab.name)}
                  activeOpacity={0.7}
                  style={styles.tabButton}>
                  {!isFocused && getBottomTabIcon(tab.icon, false)}
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
};

export default function MentalHealthTabNavigator() {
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
      initialRouteName="MentalHealthDashboard"
      screenOptions={{ headerShown: false }}
      tabBar={props => (!isKeyboardVisible ? <TabBar {...props} /> : null)}
    >
      <Tab.Screen name="MentalHealthDashboard" component={MentalHealthDashboard} />
      <Tab.Screen name="Mood" component={MoodTrackingScreen} />
      <Tab.Screen name="Meditation" component={MindfullnessMeditationScreen} />
      <Tab.Screen name="Resilience" component={ResilienceStack} />
      <Tab.Screen name="Sleep" component={SleepTab} />
      <Tab.Screen name="Cloud" component={SleepDataTabScreen} />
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
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(15),
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    width: '100%',
    justifyContent: 'space-between',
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
    top: -moderateScale(29),
    bottom: -moderateScale(15),
    zIndex: 10,
    height: moderateScale(78),
    minWidth: moderateScale(66),
    borderRadius: moderateScale(20),
    borderWidth: 0.5,
    borderBottomWidth: 2,
    borderTopWidth: 2,
    paddingVertical: moderateScale(10),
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
    marginTop: moderateScale(4),
    textAlign: 'center',
  },
  tabButton: {
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(10),
  },
});
