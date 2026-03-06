import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity, View, Text, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { AppText, AppView } from '@components/shared';
import { Colors, Fonts } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import FitnessToolsHeader from '@components/custom/FitnessToolsHeader';
import { useNavigation } from '@react-navigation/native';

type FitnessLevel = 'beginner' | 'intermediate' | 'advanced' | null;

export default function StrengthTrainingFitnessLevelScreen() {
  const { theme, mode } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const [selectedLevel, setSelectedLevel] = useState<FitnessLevel>(null);

  const isDarkMode = mode === 'dark';

  // Theme-aware colors
  const optionTextColor = isDarkMode ? Colors.white : '#1F2937';
  const optionBgColor = isDarkMode ? 'rgba(31, 41, 55, 0.80)' : '#FFFFFF';

  const handleLevelSelect = (level: FitnessLevel) => {
    setSelectedLevel(level);
  };

  const handleNext = () => {
    if (selectedLevel) {
      navigation.navigate('WorkoutIntensityScreen', { selectedLevel });
    }
  };

  const renderOption = (level: FitnessLevel, label: string) => {
    const isSelected = selectedLevel === level;
    return (
      <TouchableOpacity
        key={`${level}-${isSelected}`}
        onPress={() => handleLevelSelect(level)}
        activeOpacity={0.7}
        style={[
          styles.optionShadowWrapper,
          !isDarkMode && !isSelected && styles.optionLightInactive,
        ]}
      >
        <View style={[
          styles.optionCard,
          { backgroundColor: optionBgColor },
          isSelected && styles.optionCardSelected,
          !isDarkMode && !isSelected && styles.optionCardLightInactive,
        ]}>
          <View style={styles.optionContent}>
            <Text style={[styles.optionText, { color: optionTextColor }]}>
              {label}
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
      ]}
    >
      <FitnessToolsHeader />
      <AppText style={[styles.title, { color: theme.text }]}>Resistance Training / HIIT</AppText>
      <AppText style={[styles.subtitle]}>A strong future awaits you!</AppText>

      <View style={styles.contentContainer}>
        <AppText style={[styles.questionText, { color: theme.text }]}>
          What's Your
        </AppText>
        <AppText style={[styles.questionText, { color: theme.text }]}>
          Fitness Level?
        </AppText>

        <View style={styles.optionsContainer}>
          {renderOption('beginner', 'Beginner')}
          {renderOption('intermediate', 'Intermediate')}
          {renderOption('advanced', 'Advanced')}
        </View>
        {/* <View style={styles.bottomContainer}> */}
        <TouchableOpacity
          style={[styles.button, !selectedLevel && styles.buttonDisabled]}
          onPress={handleNext}
          disabled={!selectedLevel}
        >
          <View style={styles.nextButton}>
            <AppText style={styles.buttonText}>Next</AppText>
          </View>
        </TouchableOpacity>
        {/* </View> */}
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
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
    textAlign: 'center',
    color: Colors.black6,
    letterSpacing: 1,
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
    // marginBottom: moderateScale(40),
  },
  optionsContainer: {
    gap: moderateScale(16),
    marginTop: moderateScale(30),
  },
  optionShadowWrapper: {
    borderRadius: 14,
  },
  optionShadowActive: {
    shadowColor: '#FF0029',
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 0.99,
    shadowRadius: 30,
    elevation: 16,
  },
  optionLightInactive: {
    shadowColor: '#94A3B8',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },
  optionCard: {
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1.6,
    borderColor: 'transparent',
  },
  optionContent: {
    paddingVertical: moderateScale(16),
    paddingHorizontal: moderateScale(20),
    justifyContent: 'center',
  },
  optionCardSelected: {
    borderWidth: 1.6,
    borderColor: '#FF0029',
    borderRadius: 17,
  },
  optionCardLightInactive: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  optionText: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.SyneSemiBold,
  },
  bottomContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: moderateScale(0),
  },
  button: {
    marginHorizontal: moderateScale(20),
    width: '55%',
    alignSelf: 'center',
    marginTop: moderateScale(80),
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
