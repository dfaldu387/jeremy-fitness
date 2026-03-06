import React, { useState, useMemo } from 'react';
import { StyleSheet, TouchableOpacity, View, Text, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { AppText, AppView } from '@components/shared';
import { Colors, Fonts } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import FitnessToolsHeader from '@components/custom/FitnessToolsHeader';
import { useNavigation, useRoute } from '@react-navigation/native';

export default function TargetMusclesScreen() {
  const { theme, mode } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const workoutType = route.params?.workoutType || 'resistance';
  const selectedLevel = route.params?.selectedLevel;
  const selectedIntensity = route.params?.selectedIntensity;
  const selectedDuration = route.params?.selectedDuration;
  const [selectedMuscles, setSelectedMuscles] = useState<string[]>([]);

  const isDarkMode = mode === 'dark';

  // Theme-aware colors
  const textColor = isDarkMode ? Colors.white : '#1F2937';
  const optionBgColor = isDarkMode ? 'rgba(31, 41, 55, 0.80)' : '#F8FAFC';

  const muscleOptions = useMemo(() => {
    if (workoutType === 'hiit') {
      return [
        { value: 'upperBody', label: 'Upper Body' },
        { value: 'lowerBody', label: 'Lower Body' },
        { value: 'core', label: 'Core' },
        { value: 'booty', label: 'Booty' },
        { value: 'fullBody', label: 'Full Body' },
      ];
    }
    return [
      { value: 'upperBody', label: 'Upper Body' },
      { value: 'lowerBody', label: 'Lower Body' },
      { value: 'chest', label: 'Chest' },
      { value: 'back', label: 'Back' },
      { value: 'legs', label: 'Legs' },
      { value: 'arms', label: 'Arms' },
      { value: 'shoulder', label: 'Shoulder' },
      { value: 'core', label: 'Core' },
    ];
  }, [workoutType]);

  const toggleMuscle = (muscle: string) => {
    setSelectedMuscles((prev) => {
      if (prev.includes(muscle)) {
        return prev.filter((m) => m !== muscle);
      }
      return [...prev, muscle];
    });
  };

  const handleNext = () => {
    if (selectedMuscles.length > 0) {
      navigation.navigate('EquipmentAvailableScreen', {
        workoutType,
        selectedLevel,
        selectedIntensity,
        selectedDuration,
        selectedMuscles,
      });
    }
  };

  const renderOption = (option: { value: string; label: string }) => {
    const isSelected = selectedMuscles.includes(option.value);
    return (
      <TouchableOpacity
        key={`${option.value}-${isSelected}`}
        style={styles.optionCardWrapper}
        onPress={() => toggleMuscle(option.value)}
        activeOpacity={0.7}
      >
        <View style={[
          styles.optionCard,
          { backgroundColor: optionBgColor },
          isSelected && { borderColor: Colors.red1 },
        ]}>
          <View style={styles.optionContent}>
            <Text
              style={[
                styles.optionText,
                { color: textColor },
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {option.label}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <AppView
      style={[
        styles.container,
        { backgroundColor: theme.homeBg, paddingTop: insets.top },
      ]}>
      <FitnessToolsHeader />
      <AppText style={[styles.title, { color: theme.text }]}>Resistance Training / HIIT</AppText>
      <AppText style={[styles.subtitle]}>A strong future awaits you!</AppText>

      <View style={styles.contentContainer}>
        <AppText style={[styles.questionText, { color: theme.text }]}>Target Muscles Groups?</AppText>
        <AppText style={[styles.subtitleText, { color: theme.text }]}>(select all that apply)</AppText>

        <View style={styles.optionsContainer}>
          {workoutType === 'resistance' ? (
            <>
              <View style={styles.row}>
                {muscleOptions.slice(0, 2).map((option) => renderOption(option))}
              </View>
              <View style={styles.row}>
                {muscleOptions.slice(2, 5).map((option) => renderOption(option))}
              </View>
              <View style={styles.row}>
                {muscleOptions.slice(5, 8).map((option) => renderOption(option))}
              </View>
            </>
          ) : (
            <>
              <View style={styles.row}>
                {muscleOptions.slice(0, 2).map((option) => renderOption(option))}
              </View>
              <View style={styles.row}>
                {muscleOptions.slice(2, 4).map((option) => renderOption(option))}
              </View>
              <View style={styles.row}>
                {muscleOptions.slice(4, 5).map((option) => renderOption(option))}
              </View>
            </>
          )}
        </View>
         <TouchableOpacity
          style={[
            styles.button,
            selectedMuscles.length === 0 && styles.buttonDisabled,
          ]}
          onPress={handleNext}
          disabled={selectedMuscles.length === 0}
        >
          <View style={styles.nextButton}>
            <AppText style={styles.buttonText}>Next</AppText>
          </View>
        </TouchableOpacity>
      </View>

    </AppView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  title: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.DrukWideBold,
    textAlign: 'center',
    marginTop: Platform.OS === 'ios' ? moderateScale(10) : moderateScale(0),
  },
  subtitle: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
    textAlign: 'center',
    color: Colors.black6,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: moderateScale(20),
    marginTop: moderateScale(30),
  },
  questionText: {
    fontSize: moderateScale(30),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginBottom: moderateScale(8),
  },
  subtitleText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitSemiBold,
    textAlign: 'center',
    color: Colors.white,
    marginBottom: moderateScale(30),
  },
  optionsContainer: {
    gap: moderateScale(12),
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: moderateScale(12),
    flexWrap: 'wrap',
  },
  optionCardWrapper: {
    flex: 1,
    minWidth: moderateScale(100),
    borderRadius: moderateScale(16),
  },
  optionCardSelected: {
    shadowColor: Colors.redbutton,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
  optionCard: {
    borderRadius: moderateScale(16),
    overflow: 'hidden',
    borderWidth: 1.6,
    borderColor: 'transparent',
  },
  optionContent: {
    paddingVertical: moderateScale(20),
    paddingHorizontal: moderateScale(16),
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: moderateScale(60),
  },
  optionText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.SyneSemiBold,
    textAlign: 'center',
  },
  buttonContainer: {
    paddingBottom: moderateScale(80),
  },
  button: {
    marginHorizontal: moderateScale(20),
    width: '55%',
    alignSelf: 'center',
    marginTop: moderateScale(60),
  },
  buttonGradientWrapper: {
    borderRadius: moderateScale(12),
    overflow: 'hidden',
  },
  buttonContent: {
    paddingVertical: moderateScale(14),
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  nextButton: {
    backgroundColor: Colors.red1,
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(14),
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(16),
    color: Colors.white,
    textAlign: 'center',
  },
});
