import React, { useState } from 'react';
import { Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { AppText, AppView, AppIcons } from '@components/shared';
import { Colors, Fonts, Sizes } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import { useNavigation } from '@react-navigation/native';
import { Femalesvg, Malesvg, Logo, Bell, MenuNews, MenuCoachingPortal } from '@svgs/index';
import LinearGradient from 'react-native-linear-gradient';

export default function YogaGenderSelectionScreen() {
  const { theme, mode } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const [selectedGender, setSelectedGender] = useState<string>('');

  // Theme-aware colors
  const cardBgColor = mode === 'light' ? '#E5E5E5' : 'rgba(255, 255, 255, 0.05)';
  const textColor = mode === 'light' ? Colors.black : Colors.white;
  const iconColor = mode === 'light' ? '#555555' : Colors.white;

  const handleNext = () => {
    if (selectedGender) {
      navigation.navigate('YogaLevelScreen', { gender: selectedGender });
    }
  };

  const handleMenuPress = () => {
    navigation.navigate('HomeMenuDrawer');
  };

  return (
    <AppView
      style={[
        styles.container,
        { backgroundColor: theme.homeBg, paddingTop: insets.top },
      ]}>
      {/* Custom Header */}
      <View style={styles.headerRow}>
        <View style={styles.leftIcons}>
          <TouchableOpacity
            style={[styles.headerIcon, { backgroundColor: theme.profileIconBg }]}
            onPress={() => navigation.goBack()}
          >
            <AppIcons
              type="Entypo"
              name="chevron-left"
              size={25}
              color={Colors.red1}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.headerIcon, { backgroundColor: theme.profileIconBg }]}
            onPress={() => navigation.navigate('NutritionDashboard')}
          >
            <MenuNews width={25} height={25} fill={theme.menuNews} />
          </TouchableOpacity>
        </View>

        <View style={styles.logoContainer}>
          <TouchableOpacity
            onPress={() => navigation.reset({ index: 0, routes: [{ name: 'Main' }] })}
            style={styles.logoTouch}
          >
            <Logo width={40} height={40} />
          </TouchableOpacity>
        </View>

        <View style={styles.rightIcons}>
          <TouchableOpacity
            style={[styles.headerIcon, { backgroundColor: theme.profileIconBg }]}
          >
            <Bell fill={theme.menuNews} height={20} width={20} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.headerIcon, { backgroundColor: theme.profileIconBg }]}
            onPress={handleMenuPress}
          >
            <MenuCoachingPortal fill={theme.menuNews} height={19} width={19} />
          </TouchableOpacity>
        </View>
      </View>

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
          What's Your Gender?
        </AppText>

        <View style={styles.optionsContainer}>
          <View style={styles.cardWrapper}>
            {selectedGender === 'male' && (
              <LinearGradient
                colors={['rgba(255, 128, 54, 0.25)', 'rgba(202, 60, 61, 0.25)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFillObject}
              />
            )}
            <TouchableOpacity
              style={[
                styles.optionCard,
                { backgroundColor: selectedGender === 'male' ? 'transparent' : cardBgColor },
                selectedGender === 'male' && styles.optionCardSelected,
              ]}
              onPress={() => setSelectedGender('male')}
            >
              <View style={[
                styles.optionCardInner,
                { backgroundColor: selectedGender === 'male' ? (mode === 'dark' ? 'rgba(30, 30, 30, 0.9)' : 'rgba(255, 255, 255, 0.95)') : 'transparent' },
                selectedGender === 'male' && styles.optionCardInnerSelected,
              ]}>
                <Malesvg width={24} height={24} color={iconColor} stroke={iconColor} />
                <AppText style={[styles.optionText, { color: textColor }]}>Male</AppText>
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.cardWrapper}>
            {selectedGender === 'female' && (
              <LinearGradient
                colors={['rgba(255, 128, 54, 0.25)', 'rgba(202, 60, 61, 0.25)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFillObject}
              />
            )}
            <TouchableOpacity
              style={[
                styles.optionCard,
                { backgroundColor: selectedGender === 'female' ? 'transparent' : cardBgColor },
                selectedGender === 'female' && styles.optionCardSelected,
              ]}
              onPress={() => setSelectedGender('female')}
            >
              <View style={[
                styles.optionCardInner,
                { backgroundColor: selectedGender === 'female' ? (mode === 'dark' ? 'rgba(30, 30, 30, 0.9)' : 'rgba(255, 255, 255, 0.95)') : 'transparent' },
                selectedGender === 'female' && styles.optionCardInnerSelected,
              ]}>
                <Femalesvg width={24} height={24} color={iconColor} stroke={iconColor} />
                <AppText style={[styles.optionText, { color: textColor }]}>Female</AppText>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[
            styles.button,
            selectedGender === '' && styles.buttonDisabled,
          ]}
          onPress={handleNext}
          disabled={selectedGender === ''}
        >
          <View style={styles.buttonGradientWrapper}>
            <LinearGradient
              colors={['#C41230', '#8B0A1E']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFillObject}
            />
            <View style={styles.buttonContent}>
              <AppText style={styles.buttonText}>Next</AppText>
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
  logoTouch: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: moderateScale(8),
  },
  headerContainer: {
    alignItems: 'center',
    marginTop: moderateScale(20),
  },
  title: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.DrukWideBold,
    textAlign: 'center',
    color: Colors.white,
    marginTop: Platform.OS === 'ios' ? moderateScale(10) : moderateScale(0),
  },
  subtitle: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitRegular,
    textAlign: 'center',
    color: Colors.black6,
    marginTop: moderateScale(4),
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
    marginBottom: moderateScale(20),
  },
  optionsContainer: {
    gap: moderateScale(16),
  },
  cardWrapper: {
    borderRadius: moderateScale(24),
    padding: moderateScale(4),
    overflow: 'hidden',
  },
  optionCard: {
    borderRadius: moderateScale(20),
    overflow: 'hidden',
  },
  optionCardSelected: {
    borderWidth: 0,
  },
  optionCardInner: {
    paddingVertical: moderateScale(16),
    paddingHorizontal: moderateScale(20),
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(12),
    borderRadius: moderateScale(20),
  },
  optionCardInnerSelected: {
    borderWidth: 1,
    borderColor: '#CA3C3D',
  },
  optionText: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitSemiBold,
  },
  buttonContainer: {
    paddingBottom: moderateScale(100),
  },
  button: {
    marginHorizontal: moderateScale(20),
    width: '80%',
    alignSelf: 'center',
    marginBottom: moderateScale(30),
  },
  buttonGradientWrapper: {
    borderRadius: moderateScale(12),
    overflow: 'hidden',
  },
  buttonContent: {
    paddingVertical: moderateScale(14),
    alignItems: 'center',
    justifyContent: 'center',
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
