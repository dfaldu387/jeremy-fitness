import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
} from 'react-native';
import { BlurView } from '@react-native-community/blur';
import { useTheme } from '@context/ThemeContext';
import { AppText } from '@components/shared';
import { Colors, Fonts, screenWidth } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import Slider from '@react-native-community/slider';

interface SetTargetModalProps {
  onClose: () => void;
}

export default function SetTargetModal({ onClose }: SetTargetModalProps) {
  const { theme } = useTheme();
  const [targetWeight, setTargetWeight] = useState<number>(183.0);

  const minWeight: number = 180;
  const maxWeight: number = 186;
  const lowThreshold: number = 181.1;
  const highThreshold: number = 190.9;

  const getSliderColor = (weight: number): string => {
    if (weight < lowThreshold) return Colors.blue028BD0;
    if (weight > highThreshold) return Colors.red1;
    return Colors.tertiary9;
  };

  const generateScaleMarkers = (): number[] => {
    const markers: number[] = [];
    for (let i = minWeight; i <= maxWeight; i++) {
      markers.push(i);
    }
    return markers;
  };

  return (
    <View style={styles.container}>
      <BlurView
        blurType="dark"
        blurAmount={10}
        style={styles.blurView}
        reducedTransparencyFallbackColor={Colors.black}
      />

      <View style={styles.headerOutside}>
        <AppText style={[styles.headerTitle, { color: Colors.white }]}>
          Set Target
        </AppText>
        <TouchableOpacity
          onPress={onClose}
          style={[styles.closeButton, { backgroundColor: theme.appBackground8 }]}>
          <AppText style={styles.closeText}>✕</AppText>
        </TouchableOpacity>
      </View>

      <View style={[styles.modalContent, { backgroundColor: theme.appBackground3 }]}>
        <View style={styles.lastWeightBox}>
          <AppText style={[styles.lastWeightLabel, { color: theme.text, fontSize: moderateScale(16), fontFamily: Fonts.OutfitMedium }]}>
            Last Weight
          </AppText>
          <AppText style={[styles.lastWeightDate, { color: theme.text }]}>
            May 5, 2025
          </AppText>
          <AppText style={[styles.lastWeightValue, { color: theme.text, fontSize: moderateScale(15), fontFamily: Fonts.OutfitRegular }]}>
            181.8 lb
          </AppText>

          <View style={styles.rangeRow}>
            <View style={styles.rangeItem}>
              <AppText style={[styles.rangeValue, { color: theme.text }]}>
                {lowThreshold} lb
              </AppText>
            </View>
            <View style={styles.rangeItem}>
              <AppText style={[styles.rangeValue, { color: theme.text }]}>
                {highThreshold} lb
              </AppText>
            </View>
          </View>

          <View style={styles.colorBarContainer}>
            <View style={styles.colorBar}>
              <View
                style={[
                  styles.colorSegment,
                  { backgroundColor: Colors.blue028BD0, flex: 1 },
                ]}
              />
              <View
                style={[
                  styles.colorSegment,
                  { backgroundColor: Colors.tertiary9, flex: 1 },
                ]}
              />
              <View
                style={[
                  styles.colorSegment,
                  { backgroundColor: Colors.red1, flex: 1 },
                ]}
              />
            </View>
          </View>

          <View style={styles.labelsRow}>
            <AppText style={[styles.labelText, { color: theme.text }]}>
              Low
            </AppText>
            <AppText style={[styles.labelText, { color: theme.text, paddingHorizontal: moderateScale(20) }]}>
              Standard
            </AppText>
            <AppText style={[styles.labelText, { color: theme.text }]}>
              High
            </AppText>
          </View>
        </View>

        <AppText style={[styles.targetWeightDisplay, { color: theme.text }]}>
          {targetWeight.toFixed(1)} lb
        </AppText>

        <View style={styles.scaleContainer}>
          {generateScaleMarkers().map((marker: number, index: number) => (
            <View key={index} style={styles.markerGroup}>
              <View
                style={[
                  styles.markerLine,
                  { backgroundColor: theme.text1 },
                  marker === Math.round(targetWeight) &&
                  styles.activeMarker,
                ]}
              />
              <AppText
                style={[
                  styles.markerText,
                  { color: theme.text },
                  marker === Math.round(targetWeight) &&
                  styles.activeMarkerText,
                ]}>
                {marker}
              </AppText>
            </View>
          ))}
        </View>

        <Slider
          style={styles.slider}
          minimumValue={minWeight}
          maximumValue={maxWeight}
          value={targetWeight}
          onValueChange={setTargetWeight}
          minimumTrackTintColor={getSliderColor(targetWeight)}
          maximumTrackTintColor={Colors.gray12}
          thumbTintColor={getSliderColor(targetWeight)}
        />

        <TouchableOpacity style={styles.confirmButton} onPress={onClose}>
          <AppText style={styles.confirmButtonText}>Confirm</AppText>
        </TouchableOpacity>

        <AppText style={[styles.disclaimer, { color: theme.text }]}>
          Initial value description: After you set a goal or change the
          goal, the first weight measured will be set as the initial value.
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  blurView: {
    ...StyleSheet.absoluteFillObject,
  },
  headerOutside: {
    width: screenWidth * 0.9,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(14),
  },
  closeButton: {
    borderRadius: moderateScale(10),
    height: moderateScale(34),
    width: moderateScale(34),
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontSize: moderateScale(20),
    fontWeight: 'bold',
    color: Colors.red1,
  },
  modalContent: {
    width: '90%',
    borderRadius: moderateScale(10),
    paddingVertical: moderateScale(20),
    paddingHorizontal: moderateScale(25),
    marginTop: moderateScale(4),
  },
  lastWeightBox: {
    alignItems: 'center',
  },
  lastWeightLabel: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitSemiBold,
    marginBottom: moderateScale(4),
  },
  lastWeightDate: {
    fontSize: moderateScale(10),
    fontFamily: Fonts.OutfitLight,
    marginBottom: moderateScale(12),
  },
  lastWeightValue: {
    fontSize: moderateScale(24),
    fontFamily: Fonts.OutfitBold,
    marginBottom: moderateScale(20),
  },
  rangeRow: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    width: '100%',
    marginBottom: moderateScale(4),

  },
  rangeItem: {
    alignItems: 'center',
  },
  rangeValue: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.OutfitRegular,
  },
  colorBarContainer: {
    width: '100%',
    marginBottom: moderateScale(8),
  },
  colorBar: {
    flexDirection: 'row',
    height: moderateScale(6),
    borderRadius: moderateScale(3),
    overflow: 'hidden',
  },
  colorSegment: {
    height: '100%',
  },
  labelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    width: '100%',
    paddingHorizontal: moderateScale(0),
  },
  labelText: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.OutfitRegular,
  },
  targetWeightDisplay: {
    fontSize: moderateScale(32),
    fontFamily: Fonts.OutfitBold,
    textAlign: 'center',
    marginVertical: moderateScale(20),
  },
  scaleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: moderateScale(10),
    paddingHorizontal: moderateScale(10),
  },
  markerGroup: {
    alignItems: 'center',
  },
  markerLine: {
    width: moderateScale(2),
    height: moderateScale(30),
    marginBottom: moderateScale(8),
  },
  activeMarker: {
    backgroundColor: Colors.white,
    height: moderateScale(40),
  },
  markerText: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitRegular,
  },
  activeMarkerText: {
    color: Colors.white,
    fontFamily: Fonts.OutfitBold,
  },
  slider: {
    width: '100%',
    height: moderateScale(40),
    marginBottom: moderateScale(20),
  },
  confirmButton: {
    backgroundColor: Colors.red1,
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(14),
    alignItems: 'center',
    marginBottom: moderateScale(16),
    width: '50%',
    alignSelf: 'center',
  },
  confirmButtonText: {
    color: Colors.white,
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitBold,
  },
  disclaimer: {
    fontSize: moderateScale(10),
    fontFamily: Fonts.OutfitRegular,
    lineHeight: moderateScale(16),
    paddingHorizontal: moderateScale(10),
  },
});
