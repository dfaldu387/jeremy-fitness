import React, { useState } from 'react';
import { Platform, StyleSheet, TouchableOpacity, View, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { AppText, AppView, AppIcons } from '@components/shared';
import { Colors, Fonts, Sizes } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Logo, Bell, MenuNews, MenuCoachingPortal } from '@svgs/index';
import FitnessToolsHeader from '@components/custom/FitnessToolsHeader';

type YogaLevel = 'beginner' | 'intermediate' | 'advanced';

export default function YogaLevelScreen() {
  const { theme, mode } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const gender = route.params?.gender || '';
  const [selectedLevel, setSelectedLevel] = useState<YogaLevel | ''>('');

  const isDarkMode = mode === 'dark';

  // Theme-aware colors
  const optionTextColor = isDarkMode ? Colors.white : '#1F2937';
  const optionBgColor = isDarkMode ? 'rgba(31, 41, 55, 0.80)' : '#FFFFFF';

  const handleNext = () => {
    if (selectedLevel) {
      navigation.navigate('YogaDurationScreen', {
        gender,
        level: selectedLevel,
      });
    }
  };

  const handleMenuPress = () => {
    navigation.navigate('HomeMenuDrawer');
  };

  const renderOption = (level: YogaLevel, label: string) => {
    const isSelected = selectedLevel === level;
    return (
      <TouchableOpacity
        key={`${level}-${isSelected}`}
        onPress={() => setSelectedLevel(level)}
        activeOpacity={0.7}
        style={[
          styles.optionShadowWrapper,
          !isDarkMode && !isSelected && styles.optionLightInactive,
        ]}
      >
        <View
          style={[
            styles.optionCard,
            { backgroundColor: optionBgColor },
            isSelected && styles.optionCardSelected,
            !isDarkMode && !isSelected && styles.optionCardLightInactive,
          ]}
        >
          <Text style={[styles.optionText, { color: optionTextColor }]}>
            {label}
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
          What’s Your
        </AppText>
        <AppText style={[styles.questionText, { color: theme.text }]}>
          Yogi Level?
        </AppText>

        <View style={styles.optionsContainer}>
          {renderOption('beginner', 'Beginner')}
          {renderOption('intermediate', 'Intermed')}
          {renderOption('advanced', 'Advanced')}
        </View>
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, selectedLevel === '' && styles.buttonDisabled]}
            onPress={handleNext}
            disabled={selectedLevel === ''}
          >
            <View style={styles.nextButton}>
              <AppText style={styles.buttonText}>Next</AppText>
            </View>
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
    marginTop: moderateScale(30),

  },
  questionText: {
    fontSize: moderateScale(30),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    // marginBottom: moderateScale(20),
  },
  optionsContainer: {
    gap: moderateScale(16),
    marginTop: moderateScale(20),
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
    borderWidth: 1.6,
    borderColor: 'transparent',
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
  buttonContainer: {
    paddingBottom: moderateScale(0),
  },
  button: {
    marginTop: moderateScale(80),
    width: '55%',
    alignSelf: 'center',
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
