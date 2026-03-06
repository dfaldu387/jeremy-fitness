import React from 'react';
import {
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { AppText, AppView } from '@components/shared';
import { Colors, Fonts } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import FitnessToolsHeader from '@components/custom/FitnessToolsHeader';
import { useNavigation } from '@react-navigation/native';

export default function HIITWorkoutScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();

  return (
    <AppView
      style={[
        styles.container,
        { backgroundColor: theme.homeBg, paddingTop: insets.top },
      ]}
    >
      <FitnessToolsHeader />
      <AppText style={[styles.title]}>Resistance Training / HIIT</AppText>
      <AppText style={[styles.subtitle]}>A strong future awaits you!</AppText>
      <View style={styles.introContainer}>
        <AppText style={styles.startText}>Let's get started</AppText>
        <AppText style={[styles.startText, styles.descriptionText]}>
          First, answer a few questions to help personalize your workout.{' '}
        </AppText>
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('HIITFitnessLevelScreen', { workoutType: 'hiit' })}
        >
          <View style={styles.nextButton}>
            <AppText style={styles.buttonText}>Let's Go!</AppText>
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
    letterSpacing: 1
  },
  subtitle: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
    textAlign: 'center',
    color: Colors.black6,
    letterSpacing: 1
  },
  startText: {
    fontSize: moderateScale(28),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
  },
  introContainer: {
    alignItems: 'center',
    padding: moderateScale(20),
    justifyContent: 'center',
    marginTop: moderateScale(40),
  },
  descriptionText: {
    fontSize: moderateScale(20),
    width: '96%',
    marginTop: moderateScale(10),
  },
  button: {
    marginHorizontal: moderateScale(20),
    width: '55%',
    alignSelf: 'center',
    marginTop: moderateScale(70),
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
