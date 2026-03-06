import { StyleSheet, View } from 'react-native';
import React, { useState } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { AppBack, AppButton, AppInputText, AppText, AppView, AppAlert, AppLoader } from '../../components/shared';
import { usePasswordReset } from '@customHooks';
import { Colors, Fonts, Sizes } from '@styles';

const PasswordReset = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const instate = useSafeAreaInsets();
  const { theme } = useTheme();

  const email = route.params?.email;
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showError, setShowError] = useState('');
  const { resetPassword, loading } = usePasswordReset();

  const handleResetPassword = async () => {
    if (password === '') {
      setShowError('Password is required');
      return;
    }
    if (password !== confirmPassword) {
      setShowError('Passwords do not match');
      return;
    }

    try {
      const data = await resetPassword(email, password);

      if (data.status === true) {
        AppAlert.show('success', data?.message || 'Password reset successfully');
        navigation.reset({
          index: 0,
          routes: [{ name: 'LogInScreen' }],
        });
      } else {
        AppAlert.show('error', data.message || 'Something went wrong');
      }
    } catch (error: any) {
      AppAlert.show('error', 'Network error. Please try again later.');
    }
  };

  const handlePasswordChange = (text: string) => {
    setPassword(text);
    setShowError('');
  };

  const handleConfirmPasswordChange = (text: string) => {
    setConfirmPassword(text);
    setShowError('');
  };

  return (
    <AppView style={[styles.container, { paddingTop: instate.top, backgroundColor: theme.appBackground }]}>
      <AppBack onPress={() => navigation.goBack()} />
      <View style={styles.header}>
        <AppText style={styles.title}>{'Password\nReset'}</AppText>
      </View>
      <View style={styles.content}>
        <AppInputText
          value={password}
          onChangeText={handlePasswordChange}
          placeholder='New Password'
          icon='lock'
          isPassword={true}
        />
        <AppInputText
          value={confirmPassword}
          onChangeText={handleConfirmPasswordChange}
          placeholder='Confirm New Password'
          icon='lock'
          isPassword={true}
        />
        {showError && <AppText style={styles.contentText2}>{showError}</AppText>}
      </View>
      <View style={styles.footer}>
        <AppButton
          title={loading ? 'Please wait...' : 'Reset'}
          onPress={handleResetPassword}
          disabled={loading}
          bgColor={
            password.length > 0 && confirmPassword.length > 0 && password === confirmPassword
              ? Colors.red1
              : theme.appBackground4
          }
          textColor={theme.text}
        />
      </View>
      <AppLoader visible={loading} />
    </AppView>
  );
};

export default PasswordReset;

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
});
