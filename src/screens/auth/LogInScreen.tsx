import React, { useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  View,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  Alert
} from 'react-native';
import { Colors, Fonts, Sizes } from '../../styles';
import {
  AppAlert,
  AppBack,
  AppButton,
  AppInputText,
  AppLoader,
  AppText,
  AppView
} from '../../components/shared';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '../../context/ThemeContext';
import { LocalSetHelper } from '@helper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Keychain from 'react-native-keychain';
import { useLogin, useSendOtp } from '@customHooks';

const LogInScreen = () => {
  const insets = useSafeAreaInsets();
  const route = useRoute<any>();
  const walletAddress = route.params?.walletAddress;
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const passwordRef = useRef<TextInput>(null);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [loadingKeychain, setLoadingKeychain] = useState(true);

  const { login, loading, error } = useLogin();
  const { sendOtp } = useSendOtp();

  useEffect(() => {
    const loadCredentials = async () => {
      try {
        const credentials = await Keychain.getGenericPassword();
        if (credentials) {
          setEmail(credentials.username);
          setPassword(credentials.password);
        }
      } catch (e) {
        console.log('Keychain read failed:', e);
      } finally {
        setLoadingKeychain(false);
      }
    };
    loadCredentials();
  }, []);

  const validateInputs = () => {
    let valid = true;
    setEmailError('');
    setPasswordError('');

    if (!email.trim()) {
      setEmailError('Email is required');
      valid = false;
    }
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[A-Za-z]{2,}$/;
    if (email && !emailRegex.test(email)) {
      setEmailError('Please enter a valid email address');
      valid = false;
    }
    if (!password.trim()) {
      setPasswordError('Password is required');
      valid = false;
    }
    return valid;
  };

  const handleLogin = async () => {
    if (!validateInputs()) return;

    try {
      const res = await login(email, password);

      if (res?.status === true && res?.data?.token && res?.data?.user) {
      
        const user = res.data.user;
        if (!user.is_verified) {

          await sendOtp(email);
          AppAlert.show('info', 'Please verify your email to continue.');
          navigation.navigate('EmailScreen', { email: email.trim() });
          return;
        }

        AppAlert.show('success', res?.message || 'Login successful!');

        LocalSetHelper.loginKey(res.data.token.trim());
        LocalSetHelper.walletAddress(walletAddress || '');
        LocalSetHelper.userProfile(user);

        await Keychain.setGenericPassword(email, password);

        navigation.reset({
          index: 0,
          routes: [{ name: 'Main' }],
        });
      } else if (res?.status === false) {
        const message = res?.message?.toLowerCase() || '';
        if (message.includes('not verified') || message.includes('verify') || message.includes('otp')) {
          AppAlert.show('info', res?.message || 'Please verify your email to continue.');
          navigation.navigate('EmailScreen', { email: email.trim() });
        } else {
          AppAlert.show('error', res?.message || 'Login failed.');
        }
      } else {
        AppAlert.show('error', 'Unexpected response from server.');
      }
    } catch (err: any) {
      console.error('Login Error:', JSON.stringify(err, null, 2), err?.message);
      AppAlert.show('error', `Login failed: ${err?.message || 'Please check your network.'}`);
    }
  };

  useEffect(() => {
    if (error) AppAlert.show('error', error);
  }, [error]);

  if (loadingKeychain) {
    return <AppLoader visible={true} />;
  }

  return (
    <AppView style={[styles.container, { paddingTop: insets.top }]}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 20 : 0}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          <AppBack onPress={() => navigation.goBack()} />

          <View style={styles.header}>
            <AppText style={styles.title}>{'Account\nLogin'}</AppText>
          </View>

          <View style={styles.content}>
            <AppInputText
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (emailError) setEmailError('');
              }}
              placeholder="Enter Your Email . . ."
              icon="email"
              keyboardType="email-address"
              autoCapitalize="none"
              returnKeyType="next"
              blurOnSubmit={false}
              error={emailError}
              onSubmitEditing={() => passwordRef.current?.focus()}
            />
            <AppInputText
              ref={passwordRef}
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (passwordError) setPasswordError('');
              }}
              placeholder="Password . . ."
              icon="lock"
              isPassword={true}
              returnKeyType="done"
              onSubmitEditing={handleLogin}
              error={passwordError}
            />
            <TouchableOpacity
              style={styles.forgotPasswordContainer}
              onPress={() => navigation.navigate('ForgotPassword')}>
              <AppText style={styles.forgotPassword}>Forgot password?</AppText>
            </TouchableOpacity>
            <AppButton
              title={loading ? 'Logging in...' : 'Log in'}
              onPress={handleLogin}
              bgColor={loading ? Colors.gray : Colors.red1}
              disabled={loading}
            />
          </View>

          <View style={styles.footer}>
            <AppText style={styles.footerText}>Don’t Have An Account?</AppText>
            <TouchableOpacity onPress={() => navigation.navigate('SignUpScreen')}>
              <AppText style={styles.footerTextLink}>Sign Up</AppText>
            </TouchableOpacity>
          </View>

          <View style={styles.footer2}>
            <AppText style={styles.footerTextBitCoin}>Continue with BITCOIN Wallet</AppText>
            {walletAddress ? (
              <View style={styles.walletInfoContainer}>
                <AppText style={styles.walletAddressText}>
                  Connected Wallet: {walletAddress}
                </AppText>
              </View>
            ) : (
              <AppButton
                title="Connect Wallet"
                onPress={() => navigation.navigate('ConnectWallet')}
                bgColor={theme.appBackground2}
                textColor={theme.text}
              />
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <AppLoader visible={loading} />
    </AppView>
  );
};

export default LogInScreen;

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
    paddingTop: Sizes.large,
  },
  forgotPassword: {
    fontSize: Sizes.h6,
    fontFamily: Fonts.OutfitMedium,
    color: Colors.red1,
  },
  forgotPasswordContainer: {
    alignSelf: 'flex-end',
    paddingBottom: Sizes.medium,
  },
  footer: {
    paddingVertical: Sizes.large,
    alignItems: 'center',
  },
  footer2: {
    paddingHorizontal: Sizes.padding1,
    paddingBottom: Sizes.large,
    gap: Sizes.padding1,
    width: '100%',
    alignItems: 'center',
    marginTop: 'auto',
  },
  footerText: {
    fontSize: Sizes.h7,
    fontFamily: Fonts.SyneBold,
  },
  footerTextBitCoin: {
    fontSize: Sizes.h6,
    fontFamily: Fonts.SyneBold,
  },
  footerTextLink: {
    fontSize: Sizes.h5,
    fontFamily: Fonts.SyneBold,
    color: Colors.red1,
    paddingTop: Sizes.base,
  },
  walletInfoContainer: {
    paddingVertical: Sizes.base,
    paddingHorizontal: Sizes.padding2,
    backgroundColor: Colors.gray7,
    borderRadius: Sizes.padding2,
    marginTop: Sizes.base,
  },
  walletAddressText: {
    fontSize: Sizes.h5,
    fontFamily: Fonts.SyneBold,
    color: Colors.red1,
    textAlign: 'center',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
