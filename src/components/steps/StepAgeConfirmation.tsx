import { StyleSheet, View, TouchableOpacity } from 'react-native';
import React, { useState } from 'react';
import { AppText } from '../shared';
import { Colors, Fonts } from '../../styles';
import { moderateScale } from 'react-native-size-matters';
import { useTheme } from '../../context/ThemeContext';
import DatePicker from 'react-native-date-picker';
import { COMMON_STRINGS } from '@constants/strings';

interface StepAgeConfirmationProps {
  date: Date;
  setDate: (date: Date) => void;
}

type TabType = 'Year' | 'Month' | 'Day';

const StepAgeConfirmation = ({ date, setDate }: StepAgeConfirmationProps) => {
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState<TabType>('Year');

  const tabs: TabType[] = ['Day', 'Month', 'Year'];

  return (
    <View style={styles.container}>
      <AppText style={[styles.description, { color: Colors.gray5 }]}>
        {COMMON_STRINGS.DATE_OF_BIRTH_HELP}
      </AppText>

      <View style={styles.tabContainer}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tabButton, { backgroundColor: theme.level1 }]}
            onPress={() => setActiveTab(tab)}
            activeOpacity={0.7}>
            <AppText style={[styles.tabText, { color: theme.text1 }]}>
              {tab}
            </AppText>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.datePickerContainer}>
        <DatePicker
          mode="date"
          date={date}
          onDateChange={setDate}
          maximumDate={new Date()}
        />
      </View>
    </View>
  );
};

export default StepAgeConfirmation;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  description: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.RobotoRegular,
    textAlign: 'center',
    marginBottom: moderateScale(25),
    paddingHorizontal: moderateScale(10),
  },
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: moderateScale(10),
    marginBottom: moderateScale(20),
  },
  tabButton: {
    paddingVertical: moderateScale(8),
    paddingHorizontal: moderateScale(20),
    borderRadius: moderateScale(20),
  },
  tabText: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.RobotoRegular,
  },
  datePickerContainer: {
    alignItems: 'center',
  },
});
