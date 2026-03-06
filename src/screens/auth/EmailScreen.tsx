import { Keyboard, StyleSheet, View } from 'react-native'
import React, { useEffect, useRef, useState } from 'react'
import { AppAlert, AppBack, AppButton, AppLoader, AppText, AppView } from '../../components/shared'
import { Colors, Fonts, Sizes } from '../../styles'
import { useNavigation } from '@react-navigation/native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { OtpInput } from 'react-native-otp-entry'
import { useTheme } from '../../context/ThemeContext'
import { LocalSetHelper } from '@helper'
import { maskEmail } from '../../function'
import { useSendOtp, useVerifyOtp } from '@customHooks'
import { moderateScale } from 'react-native-size-matters'

const EmailScreen = ({ route }) => {
  const { email } = route?.params;
  const navigation = useNavigation<any>();
  const instate = useSafeAreaInsets();
  const { theme } = useTheme();
  const [otp, setOtp] = useState('');
  const { verifyOtp, loading } = useVerifyOtp();
  const { sendOtp } = useSendOtp();

  const [timer, setTimer] = useState(275);
  const intervalRef = useRef<any>(null);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setTimer(prev => {
        if (prev <= 0) {
          clearInterval(intervalRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalRef.current);
  }, []);

  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min < 10 ? '0' : ''}${min}:${sec < 10 ? '0' : ''}${sec}`;
  };

  const handleVerifyOtp = async () => {
    if (!otp.trim()) {
      AppAlert.show("error", "Please enter the OTP");
      return;
    }

    try {
      const res = await verifyOtp(email, otp);
      if (res?.status === true && res?.data?.token) {
        AppAlert.show("success", res.message || "OTP verified successfully");

        LocalSetHelper.loginKey(res.data.token.trim());

        // Save user profile if available
        if (res?.data?.user) {
          LocalSetHelper.userProfile(res.data.user);
        }

        // After OTP verification, start onboarding flow
        // Save onboarding state so app can resume if killed
        await LocalSetHelper.setOnboardingStep(0);
        await LocalSetHelper.setOnboardingScreen('Welcome');
        navigation.reset({
          index: 0,
          routes: [{ name: 'Welcome' }],
        });
      } else {
        AppAlert.show("error", res?.message || "Failed to verify OTP");
      }
    } catch (error) {
      AppAlert.show("error", "Network error. Please try again.");
    }
  };

  const handleResendOtp = async () => {
    try {
      const res = await sendOtp(email);

      if (res?.status === true) {
        AppAlert.show("success", res?.message || "OTP sent successfully!");
        setOtp("");
      } else {
        AppAlert.show("error", res?.message || "Failed to resend OTP");
      }
    } catch (error) {
      AppAlert.show("error", "Network error. Please try again.");
    }
  };

  return (
    <AppView style={[styles.container, { paddingTop: instate.top, backgroundColor: theme.appBackground }]}>
      <AppLoader visible={loading} />
      <AppBack onPress={() => navigation.goBack()} />
      <View style={styles.header}>
        <AppText style={styles.title}>{'Email\nVerification'}</AppText>
      </View>
      <View style={styles.content}>
        <AppText style={styles.contentText}>We Have Sent Code To Your Email</AppText>
        <AppText style={styles.contentText2}>{maskEmail(email)}</AppText>

        <OtpInput
          numberOfDigits={4}
          focusColor={Colors.red1}
          autoFocus={false}
          disabled={false}
          type="numeric"
          focusStickBlinkingDuration={1000}
          onTextChange={(text) => setOtp(text)}
          textInputProps={{ accessibilityLabel: "One-Time Password" }}
          textProps={{ accessibilityRole: "text", accessibilityLabel: "OTP digit", allowFontScaling: false }}
          theme={{
            containerStyle: styles.otpContainer,
            pinCodeContainerStyle: [styles.otpBox, { backgroundColor: theme.level3 }] as any,
            focusedPinCodeContainerStyle: [styles.otpBoxFocused, { backgroundColor: theme.level3 }] as any,
            pinCodeTextStyle: [styles.otpText, { color: theme.text }] as any,
            filledPinCodeContainerStyle: [styles.otpBoxFilled, { backgroundColor: theme.level3 }] as any,
          }}
        />
        <AppText style={[styles.timerText, { color: theme.text }]}>
          ({formatTime(timer)})</AppText>
      </View>
      <View style={styles.footer}>
        <AppButton
          title={'Verify'}
          onPress={() => { handleVerifyOtp(); Keyboard.dismiss(); }}
          bgColor={theme.buttonBg}
          textColor={theme.text}
          disabled={loading || otp.length < 4}
          style={(loading || otp.length >= 4) ? { borderColor: Colors.redFF0029, borderWidth: 1 } : undefined}
        />
        <AppButton
          title='Send Again'
          onPress={() => handleResendOtp()}
          bgColor={theme.buttonBg}
          textColor={theme.text}
          disabled={timer > 0}
          style={(timer === 0 || loading) ? { borderColor: Colors.redFF0029, borderWidth: 1 } : undefined}
        />
      </View>
    </AppView>
  )
}

export default EmailScreen

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Sizes.padding1,
    paddingTop: Sizes.large,
  },
  title: {
    fontSize: Sizes.h1,
    fontFamily: Fonts.SyneBold,
  },
  content: {
    paddingHorizontal: Sizes.padding1,
    paddingVertical: Sizes.padding1,
  },
  contentText: {
    fontSize: Sizes.h7,
    fontFamily: Fonts.SyneBold,
  },
  contentText2: {
    fontSize: Sizes.h6,
    fontFamily: Fonts.SyneBold,
    color: Colors.redFF0029,
  },
  footer: {
    paddingHorizontal: Sizes.padding1,
    paddingBottom: Sizes.large,
    gap: Sizes.padding1,
    marginTop: Sizes.padding3,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: Sizes.padding1,
  },
  otpBox: {
    width: moderateScale(65),
    height: moderateScale(90),
    borderWidth: 0,
    borderRadius: 12,
    marginHorizontal: Sizes.padding3,
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    paddingBottom: moderateScale(10),
  },
  otpBoxFocused: {
    borderWidth: 0,
  },
  otpText: {
    fontSize: moderateScale(44),
    fontFamily: Fonts.SyneBold,
  },
  otpBoxFilled: {
    borderWidth: 2,
    borderColor: Colors.redFF0029,
  },
  timerText: {
    marginTop: moderateScale(8),
    paddingLeft: Sizes.padding2,
    fontSize: moderateScale(12),
    fontFamily: Fonts.SyneBold,
  },
  modalContainer: {
    borderRadius: Sizes.padding1,
    padding: moderateScale(20),
    width: '90%',
  },
  modalIconContainer: {
    alignItems: 'center',
    marginBottom: Sizes.padding3,
  },
  modalText: {
    textAlign: 'left',
    marginVertical: moderateScale(10),
    fontSize: Sizes.h6,
    fontFamily: Fonts.SyneBold,
  },
  modalLinkText: {
    color: Colors.red1,
    fontSize: Sizes.h6,
    fontFamily: Fonts.SyneBold,
  },
  modalButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '49%',
    marginTop: Sizes.padding3,
  },
  modalButtonSpacer: {
    width: moderateScale(10),
  },
});