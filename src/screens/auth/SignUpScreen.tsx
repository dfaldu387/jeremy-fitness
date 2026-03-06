import React, { useRef, useState } from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  Keyboard
} from 'react-native';
import { Colors, Sizes, Fonts } from '../../styles';
import {
  AppInputText,
  AppButton,
  AppText,
  AppBack,
  AppAlert,
  AppLoader,
  AppView
} from '../../components/shared';
import { useNavigation } from '@react-navigation/native';
import { LocalSetHelper } from '@helper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { moderateScale } from 'react-native-size-matters';
import { useSignup, useSendOtp } from '@customHooks';
import { useTheme } from '@context/ThemeContext';

const SignUpScreen = () => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [refCode, setRefCode] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');

  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const confirmPasswordRef = useRef<TextInput>(null);
  const refCodeRef = useRef<TextInput>(null);
  const { signup, loading } = useSignup();
  const { sendOtp, loading: otpLoading } = useSendOtp();
  const { theme } = useTheme();

  const isFormComplete = name.trim() && email.trim() && password.trim() && confirmPassword.trim();

  const validatePassword = (pwd: string): string | null => {
    if (!pwd.trim()) {
      return "Password is required";
    }
    if (pwd.length < 8) {
      return "Password must be at least 8 characters";
    }
    if (!/[A-Z]/.test(pwd)) {
      return "Password must contain at least one uppercase letter";
    }
    if (!/[a-z]/.test(pwd)) {
      return "Password must contain at least one lowercase letter";
    }
    if (!/[0-9]/.test(pwd)) {
      return "Password must contain at least one number";
    }
    if (!/[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/`~]/.test(pwd)) {
      return "Password must contain at least one special character (!@#$%^&* etc.)";
    }
    return null;
  };

  const validateInputs = () => {
    let valid = true;
    setNameError('');
    setEmailError('');
    setPasswordError('');
    setConfirmPasswordError('');

    if (!name.trim()) {
      setNameError("Name is required");
      valid = false;
    }
    if (!email.trim()) {
      setEmailError("Email is required");
      valid = false;
    } else {
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[A-Za-z]{2,}$/;
      if (!emailRegex.test(email.trim())) {
        setEmailError("Please enter a valid email address");
        valid = false;
      }
    }

    const passwordValidationError = validatePassword(password);
    if (passwordValidationError) {
      setPasswordError(passwordValidationError);
      valid = false;
    }

    if (!confirmPassword.trim()) {
      setConfirmPasswordError("Confirm password is required");
      valid = false;
    } else if (password !== confirmPassword) {
      setConfirmPasswordError("Passwords do not match");
      valid = false;
    }

    return valid;
  };

  const handleSignup = async () => {
    if (!validateInputs()) return;

    try {
      const res = await signup(name, email, password, refCode);
      if (res && res.status === true) {
        res.data && LocalSetHelper.userProfile(res.data.user);

        const otpRes = await sendOtp(email);
        if (otpRes) {
          AppAlert.show("success", "Signup Successful! Please verify your email with the OTP sent.");
          navigation.navigate('EmailScreen', { termsEmail: email, email });
        } else {
          AppAlert.show("error", "Failed to send OTP. Please try again.");
        }
      } else {
        AppAlert.show("error", res?.message || "Signup Failed. Please try again.");
      }
    } catch {
      AppAlert.show("error", "Unable to Signup. Please check your network.");
    }
  };

  return (
    <AppView style={[styles.container, { paddingTop: insets.top }]}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 20 : 0}>
        <ScrollView
          contentContainerStyle={[styles.scrollContent,
          { paddingBottom: insets.bottom + moderateScale(100) }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}>
          <AppBack onPress={() => navigation.goBack()} />
          <View style={styles.content}>
            <AppText style={styles.title}>{'Create\nAccount'}</AppText>
            <View style={styles.spacerSmall} />

            <AppInputText
              iconColor={theme.textInput_IconColor}
              value={name}
              autoCapitalize="words"
              onChangeText={(text) => {
                setName(text);
                if (nameError) setNameError("");
              }}
              placeholder='Name ...'
              icon='user'
              iconType='FontAwesome'
              returnKeyType="next"
              blurOnSubmit={false}
              onSubmitEditing={() => emailRef.current?.focus()}
              error={nameError}
            />

            <AppInputText
              iconColor={theme.textInput_IconColor}
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (emailError) setEmailError("");
              }}
              placeholder='Enter Your Email ...'
              icon='email'
              keyboardType="email-address"
              autoCapitalize='none'
              ref={emailRef}
              returnKeyType="next"
              blurOnSubmit={false}
              onSubmitEditing={() => passwordRef.current?.focus()}
              error={emailError}
            />

            <AppInputText
              iconColor={theme.textInput_IconColor}
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (passwordError) setPasswordError("");
              }}
              placeholder='Password ...'
              icon='lock'
              isPassword={true}
              ref={passwordRef}
              returnKeyType="next"
              onSubmitEditing={() => confirmPasswordRef.current?.focus()}
              error={passwordError}
            />

            <AppInputText
              iconColor={theme.textInput_IconColor}
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                if (confirmPasswordError) setConfirmPasswordError("");
              }}
              placeholder='Confirm Password ...'
              icon='lock'
              isPassword={true}
              ref={confirmPasswordRef}
              returnKeyType="done"
              onSubmitEditing={() => Keyboard.dismiss()}
              error={confirmPasswordError}
            />

            {/* Temporarily hidden referral code input
            <AppInputText
              iconColor={theme.level5}
              value={refCode}
              autoCapitalize="words"
              onChangeText={(text) => {
                setRefCode(text);
              }}
              placeholder='Enter Referral code'
              icon='user'
              ref={refCodeRef}
              iconType='FontAwesome'
              returnKeyType="done"
              blurOnSubmit={false}
              onSubmitEditing={() => Keyboard.dismiss()}
            />
            */}

            <View style={styles.spacerSmall} />

            <AppButton
              title={"Register"}
              onPress={handleSignup}
              bgColor={theme.buttonBg}
              textColor={theme.text}
              disabled={loading || otpLoading}
              style={(isFormComplete || loading || otpLoading) ? { borderColor: Colors.redFF0029, borderWidth: 1 } : undefined}
            />

            <View style={styles.spacerMedium} />

            <AppText style={styles.bottomText}>Already Have An Account?</AppText>
            <TouchableOpacity onPress={() => navigation.navigate('LogInScreen')}>
              <AppText style={styles.signInText}>Sign In</AppText>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <AppLoader visible={loading || otpLoading} />
    </AppView>
  );
};

export default SignUpScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: moderateScale(20),
    paddingTop: moderateScale(10),
  },
  title: {
    fontSize: moderateScale(38),
    fontFamily: Fonts.SyneBold,
    marginBottom: moderateScale(30),
    marginTop: moderateScale(10),
  },
  bottomText: {
    textAlign: 'center',
    fontSize: Sizes.h7,
    paddingTop: Sizes.padding1,
    fontFamily: Fonts.SyneBold
  },
  signInText: {
    color: Colors.redFF0029,
    textAlign: 'center',
    fontSize: Sizes.h5,
    marginTop: 2,
    fontFamily: Fonts.SyneBold,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  spacerSmall: {
    height: Sizes.padding1,
  },
  spacerMedium: {
    height: Sizes.padding3,
  },
});
