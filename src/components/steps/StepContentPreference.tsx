import { StyleSheet, View, TouchableOpacity, ScrollView } from 'react-native';
import React from 'react';
import { AppIcons, AppText } from '../shared';
import { Colors, Fonts } from '../../styles';
import { moderateScale } from 'react-native-size-matters';
import { useTheme } from '../../context/ThemeContext';

interface StepContentPreferenceProps {
  selectedPreferences: string[];
  setSelectedPreferences: (preferences: string[]) => void;
}

const PREFERENCE_OPTIONS = [
  'Short tips',
  'Step-by-step plans',
  'Visual guides',
  'Audio / voice',
  'Mixed',
];

const StepContentPreference = ({ selectedPreferences, setSelectedPreferences }: StepContentPreferenceProps) => {
  const { theme } = useTheme();

  const toggleOption = (option: string) => {
    if (selectedPreferences.includes(option)) {
      setSelectedPreferences(selectedPreferences.filter(item => item !== option));
    } else {
      setSelectedPreferences([...selectedPreferences, option]);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}>
      <AppText style={[styles.description, { color: Colors.gray5 }]}>
        How would you like to receive wellness guidance?
      </AppText>

      <View style={styles.optionsContainer}>
        {PREFERENCE_OPTIONS.map((option, index) => {
          const isSelected = selectedPreferences.includes(option);
          return (
            <TouchableOpacity
              key={index}
              style={[
                styles.optionItem,
                {
                  backgroundColor: theme.level2,
                  borderColor: isSelected ? Colors.redFF0029 : theme.level5,
                }
              ]}
              onPress={() => toggleOption(option)}
              activeOpacity={0.7}>
              <AppIcons
                type={'MaterialCommunityIcons'}
                color={isSelected ? Colors.redFF0029 : theme.text1}
                size={24}
                name={isSelected
                  ? 'check-circle-outline' : 'close-circle-outline'}
              />
              <AppText style={[styles.optionText, { color: isSelected ? theme.text : theme.text1 }]}>
                {option}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>
    </ScrollView>
  );
};

export default StepContentPreference;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    alignItems: 'center',
    paddingBottom: moderateScale(20),
  },
  description: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.RobotoRegular,
    textAlign: 'center',
    marginBottom: moderateScale(20),
  },
  optionsContainer: {
    width: '100%',
    gap: moderateScale(12),
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(16),
    borderRadius: moderateScale(30),
    borderWidth: 1,
  },
  optionText: {
    flex: 1,
    fontSize: moderateScale(18),
    fontFamily: Fonts.RobotoRegular,
    paddingLeft: moderateScale(10),
  },
});
