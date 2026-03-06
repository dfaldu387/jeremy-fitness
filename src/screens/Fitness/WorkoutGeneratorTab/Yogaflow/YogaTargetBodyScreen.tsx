import React, { useState } from 'react';
import { Platform, StyleSheet, TouchableOpacity, View, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { AppText, AppView, AppIcons } from '@components/shared';
import AppAlert from '@components/shared/AppAlert';
import { Colors, Fonts, Sizes } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Logo, Bell, MenuNews, MenuCoachingPortal, StartButtonSvgs } from '@svgs/index';
import LinearGradient from 'react-native-linear-gradient';
import FitnessToolsHeader from '@components/custom/FitnessToolsHeader';
import { useGenerateWorkoutFlow } from '@customHooks';

export default function YogaTargetBodyScreen() {
  const { theme, mode } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const gender = route.params?.gender || '';
  const level = route.params?.level || '';
  const duration = route.params?.duration || '';
  const [selectedTargets, setSelectedTargets] = useState<string[]>([]);
  const { generateWorkoutFlow, loading } = useGenerateWorkoutFlow();

  const isDarkMode = mode === 'dark';

  // Theme-aware colors
  const textColor = isDarkMode ? Colors.white : '#1F2937';
  const optionBgColor = isDarkMode ? 'rgba(31, 41, 55, 0.80)' : '#F8FAFC';

  const targetOptions = [
    { value: 'arms', label: 'Arms' },
    { value: 'core', label: 'Core' },
    { value: 'legs', label: 'Legs' },
    { value: 'upperBody', label: 'Upper Body' },
  ];

  const toggleTarget = (target: string) => {
    setSelectedTargets((prev) => {
      if (prev.includes(target)) {
        return prev.filter((t) => t !== target);
      }
      return [...prev, target];
    });
  };

  const handleLetsFlow = () => {
    if (selectedTargets.length > 0) {
      const timeNumber = duration ? parseInt(duration, 10) : 60;

      const payload = {
        workout_type: 'yoga_flow',
        fitness_level: level || 'beginner',
        time: timeNumber,
        target_body_areas: selectedTargets,
      };

      console.log('Yoga Flow Payload:', payload);

      generateWorkoutFlow(payload)
        .then((response: any) => {
          AppAlert.show('Success', 'Workout generated successfully!');
          setTimeout(() => {
            navigation.navigate('YogaExecutionScreen', {
              gender,
              level,
              duration,
              targets: selectedTargets,
              workoutData: response,
            });
          }, 2000);
        })
        .catch((err: any) => {
          AppAlert.show('Error', err?.message || 'Failed to generate yoga flow. Please try again.');
        });
    }
  };

  const handleMenuPress = () => {
    navigation.navigate('HomeMenuDrawer');
  };

  const renderOption = (option: { value: string; label: string }) => {
    const isSelected = selectedTargets.includes(option.value);

    return (
      <TouchableOpacity
        key={option.value}
        style={styles.optionCardWrapper}
        onPress={() => toggleTarget(option.value)}
        activeOpacity={0.7}
      >
        <View
          style={[
            styles.optionCard,
            { backgroundColor: optionBgColor },
            isSelected && { borderWidth: 1.6, borderColor: Colors.red1 },
          ]}
        >
          <AppText
            style={[
              styles.optionText,
              { color: textColor },
            ]}
          >
            {option.label}
          </AppText>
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

      <View style={styles.headerContainer}>
        <AppText style={[styles.title, { color: theme.text }]}>
          Yoga Flow Creator
        </AppText>
        <AppText style={styles.subtitle}>
          Your Personalized Zen Begins Here!
        </AppText>
      </View>

      <View style={styles.contentContainer}>
        <AppText style={[styles.questionText, { color: theme.text }]}>
          Target Body{'\n'}Area?
        </AppText>

        <View style={styles.optionsContainer}>
          <View style={styles.row}>
            {targetOptions.slice(0, 2).map((option) => renderOption(option))}
          </View>
          <View style={styles.row}>
            {targetOptions.slice(2, 4).map((option) => renderOption(option))}
          </View>
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[
            styles.buttonWrapper,
            (selectedTargets.length === 0 || loading) && styles.buttonDisabled,
          ]}
          onPress={handleLetsFlow}
          disabled={selectedTargets.length === 0 || loading}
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(12),
    paddingTop: Sizes.padding3,
  },
  leftIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 1,
  },
  rightIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 1,
  },
  headerIcon: {
    padding: moderateScale(6),
    borderRadius: moderateScale(8),
    marginHorizontal: moderateScale(4),
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    pointerEvents: 'box-none',
  },
  playIcon: {
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: moderateScale(10),
  },
  logoTouch: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: moderateScale(8),
  },
  headerContainer: {
    alignItems: 'center',
    marginTop: moderateScale(0),
  },
  title: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.DrukWideBold,
    textAlign: 'center',
    color: Colors.white,
    marginTop: Platform.OS === 'ios' ? moderateScale(10) : moderateScale(0),
  },
  subtitle: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
    textAlign: 'center',
    color: Colors.black6,
    marginTop: moderateScale(4),
    letterSpacing: 1
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: moderateScale(20),
    marginTop: moderateScale(40),
  },
  questionText: {
    fontSize: moderateScale(30),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginBottom: moderateScale(40),
  },
  optionsContainer: {
    gap: moderateScale(16),
  },
  row: {
    flexDirection: 'row',
    gap: moderateScale(16),
  },
  optionCardWrapper: {
    flex: 1,
    borderRadius: moderateScale(20),
    overflow: 'hidden',
    minHeight: moderateScale(100),
  },
  optionCard: {
    flex: 1,
    borderRadius: moderateScale(20),
    paddingVertical: moderateScale(32),
    paddingHorizontal: moderateScale(24),
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: moderateScale(100),
  },
  optionText: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitSemiBold,
  },
  buttonContainer: {
    paddingBottom: moderateScale(180),
  },
  buttonWrapper: {
    width: '88%',
    alignSelf: 'center',
    marginBottom: moderateScale(30),
    borderRadius: moderateScale(16),
    shadowColor: 'rgba(16, 185, 129, 1)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 6,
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
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(16),
    color: Colors.white,
    textAlign: 'center',
    fontWeight: '700'
  },
});
