import React, { useState } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  ScrollView,
  View,
  TouchableOpacity,
} from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { moderateScale } from 'react-native-size-matters';
import { Colors, Fonts } from '@styles';
import { AppText, AppView } from '@components/shared';
import { CommonHeaderNewsContents } from '@components/custom';
import ChartCard from '@components/custom/ChartCard';

const chartDataConfig = [
  {
    id: 1,
    title: 'Weight (lb)',
    currentValue: '187.0',
    changeValue: '187.0',
    unit: 'lb',
    data: [180, 182, 188, 183, 185, 184, 187],
  },
  {
    id: 2,
    title: 'BMI',
    currentValue: '24.8',
    changeValue: '0.1',
    unit: '',
    data: [24, 24.2, 24.8, 24.3, 24.5, 24.4, 24.8],
  },
  {
    id: 3,
    title: 'Body Fat (%)',
    currentValue: '15.7',
    changeValue: '0.0',
    unit: '%',
    data: [15, 15.5, 16, 15.3, 15.7, 15.5, 15.7],
  },
  {
    id: 4,
    title: 'Body Water (%)',
    currentValue: '61.8',
    changeValue: '0.0',
    unit: '%',
    data: [60, 61, 62, 61.5, 61.8, 61.2, 61.8],
  },
  {
    id: 5,
    title: 'Skeletal Muscle (%)',
    currentValue: '48.4',
    changeValue: '0.1',
    unit: '%',
    data: [47, 48, 49, 48.2, 48.4, 48.1, 48.4],
  },
  {
    id: 6,
    title: 'BMR (Kcal)',
    currentValue: '1914',
    changeValue: '7',
    unit: 'Kcal',
    data: [1900, 1905, 1920, 1908, 1914, 1910, 1914],
  },
  {
    id: 7,
    title: 'Fat-Free Body Weight (lb)',
    currentValue: '157.6',
    changeValue: '0.4',
    unit: 'lb',
    data: [155, 156, 158, 157, 157.6, 157.2, 157.6],
  },
  {
    id: 8,
    title: 'Protein (%)',
    currentValue: '18.5',
    changeValue: '0.1',
    unit: '%',
    data: [18, 18.2, 18.8, 18.3, 18.5, 18.4, 18.5],
  },
  {
    id: 9,
    title: 'Subcutaneous Fat (%)',
    currentValue: '11.3',
    changeValue: '0.0',
    unit: '%',
    data: [11, 11.1, 11.5, 11.2, 11.3, 11.2, 11.3],
  },
  {
    id: 10,
    title: 'Muscle Mass (lb)',
    currentValue: '147.0',
    changeValue: '0.4',
    unit: 'lb',
    data: [145, 146, 148, 146.5, 147, 146.8, 147],
  },
  {
    id: 11,
    title: 'Cardiac Index (L/Min/M2)',
    currentValue: '2.2',
    changeValue: '2.1',
    unit: '',
    data: [2.0, 2.1, 2.3, 2.1, 2.2, 2.15, 2.2],
  },
  {
    id: 12,
    title: 'Visceral Fat',
    currentValue: '4.0',
    changeValue: '0',
    unit: '',
    data: [3.8, 3.9, 4.2, 4.0, 4.0, 3.9, 4.0],
  },
  {
    id: 13,
    title: 'Bone Mass (lb)',
    currentValue: '6.4',
    changeValue: '0.0',
    unit: 'lb',
    data: [6.2, 6.3, 6.5, 6.3, 6.4, 6.35, 6.4],
  },
  {
    id: 14,
    title: 'Body Age',
    currentValue: '28',
    changeValue: '0',
    unit: 'years',
    data: [27, 28, 29, 28, 28, 28, 28],
  },
];

export default function ChartScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [selectedTab, setSelectedTab] = useState('Recent');

  const tabs = ['Recent', 'Week', 'Month', 'Year'];

  return (
    <AppView
      style={[
        styles.container,
        { backgroundColor: theme.homeBg, paddingTop: insets.top },
      ]}>
      <SafeAreaView style={[styles.container, { backgroundColor: theme.appBackground1 }]}>
        <CommonHeaderNewsContents type="smartScale" />
        <AppText style={styles.title}>Charts</AppText>

        <View style={[styles.tabsContainer, { backgroundColor: theme.appBackground8 }]}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[
                styles.tab,
                selectedTab === tab && styles.activeTab,
                selectedTab === tab && { backgroundColor: Colors.red1 },
              ]}
              onPress={() => setSelectedTab(tab)}>
              <AppText
                style={[
                  styles.tabText,
                  { color: selectedTab === tab ? Colors.white : theme.text },
                ]}>
                {tab}
              </AppText>
            </TouchableOpacity>
          ))}
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 100 },
          ]}
        >
          {chartDataConfig.map((chart) => (
            <ChartCard
              key={chart.id}
              title={chart.title}
              currentValue={chart.currentValue}
              changeValue={chart.changeValue}
              unit={chart.unit}
              data={chart.data}
            />
          ))}
        </ScrollView>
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
  tabsContainer: {
    flexDirection: 'row',
    marginHorizontal: moderateScale(20),
    borderRadius: moderateScale(12),
    padding: moderateScale(4),
    marginBottom: moderateScale(16),
  },
  tab: {
    flex: 1,
    paddingVertical: moderateScale(10),
    borderRadius: moderateScale(10),
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: Colors.red1,
  },
  tabText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitSemiBold,
  },
  scrollContent: {
    paddingHorizontal: moderateScale(20),
  },
});