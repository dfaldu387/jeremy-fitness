import { FC, useEffect, useMemo, useState } from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { NavigationHelpers, NavigationState } from '@react-navigation/native';
import { RectButton } from 'react-native-gesture-handler';
import { Colors, Fonts, screenWidth, Sizes } from '@styles';
import { useTheme } from '@context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { moderateScale } from 'react-native-size-matters';
import AppText from '@components/shared/AppText';
import { BackHandler } from 'react-native';
import { Keyboard } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { DashboardMenuIcon, Profile } from '@svgs/index';

type TabsUiProps = {
  tabs: any[];
  state: NavigationState;
  navigation: NavigationHelpers<any>;
};

export const TabsUi: FC<TabsUiProps> = ({ tabs, state, navigation }) => {
  const tabWidth = useMemo(() => screenWidth / tabs.length, [tabs.length]);
  const [isHomeActive, setIsHomeActive] = useState(false);
  const [showCoachTabs, setShowCoachTabs] = useState(false);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const { theme } = useTheme();
  const homeTab = tabs[0];

  const getBottomTabIcon = (tab: string, isFocused: boolean) => {
    const fillColor = isFocused ? theme.text : Colors.gray8;

    switch (tab) {
      case 'Home':
        return <DashboardMenuIcon stroke={fillColor} />;
      case 'ProfileStack':
        return <Profile fill={fillColor} height={30} width={30} />;
      default:
        return null;
    }
  };

  useEffect(() => {
    const showListener = Keyboard.addListener('keyboardDidShow', () =>
      setIsKeyboardVisible(true),
    );
    const hideListener = Keyboard.addListener('keyboardDidHide', () =>
      setIsKeyboardVisible(false),
    );

    return () => {
      showListener.remove();
      hideListener.remove();
    };
  }, []);

  useEffect(() => {
    const backAction = () => {
      if (isHomeActive) {
        setIsHomeActive(false);
        return true;
      }

      if (showCoachTabs) {
        setShowCoachTabs(false);
        navigation.navigate('Home');
        return true;
      }

      return false;
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );
    return () => backHandler.remove();
  }, [isHomeActive, showCoachTabs, navigation]);

  useEffect(() => {
    const currentRoute = state.routeNames[state.index];

    if (currentRoute === 'Home') {
      setShowCoachTabs(false);
      setIsHomeActive(false);
    } else if (currentRoute === 'ProfileStack') {
      setShowCoachTabs(false);
      setIsHomeActive(false);
    } else if (currentRoute === 'CenterDashboardBottomNavigator') {
      setShowCoachTabs(true);
      setIsHomeActive(false);
    }
  }, [state.index]);

  return (
    <>
      {!isKeyboardVisible && !showCoachTabs && !isHomeActive && (
        <View style={styles.tabBarWrapper}>
          <View style={styles.relativeContainer}>
            <LinearGradient
              colors={[
                'rgba(150, 138, 138, 0.3)',
                'rgba(150, 138, 138, 0.15)',
                'rgba(150, 138, 138, 0.05)',
                'rgba(150, 138, 138, 0)',
              ]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.gradientLeft}
            />
            <LinearGradient
              colors={[
                'rgba(150, 138, 138, 0)',
                'rgba(150, 138, 138, 0.05)',
                'rgba(150, 138, 138, 0.15)',
                'rgba(150, 138, 138, 0.3)',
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
                  overflow: 'visible',
                  height: moderateScale(56),
                },
              ]}>
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => {
                  navigation.navigate('Home');
                  setIsHomeActive(true);
                }}
                style={[
                  styles.tabButton,
                  state.routeNames[state.index] === 'Home'
                    ? styles.tabButtonActive
                    : styles.tabButtonInactive,
                  {
                    backgroundColor:
                      state.routeNames[state.index] === 'Home'
                        ? theme.appBackground6
                        : 'transparent',
                    borderColor: theme.homeSubBg,
                  },
                ]}
              >
                {getBottomTabIcon(
                  'Home',
                  state.routeNames[state.index] === 'Home',
                )}
                {state.routeNames[state.index] === 'Home' && (
                  <AppText style={[styles.tabLabel, { color: theme.text }]}>
                    Home
                  </AppText>
                )}
              </TouchableOpacity>

              <View style={styles.centerButtonWrapper}>
                <RectButton
                  onPress={() => {
                    setIsHomeActive(false);
                    setShowCoachTabs(true);
                    navigation.navigate('CenterDashboardBottomNavigator');
                  }}
                  style={styles.coachingButton}>
                  <AppText style={[styles.coachText, { color: Colors.gray8 }]}>
                    COACH
                  </AppText>
                </RectButton>
              </View>

              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => {
                  setIsHomeActive(false);
                  navigation.navigate('ProfileStack');
                }}
                style={[
                  styles.tabButton,
                  state.routeNames[state.index] === 'ProfileStack'
                    ? styles.tabButtonActive
                    : styles.tabButtonInactive,
                  {
                    backgroundColor:
                      state.routeNames[state.index] === 'ProfileStack'
                        ? theme.appBackground6
                        : 'transparent',
                    borderColor: theme.homeSubBg,
                  },
                ]}
              >
                {getBottomTabIcon(
                  'ProfileStack',
                  state.routeNames[state.index] === 'ProfileStack',
                )}
                {state.routeNames[state.index] === 'ProfileStack' && (
                  <AppText style={[styles.tabLabel, { color: theme.text }]}>
                    Setting
                  </AppText>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {isHomeActive && (
        <View style={styles.tabBarWrapper}>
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
              pointerEvents="none"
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
              pointerEvents="none"
            />

            <View
              style={[
                styles.homeActiveContainer,
                {
                  backgroundColor: theme.appBackground6,
                  borderColor: theme.homeSubBg,
                },
              ]}>
              {homeTab.subTabs.map((sub, index) => {
                const SvgIcons = sub.icon;
                const isFocused = false;

                return (
                  <View key={sub.key} style={styles.subTabItem}>
                    <TouchableOpacity
                      activeOpacity={0.9}
                      onPress={() => {
                        setIsHomeActive(false);
                        if (sub.key === 'macros') {
                          navigation.navigate('Nutrition');
                        } else if (sub.key === 'workout') {
                          console.log(`Subtab pressed: ${sub.key}`);
                          navigation.navigate('Fitness');
                        } else if (sub.key === 'news') {
                          navigation.navigate('News');
                        } else if (sub.key === 'check') {
                          console.log(`Subtab pressed111111: ${sub.key}`);
                          // navigation.navigate('SmartScale');
                        } else if (sub.key === 'brain') {
                          console.log(`Subtab pressed: ${sub.key}`);
                          navigation.navigate('MentalHealthTabNavigator');
                        } else {
                          console.log(`Subtab pressed: ${sub.key}`);
                        }
                      }}
                      style={styles.subTabButton}>
                      <SvgIcons
                        fill={isFocused ? theme.text : Colors.gray8}
                        width={moderateScale(24)}
                        height={moderateScale(24)}
                      />
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
          </View>
        </View>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  tabBarWrapper: {
    position: 'absolute',
    bottom: moderateScale(20),
    left: (screenWidth - screenWidth * 0.9) / 2,
    width: screenWidth * 0.9,
    backgroundColor: 'transparent',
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
    paddingHorizontal: moderateScale(20),
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    width: '100%',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
  },
  tabButton: {
    position: 'relative',
    width: moderateScale(60),
    height: moderateScale(70),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: moderateScale(20),
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
  },
  tabButtonActive: {
    top: -moderateScale(1),
    elevation: 8,
    shadowOpacity: 0.25,
    zIndex: 5,
    borderWidth: 0.5,
    borderBottomWidth: 2,
    borderTopWidth: 2,
  },
  tabButtonInactive: {
    top: 0,
    elevation: 0,
    shadowOpacity: 0,
    zIndex: 1,
    borderWidth: 0,
    borderBottomWidth: 0,
    borderTopWidth: 0,
  },
  tabLabel: {
    fontSize: moderateScale(9),
    fontFamily: Fonts.OutfitLight,
    marginTop: moderateScale(4),
  },
  iconButton: {
    width: moderateScale(50),
    height: moderateScale(50),
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerButtonWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  coachingButton: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  opacityView: {
    opacity: 0.7,
  },
  viewBorder: {
    alignItems: 'center',
    flex: 1,
  },
  getBottomTabTouch: {
    paddingTop: Sizes.padding1,
    paddingHorizontal: moderateScale(10),
  },
  coachingImage: {
    height: moderateScale(55),
    width: moderateScale(55),
    resizeMode: 'cover',
  },
  coachingImageView: {
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  viewTop: {
    position: 'relative',
    alignItems: 'center',
    bottom: moderateScale(25),
  },
  flexRow: {
    flexDirection: 'row',
  },
  flexColumn: {
    flexDirection: 'column',
  },
  coachText: {
    fontSize: moderateScale(14),
    letterSpacing: 1,
    fontFamily: Fonts.DrukWideBold,
  },
  homeActiveContainer: {
    flexDirection: 'row',
    borderRadius: moderateScale(20),
    paddingVertical: moderateScale(12),
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    width: '100%',
    justifyContent: 'space-evenly',
    borderWidth: 1,
  },
  subTabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    height: moderateScale(50),
  },
  subTabButton: {
    width: moderateScale(40),
    height: moderateScale(50),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    borderRadius: moderateScale(20),
  },
});
