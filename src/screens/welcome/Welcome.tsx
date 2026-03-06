import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppButton, AppText } from '../../components/shared';
import { Colors, Fonts, Sizes } from '../../styles';
import Logo from "../../asset/svgs/LogoAuthFlow.svg";
import { moderateScale } from 'react-native-size-matters';
import ParticleBackground from '@components/custom/PaticlesBackground';
import LocalGetHelper from '../../helper/LocalGetHelper';
import { LocalSetHelper } from '@helper';

const IntroScreen = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const user = LocalGetHelper.getUserProfile();
  const userName = user?.name || 'User';
  const [isPressed, setIsPressed] = useState(false);

  const handleContinue = async () => {
    setIsPressed(true);
    await LocalSetHelper.setOnboardingScreen('WelcomeIntro');
    setTimeout(() => {
      navigation.navigate('WelcomeIntro');
    }, 200);
  };


  return (
    <View style={[styles.container, {
      backgroundColor: theme.appBackground,
    }]}>
      <ParticleBackground />

      <View style={[styles.overlayContainer,
      { paddingTop: insets.top }]}>
        <View style={styles.logoContainer}>
          <Logo width={50} height={50} />
        </View>

        <View style={styles.textContainer}>
          <AppText style={styles.welcomeText}>WELCOME TO</AppText>
          <AppText style={[styles.titleText, { color: theme.text }]}>SAPIEN ELEVEN</AppText>
          <AppText style={[styles.descriptionText, { color: theme.text }]}>
            Sapien Eleven Platforms helps you understand your health and wellness through AI-powered insights, data tracking, and personalized tools.
          </AppText>
          <AppText style={[styles.descriptionText, { color: theme.text }]}>
            Your data. Your control. Your journey.
          </AppText>
        </View>

        <View style={styles.buttonContainer}>
          <AppButton
            title="Continue"
            onPress={handleContinue}
            bgColor={theme.buttonBg}
            style={isPressed ? { borderColor: Colors.redFF0029, borderWidth: 1 } : undefined}
          />
        </View>
      </View>
    </View>
  )
}

export default IntroScreen

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webView: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
    flex: 1
  },
  overlayContainer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
  },
  logoContainer: {
    paddingVertical: Sizes.padding1,
    alignItems: 'center',
  },
  textContainer: {
    paddingHorizontal: Sizes.padding1,
    paddingTop: Sizes.padding3,
    alignItems: 'center',
    gap: Sizes.padding3,
  },
  welcomeText: {
    fontSize: Sizes.h4,
    fontFamily: Fonts.SyneBold,
    color: Colors.redFF0029,
  },
  titleText: {
    fontSize: Sizes.h3,
    fontFamily: Fonts.Besan,
    textAlign: 'center',
  },
  descriptionText: {
    fontSize: Sizes.h5,
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    paddingTop: Sizes.padding2,
  },
  buttonContainer: {
    paddingHorizontal: Sizes.padding1,
    paddingTop: Sizes.padding4,
    width: '100%',
  },
  logoWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  centerLogo: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  shortTextView: {
    width: '100%',
    paddingHorizontal: 20,
    rowGap: Sizes.padding1,
    top: moderateScale(-30),
    bottom: moderateScale(40),
  },
  versionWrapper: {
    position: 'absolute',
    bottom: 80,
  },
  text: {
    color: Colors.gray,
    fontSize: moderateScale(14),
    fontFamily: Fonts.RobotoMedium,
  },
})
