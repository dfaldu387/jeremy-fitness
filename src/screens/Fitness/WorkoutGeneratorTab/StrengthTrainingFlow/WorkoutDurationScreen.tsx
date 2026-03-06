import React, { useState, useMemo } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View, Text, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { AppText, AppView } from '@components/shared';
import { Colors, Fonts } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import FitnessToolsHeader from '@components/custom/FitnessToolsHeader';
import { useNavigation, useRoute } from '@react-navigation/native';

type DurationType = string | null;

export default function WorkoutDurationScreen() {
  const { theme, mode } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const workoutType = route.params?.workoutType || 'resistance';
  const selectedLevel = route.params?.selectedLevel;
  const selectedIntensity = route.params?.selectedIntensity;
  const [selectedDuration, setSelectedDuration] = useState<DurationType>(null);

  // Theme-aware colors
  const unselectedTextColor = mode === 'light' ? '#AAAAAA' : Colors.gray8;
  const selectedTextColor = mode === 'light' ? Colors.red1 : Colors.white;

  const durationOptions = useMemo(() => {
    return [
      { value: '30min', label: '30 min' },
      { value: '45min', label: '45 min' },
      { value: '60min', label: '60 min' },
    ];
  }, []);

  const handleDurationSelect = (duration: DurationType) => {
    setSelectedDuration(duration);
  };

  const handleNext = () => {
    if (selectedDuration) {
      navigation.navigate('TargetMusclesScreen', {
        workoutType,
        selectedLevel,
        selectedIntensity,
        selectedDuration,
      });
    }
  };

  const renderOption = (duration: DurationType, label: string) => {
    const isSelected = selectedDuration === duration;
    return (
      <View
        key={`${duration}-${isSelected}`}
        style={[
          styles.cardWrapper,
          isSelected && styles.cardWrapperSelected,
        ]}
      >
        <TouchableOpacity
          style={[
            styles.optionCard,
            isSelected && styles.optionCardSelected,
            isSelected && mode === 'dark' && {
              shadowOffset: { width: 1, height: 1 },
              shadowOpacity: 0.99,
              shadowRadius: 30,
              elevation: 16,
            },
          ]}
          onPress={() => handleDurationSelect(duration)}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.optionText,
              {
                fontSize: isSelected ? moderateScale(46) : moderateScale(40),
                color: isSelected ? selectedTextColor : unselectedTextColor,
              },
            ]}
          >
            {label}
          </Text>
        </TouchableOpacity>
      </View>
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
          Desired Durations for Today's Workout?
        </AppText>

        <View style={styles.scrollContainer}>
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.optionsContainer}
            showsVerticalScrollIndicator={false}
            snapToInterval={moderateScale(90)}
            decelerationRate="fast"
          >
            {durationOptions.map((option) => renderOption(option.value, option.label))}
          </ScrollView>
        </View>
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, !selectedDuration && styles.buttonDisabled]}
            onPress={handleNext}
            disabled={!selectedDuration}
          >
            <AppText style={styles.buttonText}>Next</AppText>
          </TouchableOpacity>
        </View>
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
    letterSpacing:1,
  },
  subtitle: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
    textAlign: 'center',
    color: Colors.black6,
     letterSpacing:1,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: moderateScale(20),
    marginTop: moderateScale(30),
  },
  questionText: {
    fontSize: moderateScale(28),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginBottom: moderateScale(20),
  },
  scrollContainer: {
    height: moderateScale(250),
    overflow: 'hidden',
  },
  scrollView: {
    flex: 1,
  },
  buttonContainer: {
    paddingBottom: moderateScale(0),
  },
  optionsContainer: {
    alignItems: 'center',
    paddingVertical: moderateScale(10),
  },
  cardWrapper: {
    borderRadius: moderateScale(24),
    padding: moderateScale(4),
    alignSelf: 'center',
  },
  cardWrapperSelected: {
    borderRadius: moderateScale(24),
  },
  optionCard: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    paddingVertical: moderateScale(8),
    paddingHorizontal: moderateScale(16),
    borderWidth: 1.6,
    borderColor: 'transparent',
  },
  optionCardSelected: {
    borderRadius: moderateScale(20),
    width: moderateScale(220),
    height: moderateScale(81),
    borderWidth: 1.6,
    borderColor: '#FF0029',
    backgroundColor: 'transparent',
  },
  optionText: {
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
  },
  button: {
    backgroundColor: Colors.redbutton,
    paddingVertical: moderateScale(14),
    marginHorizontal: moderateScale(20),
    borderRadius: moderateScale(12),
    width: '55%',
    alignSelf: 'center',
    marginTop: moderateScale(60),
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
