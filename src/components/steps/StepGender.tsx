import { StyleSheet, View, TouchableOpacity } from 'react-native';
import React from 'react';
import { AppIcons, AppText } from '../shared';
import { Colors, Fonts } from '../../styles';
import { moderateScale } from 'react-native-size-matters';
import { useTheme } from '../../context/ThemeContext';

interface StepGenderProps {
  gender: string;
  setGender: (gender: string) => void;
}

const GENDER_OPTIONS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'non-binary', label: 'Non-binary' },
  { value: 'prefer-not-to-say', label: 'Prefer not to say' },
];

const StepGender = ({ gender, setGender }: StepGenderProps) => {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <AppText style={[styles.description, { color: Colors.gray5 }]}>
        Your gender helps us personalize general wellness insights and content.
      </AppText>

      <View style={styles.optionsContainer}>
        {GENDER_OPTIONS.map((option, index) => {
          const isSelected = gender === option.value;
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
              onPress={() => setGender(option.value)}
              activeOpacity={0.7}>
              <AppIcons
                type={'MaterialCommunityIcons'}
                color={isSelected ? Colors.redFF0029 : theme.text1}
                size={24}
                name={isSelected
                  ? 'check-circle-outline' : 'close-circle-outline'}
              />
              <AppText style={[styles.optionText, { color: isSelected ? theme.text : theme.text1 }]}>
                {option.label}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

export default StepGender;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  description: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.RobotoRegular,
    textAlign: 'center',
    marginBottom: moderateScale(20),
    paddingHorizontal: moderateScale(10),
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
