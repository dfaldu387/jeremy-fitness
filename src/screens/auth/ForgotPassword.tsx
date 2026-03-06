import { StyleSheet, View } from 'react-native'
import React, { useState } from 'react'
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { AppAlert, AppBack, AppButton, AppInputText, AppLoader, AppText, AppView } from '../../components/shared';
import { Colors, Fonts, Sizes } from '../../styles';
import { OtpInput } from 'react-native-otp-entry';
import { emailValidation, maskEmail } from '../../function';
import { useForgotPassword } from '@customHooks';

const ForgotPassword = () => {
  const navigation = useNavigation<any>();
  const instate = useSafeAreaInsets();
  const { theme } = useTheme();
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [showError, setShowError] = useState('');
  const [isEmail, setIsEmail] = useState(true);
  const { requestOtp, verifyOtp, loading } = useForgotPassword();

  const handleResetPassword = async () => {
    if (isEmail) {
      if (email === '') {
        setShowError('Email is required');
        return;
      }
      if (!emailValidation(email)) {
        setShowError('Invalid Email');
        return;
      }

      try {
        const data = await requestOtp(email);

        if (data.status === true) {
          AppAlert.show('success', data?.message || 'OTP sent successfully');
          setIsEmail(false);
        } else {
          AppAlert.show('error', data.message || 'Something went wrong');
        }
      } catch (error: any) {
        AppAlert.show('error', 'Network error. Please try again later.');
      }
    } else {
      if (otp === '') {
        setShowError('OTP is required');
        return;
      }

      try {
        const data = await verifyOtp(email, otp);

        if (data.status === true) {
          AppAlert.show('success', data?.message || 'OTP verified successfully');
          navigation.navigate('PasswordReset', { email });
        } else {
          AppAlert.show('error', data.message || 'Invalid OTP, please try again.');
        }
      } catch (error: any) {
        AppAlert.show('error', 'Network error. Please try again later.');
      }
    }
  };

  const handleEmailChange = (text: string) => {
    setEmail(text);
    setShowError('');
  }

  const handleOtpChange = (text: string) => {
    setOtp(text);
    setShowError('');
  }

  const handleSendAgain = () => {
    setIsEmail(true);
    setShowError('');
    setOtp('');
  }

  const handleChangeEmail = () => {
    setIsEmail(true);
    setShowError('');
    setOtp('');
  }

  return (
    <AppView style={[styles.container, { paddingTop: instate.top, backgroundColor: theme.appBackground }]}>
      <AppBack onPress={() => navigation.goBack()} />
      <View style={styles.header}>
        <AppText style={styles.title}>{'Forgot\nPassword'}</AppText>
      </View>
      {isEmail ? <View style={styles.content}>
        <AppText style={[styles.contentText, styles.contentTextWithPadding]}>Enter Your Email To Reset Your Password</AppText>
        <AppInputText
          value={email}
          onChangeText={handleEmailChange}
          placeholder='Enter Your Email . . .'
          icon='email'
          autoCapitalize="none" />
        {showError && <AppText style={styles.contentText2}>{showError}</AppText>}
      </View> : <View style={styles.content}>
        <AppText style={styles.contentText}>We Have Sent a OTP To Your Email</AppText>
        <AppText style={[styles.contentText2, styles.emailTextWithPadding]} onPress={handleChangeEmail}>{maskEmail(email)}</AppText>
        <OtpInput
          numberOfDigits={4}
          focusColor={Colors.red1}
          autoFocus={false}
          disabled={false}
          type="numeric"
          focusStickBlinkingDuration={1000}
          onTextChange={(text) => handleOtpChange(text)}
          textInputProps={{ accessibilityLabel: "One-Time Password" }}
          textProps={{ accessibilityRole: "text", accessibilityLabel: "OTP digit", allowFontScaling: false }}
          theme={{
            containerStyle: styles.otpContainer,
            pinCodeContainerStyle: [styles.otpBox, { backgroundColor: theme.appBackground2 }] as any,
            focusedPinCodeContainerStyle: [styles.otpBoxFocused, { backgroundColor: theme.appBackground2 }] as any,
            pinCodeTextStyle: [styles.otpText, { color: theme.text }] as any,
            filledPinCodeContainerStyle: [styles.otpBoxFilled, { backgroundColor: theme.appBackground2 }] as any,
          }}
        />
        <AppText style={styles.timerText}>(04:30)</AppText>
        {showError && <AppText style={[styles.contentText2, styles.errorTextWithPadding]}>{showError}</AppText>}
      </View>}
      <View style={styles.footer}>
        <AppButton title={isEmail ? 'Verify' : 'Reset Password'} onPress={() => handleResetPassword()} bgColor={Colors.red1} />
        {isEmail && <AppButton title='Send Again' onPress={() => { }} bgColor={theme.appBackground2} textColor={theme.text} />}
      </View>
      <AppLoader visible={loading} />
    </AppView>
  )
}

export default ForgotPassword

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
    padding: Sizes.padding1,
    paddingBottom: Sizes.padding3,
  },
  contentText: {
    fontSize: Sizes.h6,
    fontFamily: Fonts.SyneRegular,
  },
  contentText2: {
    fontSize: Sizes.h6,
    fontFamily: Fonts.SyneBold,
    color: Colors.red1,
  },
  footer: {
    paddingHorizontal: Sizes.padding1,
    paddingBottom: Sizes.large,
    gap: Sizes.padding1,
    marginTop: Sizes.padding2,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: Sizes.padding1,
  },
  otpBox: {
    width: 70,
    height: 100,
    borderWidth: 2,
    borderColor: Colors.gray2,
    borderRadius: 12,
    marginHorizontal: Sizes.padding3,
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    paddingBottom: 10,
  },
  otpBoxFocused: {
    borderColor: Colors.red1,
  },
  otpText: {
    fontSize: 44,
    fontFamily: Fonts.SyneBold,
  },
  otpBoxFilled: {
    borderColor: Colors.red1,
  },
  contentTextWithPadding: {
    paddingBottom: Sizes.padding2,
  },
  emailTextWithPadding: {
    paddingBottom: Sizes.base,
  },
  timerText: {
    color: Colors.gray2,
    marginTop: 8,
    paddingLeft: Sizes.padding3,
    fontSize: 12,
    fontFamily: Fonts.SyneBold,
  },
  errorTextWithPadding: {
    paddingTop: Sizes.padding3,
    paddingLeft: Sizes.padding3,
  },
});