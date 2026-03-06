import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { AppText, AppView } from '@components/shared';
import { Colors, Fonts } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import { useNavigation } from '@react-navigation/native';
import {
  StrengthTraining,
  Hiitworkout,
  Yogaflow,
  Mobilitysvg,
} from '@svgs/index';
import MentalHealthHeaderBar from '@components/custom/MentalHealthHeaderBar';

type WorkoutType = 'strength' | 'hiit' | 'yoga' | 'mobility' | null;

const workoutOptions = [
  {
    id: 'strength' as WorkoutType,
    label: 'Strength Training',
    Icon: StrengthTraining,
    screen: 'StrengthTrainingScreen',
    params: undefined,
  },
  {
    id: 'hiit' as WorkoutType,
    label: 'HIIT Workout',
    Icon: Hiitworkout,
    screen: 'HIITWorkoutScreen',
    params: undefined,
  },
  {
    id: 'yoga' as WorkoutType,
    label: 'Yoga Flow',
    Icon: Yogaflow,
    screen: 'YogaFlowCreatorScreen',
    params: undefined,
  },
  {
    id: 'mobility' as WorkoutType,
    label: 'Mobility / Stretching',
    Icon: Mobilitysvg,
    screen: 'MobilityFlowCreatorScreen',
    params: undefined,
  },
];

export default function WorkoutScreen() {
  const { theme, mode } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const [selectedType, setSelectedType] = useState<WorkoutType>(null);

  const isDarkMode = mode === 'dark';

  // Theme-aware colors for buttons
  const buttonTextColor = isDarkMode ? Colors.white : '#1F2937';
  const iconColor = isDarkMode ? Colors.white : '#374151';

  // Theme-aware background colors
  const inactiveBgColor = isDarkMode ? 'rgba(31, 41, 55, 0.80)' : '#FFFFFF';

  const handlePress = (option: (typeof workoutOptions)[0]) => {
    setSelectedType(option.id);
    if (option.params) {
      navigation.navigate(option.screen, option.params);
    } else {
      navigation.navigate(option.screen);
    }
  };

  const handleMenuPress = () => {
    navigation.navigate('ExerciseHistoryScreen');
  };

  return (
    <AppView
      style={[
        styles.container,
        { backgroundColor: theme.homeBg, paddingTop: insets.top },
      ]}
    >
      <MentalHealthHeaderBar onMenuPress={handleMenuPress} />
      <AppText style={[styles.title, { color: theme.text }]}>
        Exercise Generator
      </AppText>
      <View style={styles.introContainer}>
        <AppText style={styles.startText}>Let's get started</AppText>
        <AppText style={[styles.startTexttwo, styles.descriptionText]}>
          First, answer a few questions to help personalize your workout.{' '}
        </AppText>
      </View>
      <View style={styles.buttonsContainer}>
        {workoutOptions.map(option => {
          const isActive = selectedType === option.id;
          const IconComponent = option.Icon;
          return (
            <TouchableOpacity
              key={option.id}
              onPress={() => handlePress(option)}
              activeOpacity={0.7}
              style={styles.buttonWrapper}
            >
              {isActive ? (
                <View style={styles.buttonActiveWrapper}>
                  <View style={styles.buttonContent}>
                    <View style={styles.iconContainer}>
                      <IconComponent
                        width={moderateScale(24)}
                        height={moderateScale(24)}
                        color={Colors.white}
                        stroke={Colors.white}
                      />
                    </View>
                    <AppText
                      style={[styles.buttonText, { color: Colors.white }]}
                    >
                      {option.label}
                    </AppText>
                  </View>
                </View>
              ) : (
                <View
                  style={[
                    styles.buttonInactiveWrapper,
                    { backgroundColor: inactiveBgColor },
                    !isDarkMode && styles.lightInactiveButton,
                    !isDarkMode && styles.buttonWrapperLightInactive,
                  ]}
                >
                  <View style={styles.buttonContent}>
                    <View style={styles.iconContainer}>
                      <IconComponent
                        width={moderateScale(24)}
                        height={moderateScale(24)}
                        color={iconColor}
                        stroke={iconColor}
                      />
                    </View>
                    <AppText
                      style={[styles.buttonText, { color: buttonTextColor }]}
                    >
                      {option.label}
                    </AppText>
                  </View>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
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
    marginBottom: moderateScale(20),
  },
  startText: {
    fontSize: moderateScale(28),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
  },
  startTexttwo: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
  },
  introContainer: {
    alignItems: 'center',
    padding: moderateScale(20),
  },
  descriptionText: {
    fontSize: moderateScale(12),
    width: '96%',
    marginTop: moderateScale(10),
  },
  buttonsContainer: {
    marginTop: moderateScale(60),
    gap: moderateScale(15),
    paddingHorizontal: moderateScale(20),
  },
  buttonWrapper: {
    borderRadius: 14,
  },
  buttonWrapperLightInactive: {
    shadowColor: '#94A3B8',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
    backgroundColor: '#FFFFFF',
  },
  buttonActiveWrapper: {
    borderRadius: 14,
    backgroundColor: '#C41230',
    shadowColor: '#FF0029',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 10,
  },
  buttonInactiveWrapper: {
    borderRadius: 14,
  },
  buttonContent: {
    paddingVertical: moderateScale(14),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    position: 'absolute',
    left: moderateScale(20),
  },
  buttonText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(16),
    textAlign: 'center',
  },
  lightInactiveButton: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
});
