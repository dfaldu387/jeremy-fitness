import React, { useState } from 'react'
import { StyleSheet, View, SafeAreaView, ScrollView } from 'react-native'
import { AppInputText, AppBack, AppText, AppButton, AppAlert, AppLoader, AppView } from '../../components/shared';
import { useNavigation } from '@react-navigation/native';
import { Colors, Fonts, screenHeight, Sizes } from '../../styles';
import { useTheme } from '../../context/ThemeContext';
import { moderateScale } from 'react-native-size-matters';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSendOtp } from '@customHooks';

const TermsConditionsScreen = ({ route }: any) => {
  const { termsEmail } = route?.params;
  const navigation = useNavigation<any>();
  const [email, setEmail] = useState(termsEmail);
  const { theme } = useTheme();
  const { sendOtp, loading, error, data } = useSendOtp();
  const insets = useSafeAreaInsets();

  const handleDisagree = () => {
    navigation.goBack();
  };

  const handleSendOtp = async () => {
    if (!email.trim()) {
      AppAlert.show("error", "Please enter your email");
      return;
    }
    try {
      const res = await sendOtp(email)
      if (res && res.status === true) {
        AppAlert.show("success", "OTP sent successfully!");
        navigation.navigate('EmailScreen', { email });
      } else {
        AppAlert.show("error", res?.message || "Failed to send OTP");
      }
    } catch {
      AppAlert.show("error", "Network error. Please try again.");
    }
  };

  return (
    <AppView style={[styles.container, { paddingTop: insets.top, backgroundColor: theme.appBackground, }]}>
      <AppBack onPress={() => navigation.goBack()} />

      <ScrollView showsVerticalScrollIndicator={true} contentContainerStyle={styles.viewScroll}>
        <View style={styles.header}>
          <AppText style={styles.title}>{'Terms\nConditions'}</AppText>
        </View>

        <View style={styles.content}>
          <AppInputText
            value={email}
            editable={false}
            onChangeText={setEmail}
            placeholder="Send Via Email . . ."
            icon="email"
          />
        </View>

        <View style={styles.footer}>
          <AppText style={styles.footerText}>
            Please read the following terms and conditions before completing signup.
            By using Sapien Eleven's platform, you are agreeing to be bound by Sapien Eleven Platform's Terms & Conditions.
          </AppText>
        </View>

        <View style={styles.scrollBox}>
          <View style={[styles.scrollView, { backgroundColor: theme.appBackground2 }]}>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer2}>
        <AppButton title='Disagree' onPress={handleDisagree} bgColor={theme.appBackground2} textColor={theme.text} />
        <AppButton title='Agree' onPress={handleSendOtp} bgColor={Colors.red1} />
      </View>

      <AppLoader visible={loading} />
    </AppView>
  );
};

export default TermsConditionsScreen;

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
  footer: {
    alignItems: 'center',
    paddingHorizontal: Sizes.padding1,
  },
  footerText: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.SyneBold,
    lineHeight: 18,
  },
  scrollBox: {
    marginHorizontal: Sizes.padding1,
    marginTop: Sizes.padding1,
  },
  scrollView: {
    borderRadius: 14,
    height: screenHeight * 0.4,
    padding: Sizes.padding1,
    marginBottom: Sizes.padding2,
  },
  footer2: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    gap: Sizes.padding1,
    width: '42%',
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  viewScroll: {
    paddingBottom: moderateScale(70),
  },
});
