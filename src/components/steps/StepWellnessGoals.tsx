import { StyleSheet, View, TouchableOpacity, ScrollView } from 'react-native';
import React from 'react';
import { AppIcons, AppText } from '../shared';
import { Colors, Fonts } from '../../styles';
import { moderateScale } from 'react-native-size-matters';
import { useTheme } from '../../context/ThemeContext';

interface StepWellnessGoalsProps {
  selectedGoals: string[];
  setSelectedGoals: (goals: string[]) => void;
}

const WELLNESS_OPTIONS = [
  'Build healthier habits',
  'Improve energy levels',
  'Improve fitness',
  'Support mental wellness',
  'Improve nutrition awareness',
  'Improve sleep',
];

const StepWellnessGoals = ({ selectedGoals, setSelectedGoals }: StepWellnessGoalsProps) => {
  const { theme } = useTheme();

  const toggleOption = (option: string) => {
    if (selectedGoals.includes(option)) {
      setSelectedGoals(selectedGoals.filter(item => item !== option));
    } else {
      setSelectedGoals([...selectedGoals, option]);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}>
      <AppText style={[styles.description, { color: Colors.gray5 }]}>
        What would you like to focus on?
      </AppText>

      <View style={styles.optionsContainer}>
        {WELLNESS_OPTIONS.map((option, index) => {
          const isSelected = selectedGoals.includes(option);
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

export default StepWellnessGoals;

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
