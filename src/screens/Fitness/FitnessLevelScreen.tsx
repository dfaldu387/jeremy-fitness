import React, { useState } from 'react';
import { Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { AppText, AppView } from '@components/shared';
import { Colors, Fonts } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import FitnessToolsHeader from '@components/custom/FitnessToolsHeader';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';

type FitnessLevel = 'beginner' | 'intermediate' | 'advanced' | null;

export default function FitnessLevelScreen() {
  const { theme, mode } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const [selectedLevel, setSelectedLevel] = useState<FitnessLevel>(null);

  const isDarkMode = mode === 'dark';

  // Theme-aware colors
  const optionTextColor = isDarkMode ? Colors.white : '#1F2937';
  const activeTextColor = isDarkMode ? Colors.white : '#FF0029';

  // Theme-aware gradient colors
  const inactiveGradient: [string, string] = isDarkMode
    ? ['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)']
    : ['#FFFFFF', '#F8FAFC'];
  const activeGradient: [string, string] = isDarkMode
    ? ['rgba(31, 41, 55, 0.80)', 'rgba(17, 24, 39, 0.80)']
    : ['#FFF5F5', '#FFE8EA'];

  const handleLevelSelect = (level: FitnessLevel) => {
    setSelectedLevel(level);
  };

  const handleNext = () => {
    if (selectedLevel) {
      navigation.navigate('WorkoutIntensityScreen');
    }
  };

  const renderOption = (level: FitnessLevel, label: string) => {
    const isSelected = selectedLevel === level;
    return (
      <TouchableOpacity
        key={level}
        onPress={() => handleLevelSelect(level)}
        activeOpacity={0.7}
        style={[
          styles.optionShadowWrapper,
          isSelected && styles.optionShadowActive,
          !isDarkMode && !isSelected && styles.optionLightInactive,
        ]}
      >
        <LinearGradient
          colors={isSelected ? activeGradient : inactiveGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[
            styles.optionCard,
            isSelected && styles.optionCardSelected,
            !isDarkMode && !isSelected && styles.optionCardLightInactive,
          ]}>
          <AppText style={[styles.optionText, { color: isSelected ? activeTextColor : optionTextColor }]}>
            {label}
          </AppText>
        </LinearGradient>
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
          <AppText style={styles.buttonText}>Next</AppText>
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
    backgroundColor: Colors.redbutton,
    paddingVertical: moderateScale(14),
    marginHorizontal: moderateScale(20),
    borderRadius: moderateScale(12),
    width: '55%',
    alignSelf: 'center',
    marginTop: moderateScale(80),
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(16),
    color: Colors.white,
    textAlign: 'center',
  },
});
