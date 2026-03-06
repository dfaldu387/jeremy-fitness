import React, { useState, useMemo } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, AppView } from '@components/shared';
import { Colors } from '@styles';
import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import { useTheme } from '@context/ThemeContext';

interface Props {
  children: React.ReactNode;
  initialTab?: number;
}

export const MealPlanningWrapper = ({ children, initialTab = 0 }: Props) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [selectedTab, setSelectedTab] = useState(initialTab);

  const tabScreens = useMemo(
    () => ({
      0: 'calendar',
      1: 'planner',
    }),
    []
  );

  return (
    <AppView style={[styles.container, { paddingTop: insets.top }]}>
      <CommonHeaderNewsContents type={'calories'} />
      <AppText style={[styles.title, { color: theme.text }]}>Meal Planning</AppText>

      <View style={[styles.tabContainer, { backgroundColor: theme.appBackground3 }]}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 0 && styles.activeTab]}
          onPress={() => setSelectedTab(0)}>
          <AppText style={[styles.tabText, { color: theme.text }]}>Meal Calendar</AppText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 1 && styles.activeTab]}
          onPress={() => setSelectedTab(1)}>
          <AppText style={[styles.tabText, { color: theme.text }]}>Meal Planner</AppText>
        </TouchableOpacity>
      </View>
      <View style={styles.flexOne}>{children}</View>
    </AppView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginVertical: 12 },
  tabContainer: {
    flexDirection: 'row',
    borderRadius: 12,
    marginHorizontal: 16,
    overflow: 'hidden',
    marginBottom: 10,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: Colors.red1,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  flexOne: {
    flex: 1,
  },
});
