import React, { useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useNavigation, CommonActions } from '@react-navigation/native';
import { TabsUi } from './TabsUi';
import Home from '@screens/Dashboard/Home';
import ProfileStack from './ProfileStack';
import CenterDashboardBottomNavigator from './CenterDashboardStack/CenterDashboardBottomNavigator';
import { AiHome } from '@screens/index';
import { HealthAIDashboard } from '@screens/HealthAI';
import { LocalGetHelper, LocalSetHelper } from '@helper';
import { StorageAuthKey } from '../helper/StorageKey';
import FoodLogStack from './NutritionStack/FoodLogStack';
import { useAuthMe } from '@customHooks';
import { BadgeCheck, BrainAdd, Dumbbell, Newspaper, Nutrition, UsersGroup } from '@svgs/index';

export type BottomTabRoutes = {
  Home: undefined;
  AiHome: undefined;
  HealthAIDashboard: undefined;
  CenterDashboardBottomNavigator: undefined;
  Trophy: undefined;
  ProfileStack: undefined;
  News: undefined;
  FoodLogStack: undefined;
};

const tabs = [
  {
    name: 'Home',
    subTabs: [
      { key: 'macros', icon: Nutrition, label: 'Macros' },
      { key: 'workout', icon: Dumbbell, label: 'Workout' },
      { key: 'brain', icon: BrainAdd, label: '' },
      { key: 'check', icon: BadgeCheck, label: '' },
      { key: 'community', icon: UsersGroup, label: '' },
      { key: 'news', icon: Newspaper, label: 'News' },
    ],
  },
  { name: 'CenterDashboardBottomNavigator' },
  { name: 'ProfileStack' },
];

const Tab = createBottomTabNavigator<BottomTabRoutes>();

const MainTabNavigator = () => {
  const navigation = useNavigation<any>();
  const { getUser } = useAuthMe();
  const appState = useRef(AppState.currentState);
  const isVerifying = useRef(false);

  const clearUserSession = () => {
    LocalSetHelper.deleteKeys([
      StorageAuthKey.Login,
      StorageAuthKey.UserProfile,
      StorageAuthKey.UserDetails,
      StorageAuthKey.UserLocal,
    ]);
  };

  const verifyUser = async () => {
    if (isVerifying.current) return;
    isVerifying.current = true;

    const token = LocalGetHelper.loginKey();

    if (!token) {
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'IntroScreen' }],
        })
      );
      isVerifying.current = false;
      return;
    }

    try {
      const res = await getUser(token);
      if (res?.status !== true) {
        clearUserSession();
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: 'IntroScreen' }],
          })
        );
      }
    } catch (err) {
      clearUserSession();
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'IntroScreen' }],
        })
      );
    } finally {
      isVerifying.current = false;
    }
  };

  useEffect(() => {
    verifyUser();

    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        verifyUser();
      }
      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, []);

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <TabsUi {...{ tabs, ...props }} />}>
      <Tab.Screen name="Home" component={Home} />
      <Tab.Screen
        // name="HealthAI"
        // component={HealthAI}
        name="HealthAIDashboard"
        component={HealthAIDashboard}
        options={{
          tabBarStyle: { display: 'none' }
        }}
      />
      <Tab.Screen
        name="CenterDashboardBottomNavigator"
        options={{ tabBarStyle: { display: 'none' } }}
        component={CenterDashboardBottomNavigator}
      />
      <Tab.Screen name="ProfileStack" component={ProfileStack} />
      <Tab.Screen name="FoodLogStack" component={FoodLogStack} />
    </Tab.Navigator>
  );
};

export default MainTabNavigator;
