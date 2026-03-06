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
import { useNavigation } from '@react-navigation/native';
import FitnessToolsHeader from '@components/custom/FitnessToolsHeader';

export default function YogaFlowCreatorScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();

  const handleLetsFlow = () => {
    navigation.navigate('YogaLevelScreen');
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
        <AppText style={[styles.heading, { color: theme.text }]}>
          Want a randomized{'\n'}flow?
        </AppText>

        <AppText style={[styles.description, { color: theme.text }]}>
          First, answer a few questions{'\n'}to help personalize your{'\n'}workout.
        </AppText>

        <TouchableOpacity
          style={styles.button}
          onPress={handleLetsFlow}
          activeOpacity={0.7}
        >
          <View style={styles.nextButton}>
            <AppText style={styles.primaryButtonText}>Let's Flow!</AppText>
          </View>
        </TouchableOpacity>
        {/* 
        <AppText style={[styles.orText, { color: theme.text }]}>
          Or choose a professionally created yoga flows!
        </AppText> */}

        {/* <TouchableOpacity
          style={[styles.secondaryButton, { backgroundColor: secondaryBtnBg }]}
          onPress={handleProfessionalFlows}
          activeOpacity={0.7}
        >
          <AppText style={[styles.secondaryButtonText, { color: secondaryBtnText }]}>Take me there</AppText>
        </TouchableOpacity> */}
      </View>
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  button: {
    marginHorizontal: moderateScale(20),
    width: '55%',
    alignSelf: 'center',
    marginTop: moderateScale(10),
    borderRadius: moderateScale(12),
    overflow: 'hidden',
  },
  nextButton: {
    backgroundColor: Colors.red1,
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(14),
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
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
    marginTop: moderateScale(80),
    alignItems: 'center',
  },
  heading: {
    fontSize: moderateScale(28),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
  },
  description: {
    fontSize: moderateScale(20),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginBottom: moderateScale(30),
    lineHeight: moderateScale(23),
    marginTop: moderateScale(10),
  },
  primaryButtonText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(16),
    color: Colors.white,
    textAlign: 'center',
  },
});
