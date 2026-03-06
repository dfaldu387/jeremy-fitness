import React, { useState } from 'react';
import { Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { AppText, AppView } from '@components/shared';
import { Colors, Fonts } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import FitnessToolsHeader from '@components/custom/FitnessToolsHeader';
import { useNavigation } from '@react-navigation/native';
import { Female, Male } from '@svgs/index';

type Gender = 'male' | 'female' | null;

export default function MobilityGenderSelectionScreen() {
  const { theme, mode } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const [selectedGender, setSelectedGender] = useState<Gender>(null);

  // Theme-aware colors
  const cardBgColor = mode === 'light' ? '#E5E5E5' : 'rgba(255, 255, 255, 0.05)';
  const textColor = mode === 'light' ? Colors.black : Colors.white;
  const iconColor = mode === 'light' ? '#555555' : Colors.white;

  const handleGenderSelect = (gender: Gender) => {
    setSelectedGender(gender);
  };

  const handleNext = () => {
    if (selectedGender) {
      navigation.navigate('MobilityDurationScreen');
    }
  };

  return (
    <AppView
      style={[
        styles.container,
        { backgroundColor: theme.homeBg, paddingTop: insets.top },
      ]}>
      <FitnessToolsHeader />
      <AppText style={[styles.title, { color: theme.text }]}>Personalized Mobility</AppText>
      <AppText style={[styles.subtitle]}>A simple stretch can change your life.</AppText>

      <View style={styles.contentContainer}>
        <AppText style={[styles.questionText, { color: theme.text }]}>What's Your Gender?</AppText>

        <View
          style={[
            styles.cardWrapper,
            selectedGender === 'male' && styles.cardWrapperSelected,
          ]}
        >
          <TouchableOpacity
            style={[
              styles.optionCard,
              { backgroundColor: cardBgColor },
              selectedGender === 'male' && styles.optionCardSelected,
            ]}
            onPress={() => handleGenderSelect('male')}
            activeOpacity={0.7}>
            <View style={styles.iconWrapper}>
              <Male width={24} height={24} color={iconColor} stroke={iconColor} />
            </View>
            <AppText style={[styles.optionText, { color: textColor }]}>Male</AppText>
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.cardWrapper,
            selectedGender === 'female' && styles.cardWrapperSelected,
          ]}>
          <TouchableOpacity
            style={[
              styles.optionCard,
              { backgroundColor: cardBgColor },
              selectedGender === 'female' && styles.optionCardSelected,
            ]}
            onPress={() => handleGenderSelect('female')}
            activeOpacity={0.7}>
            <View style={styles.iconWrapper}>
              <Female width={24} height={24} color={iconColor} stroke={iconColor} />
            </View>
            <AppText style={[styles.optionText, { color: textColor }]}>Female</AppText>
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.bottomContainer}>
        <TouchableOpacity
          style={[styles.button, !selectedGender && styles.buttonDisabled]}
          onPress={handleNext}
          disabled={!selectedGender}>
          <AppText style={styles.buttonText}>Next</AppText>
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
    fontSize: moderateScale(18),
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
    marginTop: moderateScale(60),
  },
  questionText: {
    fontSize: moderateScale(30),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginBottom: moderateScale(40),
  },
  cardWrapper: {
    marginBottom: moderateScale(16),
    borderRadius: moderateScale(24),
    padding: moderateScale(4),
  },
  cardWrapperSelected: {
    backgroundColor: 'rgba(255, 128, 54, 0.25)',
    borderRadius: moderateScale(24),
  },
  optionCard: {
    borderRadius: moderateScale(20),
    paddingVertical: moderateScale(16),
    paddingHorizontal: moderateScale(20),
    alignItems: 'center',
    justifyContent: 'flex-start',
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  optionCardSelected: {
    borderColor: '#CA3C3D',
  },
  iconWrapper: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionText: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.SyneSemiBold,
    marginLeft: moderateScale(12),
    flex: 1,
  },
  bottomContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: moderateScale(80),
  },
  button: {
    backgroundColor: Colors.red1,
    paddingVertical: moderateScale(14),
    marginHorizontal: moderateScale(20),
    borderRadius: moderateScale(12),
    width: '80%',
    alignSelf: 'center',
    marginBottom: moderateScale(30),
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
