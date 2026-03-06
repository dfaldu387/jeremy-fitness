import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Text,
} from 'react-native';
import { BlurView } from '@react-native-community/blur';
import { moderateScale } from 'react-native-size-matters';
import { Colors, Fonts, screenWidth } from '@styles';
import { useTheme } from '@context/ThemeContext';

export default function SwitchUnitsModal({ onClose }) {
  const { theme } = useTheme();

  const [heightUnit, setHeightUnit] = useState('cm');
  const [weightUnit, setWeightUnit] = useState('kg');

  return (
    <View style={styles.container}>
      <BlurView
        blurType="dark"
        blurAmount={10}
        style={styles.blurView}
        reducedTransparencyFallbackColor={Colors.black}
      />

      <View style={styles.headerOutside}>
        <Text style={[styles.headerTitle, { color: Colors.white }]}>Switch Unit</Text>
        <TouchableOpacity onPress={onClose} style={[styles.closeButton, { backgroundColor: theme.appBackground8 }]}>
          <Text style={[styles.closeText, { color: Colors.red1 }]}>✕</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.modalContainer, { backgroundColor: theme.appBackground3 }]}>
        <View style={styles.unitRow}>
          <Text style={[styles.unitLabel, { color: theme.text }]}>Height Units</Text>
          <View style={styles.optionsRow}>
            {['cm', 'inch'].map((unit) => {
              const selected = heightUnit === unit;
              return (
                <TouchableOpacity
                  key={unit}
                  onPress={() => setHeightUnit(unit)}
                  style={[
                    styles.unitOption,
                    selected && { borderColor: Colors.red1 },
                  ]}
                  activeOpacity={0.7}>
                  <Text style={[styles.unitOptionText, { color: theme.text }]}>
                    {unit}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.unitRow}>
          <Text style={[styles.unitLabel, { color: theme.text }]}>Weight Units</Text>
          <View style={styles.optionsRow}>
            {['kg', 'lb'].map((unit) => {
              const selected = weightUnit === unit;
              return (
                <TouchableOpacity
                  key={unit}
                  onPress={() => setWeightUnit(unit)}
                  style={[
                    styles.unitOption,
                    selected && { borderColor: Colors.red1 },
                  ]}
                  activeOpacity={0.7}>
                  <Text style={[styles.unitOptionText, { color: theme.text }]}>
                    {unit}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <TouchableOpacity style={[styles.confirmButton, { backgroundColor: Colors.red1 }]}>
          <Text style={styles.confirmButtonText}>Confirm</Text>
        </TouchableOpacity>

        <Text style={[styles.instructionText, { color: theme.text }]}>
          Some devices do not suppose switching units through the APP.{"\n"}
          Instead press the UNIT button on the bottom of the scale or under the battery cover.
        </Text>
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
  },
  modalContainer: {
    width: '90%',
    borderRadius: moderateScale(10),
    paddingVertical: moderateScale(20),
    paddingHorizontal: moderateScale(25),
    marginTop: moderateScale(4),
  },
  unitRow: {
    marginBottom: moderateScale(20),
  },
  unitLabel: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(14),
    marginBottom: moderateScale(8),
  },
  optionsRow: {
    flexDirection: 'row',
    alignSelf: 'center'
  },
  unitOption: {
    paddingVertical: moderateScale(8),
    paddingHorizontal: moderateScale(16),
    borderRadius: moderateScale(10),
    borderWidth: 1,
    borderColor: 'transparent',
    marginRight: moderateScale(10),
  },
  unitOptionText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
  },
  confirmButton: {
    alignSelf: 'center',
    paddingVertical: moderateScale(14),
    paddingHorizontal: moderateScale(60),
    borderRadius: moderateScale(10),
    marginBottom: moderateScale(15),
  },
  confirmButtonText: {
    color: Colors.white,
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitSemiBold,
    textAlign: 'center',
  },
  instructionText: {
    fontSize: moderateScale(10),
    fontFamily: Fonts.OutfitMedium,
  },
});
