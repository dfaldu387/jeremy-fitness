import { SafeAreaView, StyleSheet, View } from 'react-native'
import React from 'react'
import { Colors, Fonts, Sizes } from '../../styles'
import Logo from "../../asset/svgs/LogoAuthFlow.svg"
import SELogo from "../../asset/svgs/SELogo.svg"
import { AppButton, AppText } from '../../components/shared'
import { useNavigation } from '@react-navigation/native'
import { useTheme } from '../../context/ThemeContext'
import { moderateScale } from 'react-native-size-matters'
import ParticleBackground from '@components/custom/PaticlesBackground'

const IntroScreen = () => {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();

  return (
    <>
      <ParticleBackground />
      <SafeAreaView style={styles.overlayContainer}>
        <View style={styles.logoWrapper}>
          <SELogo width={moderateScale(350)} height={moderateScale(220)} />
          <View style={[styles.centerLogo, { paddingRight: moderateScale(6) }]}>
            <Logo width={moderateScale(50)} height={moderateScale(50)} />
          </View>
        </View>

        <View style={styles.buttonContainer}>
          <AppButton
            title='Log in'
            onPress={() => navigation.navigate('LogInScreen')}
            bgColor={Colors.red1}
          />
          <AppButton
            title='Sign up'
            onPress={() => navigation.navigate('SignUpScreen')}
            textColor={theme.text}
            bgColor={theme.buttonBg}
          />
        </View>

        <View style={styles.versionWrapper}>
          <AppText style={styles.text}>Version 1.0</AppText>
        </View>
      </SafeAreaView>
    </>
  )
}

export default IntroScreen

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overlayContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoWrapper: {
    position: 'absolute',
    top: moderateScale(80),
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerLogo: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonContainer: {
    width: '100%',
    paddingHorizontal: 20,
    rowGap: Sizes.padding1,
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
