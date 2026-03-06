import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Image,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { moderateScale } from 'react-native-size-matters';
import { AppButton, AppText, AppView } from '@components/shared';
import { Colors, Fonts } from '@styles';
import { useTheme } from '@context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import images from '@images/index';

export default function BodyMetricsScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const [currentStep, setCurrentStep] = useState(0);
  const [progress] = useState(new Animated.Value(0));

  const scanningSteps = [
    {
      text: 'Make sure feet are in full contact with the electrodes.\nKeep steady during measurement.',
      image: images.WeightScale,
    },
    {
      text: 'Fingers should be in full contact with the electrodes.\nKeep firm grip during measurement.',
      image: images.FingerScale,
    },
    {
      text: 'Arms should be extended straight at a 45 degree angle.\nMake sure arms are not in contact with body.',
      image: images.Arms,
    },
    {
      text: 'Maintain good posture during measurement.\nKeep steady until measurement is complete.',
      image: images.Posture,
    },
    {
      text: '',
      image: images.bodyMetrics,
    },
  ];

  useEffect(() => {
    if (currentStep > 0 && currentStep <= 5) {
      Animated.timing(progress, {
        toValue: currentStep / 5,
        duration: 500,
        useNativeDriver: false,
      }).start();

      const timer = setTimeout(() => {
        if (currentStep < 5) setCurrentStep(currentStep + 1);
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [currentStep]);

  const startScanning = () => {
    setCurrentStep(1);
    progress.setValue(0);
  };

  if (currentStep > 0) {
    const stepData = scanningSteps[currentStep - 1];

    return (
      <AppView
        style={[
          styles.container,
          { backgroundColor: theme.homeBg, paddingTop: insets.top },
        ]}>
        <AppText style={[styles.scanningTitle, { color: theme.text }]}>
          {currentStep < 5 ? (
            'Scanning Body'
          ) : (
            <>
              <AppText style={styles.numberText}>181.0</AppText>
              <AppText style={styles.unitText}> lb</AppText>
            </>
          )}
        </AppText>
        {currentStep === 5 ? (
          <AppText style={styles.dateText}>
            May 4, 2025
          </AppText>
        ) : null}

        <View style={styles.progressBarBackground}>
          <Animated.View
            style={[
              styles.progressBarFill,
              {
                width: progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>

        <View style={styles.bodyImageContainer}>
          <Image source={stepData.image} style={styles.bodyImage} />
        </View>

        {currentStep < 5 ? (
          <AppText style={styles.instructionText}>{stepData.text}</AppText>
        ) : null}
      </AppView>
    );
  }

  return (
    <AppView
      style={[styles.container, { backgroundColor: theme.homeBg, paddingTop: insets.top }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + moderateScale(100) },
        ]}>
        <AppText style={styles.weightText}>
          <AppText style={styles.numberText}>187.0</AppText>
          <AppText style={styles.unitText}> lb</AppText>
        </AppText>
        <AppText style={styles.dateText}>April 25, 2025</AppText>

        <View style={styles.bodyImageContainer}>
          <Image source={images.bodyMetrics} style={styles.bodyImage} />
        </View>

        <TouchableOpacity onPress={startScanning} activeOpacity={0.7}>
          <AppText style={styles.descriptionText}>
            Step on scale (and grab handle) to begin new measurement or click
            below to enter weight manually.
          </AppText>
        </TouchableOpacity>

        <AppButton
          title="Manual Weight Entry"
          onPress={() => { }}
          bgColor={Colors.red1}
          textColor={Colors.white}
          textStyle={styles.buttonTextStyle}
          style={styles.manualEntryButton}
        />
      </ScrollView>
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  weightText: { textAlign: 'center' },
  numberText: {
    fontSize: moderateScale(74),
    fontFamily: Fonts.SyneBold,
  },
  unitText: {
    fontSize: moderateScale(24),
    fontFamily: Fonts.SyneBold,
  },
  dateText: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginTop: moderateScale(10),
    color: Colors.red1,
  },
  bodyImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'stretch',
    borderRadius: moderateScale(22),
  },
  bodyImageContainer: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: moderateScale(22),
    borderWidth: 1,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: moderateScale(10),
  },
  descriptionText: {
    fontSize: moderateScale(11),
    fontFamily: Fonts.OutfitRegular,
    color: Colors.red1,
    textAlign: 'center',
    maxWidth: '77%',
    alignSelf: 'center',
    marginTop: moderateScale(10),
  },
  scanningTitle: {
    fontSize: moderateScale(20),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginTop: moderateScale(16),
  },
  instructionText: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.OutfitRegular,
    textAlign: 'center',
    marginTop: moderateScale(20),
    paddingHorizontal: moderateScale(30),
  },
  progressBarBackground: {
    height: moderateScale(10),
    width: '80%',
    backgroundColor: Colors.white7,
    borderRadius: moderateScale(10),
    alignSelf: 'center',
    marginTop: moderateScale(20),
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.red1,
    borderRadius: moderateScale(10),
  },
  scrollContent: {
  },
  buttonTextStyle: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitSemiBold,
  },
  manualEntryButton: {
    marginTop: moderateScale(10),
    alignSelf: 'center',
    width: '90%',
  },
});

