import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Text,
  Switch,
} from 'react-native';
import { BlurView } from '@react-native-community/blur';
import { moderateScale } from 'react-native-size-matters';
import { Colors, Fonts, screenWidth } from '@styles';
import { useTheme } from '@context/ThemeContext';

export default function RepeatDaysModal({ onClose, onConfirm }) {
  const { theme } = useTheme();

  const [days, setDays] = useState({
    Sunday: false,
    Monday: false,
    Tuesday: false,
    Wednesday: false,
    Thursday: false,
    Friday: false,
    Saturday: false,
  });

  const toggleDay = (day) => {
    setDays((prev) => ({ ...prev, [day]: !prev[day] }));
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
        <Text style={[styles.headerTitle, { color: Colors.white }]}>Repeat</Text>
        <TouchableOpacity onPress={onClose} style={[styles.closeButton, { backgroundColor: theme.appBackground8 }]}>
          <Text style={[styles.closeText, { color: Colors.red1 }]}>✕</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.modalContainer, { backgroundColor: theme.appBackground7 }]}>
        <View style={[styles.selectDaysContainer]}>
          <Text style={[styles.selectDaysText, { color: theme.text }]}>Select Days</Text>
        </View>

        {Object.keys(days).map((day) => (
          <View
            key={day}
            style={[styles.dayRow, { backgroundColor: theme.appBackground8 }]}>
            <Text style={[styles.dayText, { color: theme.text }]}>{day}</Text>
            <Switch
              trackColor={{ false: Colors.black, true: Colors.red1 }}
              thumbColor={days[day] ? Colors.white : Colors.white6}
              ios_backgroundColor={Colors.gray17}
              onValueChange={() => toggleDay(day)}
              value={days[day]}
            />
          </View>
        ))}

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.cancelButton, { backgroundColor: theme.appBackground8 }]}
            onPress={onClose}>
            <Text style={[styles.buttonText, { color: theme.text }]}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.confirmButton, { backgroundColor: Colors.red1 }]}
            onPress={() => onConfirm(days)}>
            <Text style={[styles.buttonText, { color: Colors.white }]}>Confirm</Text>
          </TouchableOpacity>
        </View>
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
    marginBottom: moderateScale(8),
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
  },
  selectDaysContainer: {
    borderRadius: moderateScale(10),
    marginBottom: moderateScale(6),
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectDaysText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(14),
  },
  dayRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: moderateScale(10),
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(15),
    marginBottom: moderateScale(10),
  },
  dayText: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(14),
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: moderateScale(20),
  },
  cancelButton: {
    flex: 1,
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(14),
    marginRight: moderateScale(10),
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmButton: {
    flex: 1,
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(14),
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(14),
  },
});
