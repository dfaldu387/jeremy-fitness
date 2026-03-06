import React, { useState, useEffect } from 'react';
import { SafeAreaView, StyleSheet, TouchableOpacity, View, Text } from 'react-native'
import { Colors, Fonts, screenWidth, Sizes } from '../../styles'
import { useTheme } from '../../context/ThemeContext'
import { AppText } from '../../components/shared'
import { useNavigation } from '@react-navigation/native';
import { moderateScale } from 'react-native-size-matters';
import ParticleBackground from '@components/custom/PaticlesBackground';

const WelcomeAnimation = () => {
  const { theme, mode } = useTheme();
  const [animationIndex, setAnimationIndex] = useState(0);
  const [showLogoOnly, setShowLogoOnly] = useState(false);
  const navigation = useNavigation<any>();

  const animationText = [
    {
      text: 'BUILDING YOUR',
      subText: 'personalized\nwellness plan',
    },
    {
      text: 'WHILE YOU WAIT',
      subText: 'give us a rating'
    },
  ]

  const handleRateUs = () => {
  };

  const handleMaybeLater = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'Main' }],
    });
  };

  const isLastSlide = animationIndex === animationText.length - 1;

  useEffect(() => {
    if (!isLastSlide) {
      const t = setTimeout(() => {
        setAnimationIndex(i => Math.min(i + 1, animationText.length - 1));
      }, 5000);
      return () => clearTimeout(t);
    }
  }, [animationIndex, isLastSlide]);

  return (
    <View style={[styles.container, { backgroundColor: theme.appBackground }]}>
      <ParticleBackground />

      <SafeAreaView style={styles.overlayContainer}>

        <View style={styles.subContainer}>

          <View style={styles.textContainer}>
            <View style={styles.textContainer}>
              <AppText style={styles.screenHeaderText}>
                {animationText[animationIndex].text}
              </AppText>
              <AppText style={styles.subText}>
                {animationText[animationIndex].subText}
              </AppText>
            </View>

          </View>

          {!showLogoOnly && isLastSlide && (
            <>
              <View style={styles.feedbackContainer}>
                <Text style={styles.feedBack}>Your feedback helps us improve</Text>
              </View>
              <View style={styles.ctaContainer}>
                <TouchableOpacity
                  onPress={handleRateUs}
                  activeOpacity={0.85}
                  style={[
                    styles.rateButton,
                    mode === 'light'
                      ? { backgroundColor: 'transparent', borderColor: Colors.redFF0029, borderWidth: 1.5 }
                      : { backgroundColor: Colors.redFF0029, borderWidth: 0 },
                  ]}>
                  <AppText style={[styles.rateButtonText, mode === 'light' && { color: Colors.redFF0029 }]}>Rate Us</AppText>
                </TouchableOpacity>
              </View>
              <TouchableOpacity onPress={handleMaybeLater}
                style={styles.maybeLaterBtn} activeOpacity={0.7}>
                <AppText style={styles.maybeLaterText}>Maybe Later</AppText>
              </TouchableOpacity>
            </>
          )}
        </View>
      </SafeAreaView>
    </View>
  )
}

export default WelcomeAnimation

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  subContainer: {
    flex: 1,
  },
  textContainer: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: moderateScale(110),
  },
  screenHeaderText: {
    fontSize: Sizes.h5,
    fontFamily: Fonts.RobotoBold,
    color: Colors.redFF0029,
  },
  subText: {
    fontSize: 30,
    fontFamily: Fonts.DrukWideBold,
    textAlign: 'center',
    letterSpacing: 0
  },
  overlayContainer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
  },
  shortTextView: {
    width: '100%',
    paddingHorizontal: 20,
    rowGap: Sizes.padding1,
    top: moderateScale(-30),
    bottom: moderateScale(40),
  },
  text: {
    color: Colors.gray,
    fontSize: moderateScale(14),
    fontFamily: Fonts.RobotoMedium,
  },
  feedbackContainer: {
    position: 'absolute',
    top: '42%',
    alignSelf: 'center',
    alignItems: 'center',
  },
  feedBack: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.RobotoMedium,
    color: Colors.white,
    textAlign: 'center',
  },
  ctaContainer: {
    position: 'absolute',
    bottom: screenWidth * 0.4,
    alignItems: 'center',
    alignSelf: 'center',
    paddingHorizontal: moderateScale(24),
  },
  rateButton: {
    paddingVertical: moderateScale(12),
    minWidth: moderateScale(140),
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
    borderRadius: 13,
    borderColor: Colors.redFF0029,
    borderWidth: 1,
    marginBottom: moderateScale(15),
  },
  rateButtonText: {
    color: Colors.white,
    fontFamily: Fonts.RobotoBold,
    fontSize: moderateScale(18),
    textAlign: 'center'
  },
  maybeLaterBtn: {
    paddingVertical: moderateScale(50),
    alignItems: 'center',
    alignSelf: 'center',
  },
  maybeLaterText: {
    fontFamily: Fonts.RobotoBold,
    fontSize: moderateScale(16),
    color: Colors.gray11,
  }
});