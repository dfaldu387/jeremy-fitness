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

export default function MobilityFlowCreatorScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();

  const handleLetsStretch = () => {
    navigation.navigate('MobilityDurationScreen');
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
          Personalized Mobility
        </AppText>
        <AppText style={styles.subtitle}>
          A simple stretch can change your life.
        </AppText>
      </View>

      <View style={styles.contentContainer}>
        <AppText style={[styles.heading, { color: theme.text }]}>
          Ready to loosen up?
        </AppText>

        <AppText style={[styles.description, { color: theme.text }]}>
          First, answer a few questions{'\n'}to help personalize your{'\n'}workout.
        </AppText>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={handleLetsStretch}
          activeOpacity={0.7}
        >
          <AppText style={styles.primaryButtonText}>Let's Stretch!</AppText>
        </TouchableOpacity>
      </View>
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
    letterSpacing:1,
    marginTop: Platform.OS === 'ios' ? moderateScale(10) : moderateScale(0),
  },
  subtitle: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
    textAlign: 'center',
    color: Colors.black6,
    marginTop: moderateScale(4),
     letterSpacing:1
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: moderateScale(20),
    marginTop: moderateScale(0),
    alignItems: 'center',
  },
  heading: {
    fontSize: moderateScale(28),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginTop: moderateScale(60),
  },
  description: {
    fontSize: moderateScale(20),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginBottom: moderateScale(30),
    lineHeight: moderateScale(28),
    paddingTop: moderateScale(10),
  },
  primaryButton: {
    backgroundColor: Colors.redbutton,
    paddingVertical: moderateScale(16),
    borderRadius: moderateScale(12),
    width: '50%',
    marginTop: moderateScale(30),
  },
  primaryButtonText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(16),
    color: Colors.white,
    textAlign: 'center',
  },
});
