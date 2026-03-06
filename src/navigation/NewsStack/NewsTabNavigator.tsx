import React, { useEffect, useState } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, TouchableOpacity, Keyboard, StyleSheet } from 'react-native';
import { Colors, Fonts, screenWidth } from '@styles';
import { useTheme } from '@context/ThemeContext';
import { moderateScale } from 'react-native-size-matters';
import LinearGradient from 'react-native-linear-gradient';
import { CenterNewsScreen } from '@screens/News';
import NewsStack from './NewsStack';
import NewsHomeStack from './NewsHomeStack';
import NewsPodcastStack from './NewsPodcastStack';
import { AppText } from '@components/shared';
import { NewsHome, Updates, Wellness } from '@svgs/index';

const Tab = createBottomTabNavigator();

const NewsTabBar = ({ state, navigation }: any) => {
  const { theme } = useTheme();

  const tabs = [
    { name: 'NewsHomeStack', icon: 'newsHome', subName: 'News' },
    { name: 'Categories', icon: 'wellness', subName: 'Podcast' },
    { name: 'NewsStack', icon: 'updates', subName: 'Updates' }
  ];

  const getBottomTabIcon = (iconName: string, isFocused: boolean) => {
    const fillColor = isFocused ? theme.text : Colors.gray8;
    const iconSize = isFocused ? 28 : 24;

    switch (iconName) {
      case 'newsHome':
        return <NewsHome fill={fillColor} height={iconSize} width={iconSize} />;
      case 'wellness':
        return <Wellness fill={fillColor} height={iconSize} width={iconSize} />;
      case 'updates':
        return <Updates fill={fillColor} height={iconSize} width={iconSize} />;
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

export default function NewsTabNavigator() {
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
      initialRouteName="NewsHomeStack"
      screenOptions={{ headerShown: false }}
      tabBar={props => (!isKeyboardVisible ? <NewsTabBar {...props} /> : null)}>
      <Tab.Screen name="NewsHomeStack" component={NewsHomeStack} />
      <Tab.Screen name="Categories" component={NewsPodcastStack} />
      <Tab.Screen name="CenterNewsScreen" component={CenterNewsScreen} />
      <Tab.Screen name="NewsStack" component={NewsStack} />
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
