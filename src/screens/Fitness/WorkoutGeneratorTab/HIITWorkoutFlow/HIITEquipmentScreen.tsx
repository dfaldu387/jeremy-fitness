import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity, View, Text, Platform, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { AppText, AppView } from '@components/shared';
import AppAlert from '@components/shared/AppAlert';
import { Colors, Fonts } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import FitnessToolsHeader from '@components/custom/FitnessToolsHeader';
import { useNavigation, useRoute } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { StartButtonSvgs } from '@svgs/index';
import { useCreateWorkoutGenerator } from '@customHooks';

const equipmentOptions = [
  { value: 'bodyWeight', label: 'Body Weight' },
  { value: 'bands', label: 'Bands' },
];

export default function HIITEquipmentScreen() {
  const { theme, mode } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const workoutType = route.params?.workoutType || 'hiit';
  const selectedLevel = route.params?.selectedLevel;
  const selectedIntensity = route.params?.selectedIntensity;
  const selectedDuration = route.params?.selectedDuration;
  const selectedMuscles = route.params?.selectedMuscles || [];
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>([]);
  const { createWorkoutGenerator, loading } = useCreateWorkoutGenerator();

  const workoutTypeMap: Record<string, string> = {
    resistance: 'strength_training',
    hiit: 'hiit_workout',
  };

  const isDarkMode = mode === 'dark';

  // Theme-aware colors
  const textColor = isDarkMode ? Colors.white : '#1F2937';
  const optionBgColor = isDarkMode ? 'rgba(31, 41, 55, 0.80)' : '#F8FAFC';

  const toggleEquipment = (equipment: string) => {
    setSelectedEquipment((prev) => {
      if (prev.includes(equipment)) {
        return prev.filter((e) => e !== equipment);
      }
      return [...prev, equipment];
    });
  };

  const handleNext = () => {
    if (selectedEquipment.length > 0) {
      const timeNumber = selectedDuration ? parseInt(selectedDuration.replace('min', ''), 10) : 30;

      const payload = {
        generator_name: 'My Workout',
        workout_type: workoutTypeMap[workoutType] || workoutType,
        fitness_level: selectedLevel || 'beginner',
        workout_intensity: selectedIntensity || 'low',
        time: timeNumber,
        target_body_areas: selectedMuscles,
        equipment: selectedEquipment,
      };

      console.log('HIIT Workout Generator Payload:', payload);

      createWorkoutGenerator(payload)
        .then((response: any) => {
          AppAlert.show('Success', 'Workout generated successfully!');
          setTimeout(() => {
            navigation.navigate('HIITExecutionScreen', {
              ...route.params,
              selectedEquipment,
              workoutData: response,
            });
          }, 2000);
        })
        .catch((err: any) => {
          AppAlert.show('Error', err?.message || 'Failed to generate workout. Please try again.');
        });
    }
  };

  const renderOption = (option: { value: string; label: string }) => {
    const isSelected = selectedEquipment.includes(option.value);
    return (
      <TouchableOpacity
        key={`${option.value}-${isSelected}`}
        style={styles.optionCardWrapper}
        onPress={() => toggleEquipment(option.value)}
        activeOpacity={0.7}
      >
        <View
          style={[
            styles.optionCard,
            { backgroundColor: optionBgColor },
            isSelected && { borderColor: Colors.red1 },
          ]}
        >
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
        <AppText style={[styles.questionText, { color: theme.text }]}>Equipment</AppText>
        <AppText style={[styles.questionText, { color: theme.text }]}>Available</AppText>

        <View style={styles.optionsContainer}>
          <View style={styles.row}>
            {equipmentOptions.slice(0, 1).map((option) => renderOption(option))}
          </View>
          <View style={styles.row}>
            {equipmentOptions.slice(1, 2).map((option) => renderOption(option))}
          </View>
        </View>
         <TouchableOpacity
          style={[
            styles.buttonWrapper,
            (selectedEquipment.length === 0 || loading) && styles.buttonDisabled,
          ]}
          onPress={handleNext}
          disabled={selectedEquipment.length === 0 || loading}
          activeOpacity={0.8}
        >
          <View style={styles.buttonGradientWrapper}>
            <LinearGradient
              colors={['#10B981', '#059669']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFillObject}
            />
            <View style={styles.buttonContent}>
              {loading ? (
                <ActivityIndicator color={Colors.white} size="small" />
              ) : (
                <>
                  <View style={styles.playIcon}>
                    <StartButtonSvgs width={moderateScale(20)} height={moderateScale(20)} />
                  </View>
                  <AppText style={styles.buttonText}>Start Workout</AppText>
                </>
              )}
            </View>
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
    letterSpacing:1
  },
  subtitle: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
    textAlign: 'center',
    color: Colors.black6,
     letterSpacing:1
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
    marginBottom: moderateScale(0),
  },
  optionsContainer: {
    gap: moderateScale(12),
    marginTop: moderateScale(20),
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
  optionCard: {
    borderRadius: moderateScale(16),
    paddingVertical: moderateScale(20),
    paddingHorizontal: moderateScale(16),
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: moderateScale(60),
    borderWidth: 1.6,
    borderColor: 'transparent',
  },
  optionText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.SyneSemiBold,
    textAlign: 'center',
  },
  buttonContainer: {
    paddingBottom: moderateScale(130),
  },
  buttonWrapper: {
    width: '100%',
    alignSelf: 'center',
    marginBottom: moderateScale(30),
    borderRadius: moderateScale(16),
    shadowColor: 'rgba(16, 185, 129, 1)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 6,
    marginTop: moderateScale(70),
  },
  buttonGradientWrapper: {
    borderRadius: moderateScale(16),
    overflow: 'hidden',
  },
  buttonContent: {
    paddingVertical: moderateScale(14),
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  playIcon: {
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: moderateScale(10),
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
