import React from 'react';
import { View, StyleSheet, SafeAreaView, Image } from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { AppText, AppView } from '@components/shared';
import { Colors, Fonts } from '@styles';
import { CommonHeaderNewsContents } from '@components/custom';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { moderateScale } from 'react-native-size-matters';
import images from '@images/index';

export default function ReportScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <AppView
      style={[
        styles.container,
        { backgroundColor: theme.homeBg, paddingTop: insets.top },
      ]}
    >
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme.appBackground1 }]}
      >
        <CommonHeaderNewsContents type="smartScale" />
        <AppText style={styles.title}>Personalized Report</AppText>
        <View style={styles.bodyImageContainer}>
          <Image source={images.ReportImage} style={styles.bodyImage} />
        </View>
      </SafeAreaView>
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.DrukWideBold,
    textAlign: 'center',
    marginVertical: moderateScale(20),
  },
  bodyImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'stretch',
    borderRadius: moderateScale(22),
  },
  bodyImageContainer: {
    width: '90%',
    aspectRatio: 1,
    borderRadius: moderateScale(22),
    borderWidth: 0.1,
    overflow: 'hidden',
    justifyContent: 'center',
    marginTop: moderateScale(60),
    alignSelf: 'center',
  },
});
