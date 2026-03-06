import React, { useState } from 'react';
import {
  SafeAreaView,
  StyleSheet,
} from 'react-native';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { useTheme } from '@context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { moderateScale } from 'react-native-size-matters';
import { Colors, Fonts } from '@styles';
import { AppText, AppView } from '@components/shared';
import { CommonHeaderNewsContents } from '@components/custom';
import BodyMetricsScreen from './BodyMetricsScreen';
import HeartRateScreen from './HeartRateScreen';

const Tab = createMaterialTopTabNavigator();

export default function WeightEntryScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [tabTitle, setTabTitle] = useState('S11 Smart Scale');

  return (
    <AppView
      style={[
        styles.container,
        { backgroundColor: theme.homeBg, paddingTop: insets.top },
      ]}
    >
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme.appBackground1 }]}
      >
        <CommonHeaderNewsContents type="smartScale" />
        <AppText style={styles.title}>{tabTitle}</AppText>

        <Tab.Navigator
          screenOptions={{
            tabBarStyle: {
              backgroundColor: theme.appBackground5,
              borderRadius: moderateScale(8),
              marginHorizontal: moderateScale(20),
              marginBottom: moderateScale(10),
            },
            tabBarLabelStyle: {
              fontFamily: Fonts.OutfitSemiBold,
              fontSize: moderateScale(14),
              textTransform: 'none',
            },
            tabBarActiveTintColor: Colors.white,
            tabBarInactiveTintColor: theme.text,
            tabBarIndicatorStyle: {
              backgroundColor: Colors.red1,
              height: '100%',
              borderRadius: moderateScale(8),
            },
          }}
          screenListeners={{
            state: (e) => {
              const index = e.data.state.index;
              const routeName = e.data.state.routeNames[index];
              if (routeName === 'Body Metrics') {
                setTabTitle('S11 Smart Scale');
              } else if (routeName === 'Heart Rate') {
                setTabTitle('Heart Rate Measurement');
              }
            },
          }}
        >
          <Tab.Screen name="Body Metrics" component={BodyMetricsScreen} />
          <Tab.Screen name="Heart Rate" component={HeartRateScreen} />
        </Tab.Navigator>
      </SafeAreaView>
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.DrukWideBold,
    textAlign: 'center',
    marginVertical: moderateScale(20),
  },
});
