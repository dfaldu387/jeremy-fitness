import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Text,
  Switch,
  Modal,
} from 'react-native';
import { BlurView } from '@react-native-community/blur';
import { moderateScale } from 'react-native-size-matters';
import { Colors, Fonts, screenWidth } from '@styles';
import { useTheme } from '@context/ThemeContext';
import RepeatDaysModal from './Modals/RepeatDaysModal';
import DatePicker from 'react-native-date-picker';
import { AppText } from '@components/shared';
import { Arrow } from '@svgs/index';

export default function WeighingReminderModal({ onClose }) {
  const { theme } = useTheme();

  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [notificationEnabled, setNotificationEnabled] = useState(false);
  const [showRepeatModal, setShowRepeatModal] = useState(false);
  const [selectedDays, setSelectedDays] = useState({});
  const [time, setTime] = useState(new Date());
  const [timePickerVisible, setTimePickerVisible] = useState(false);

  const handleConfirmTime = (date: Date) => {
    setTime(date);
    setTimePickerVisible(false);
  };

  return (
    <>
      <View style={styles.container}>
        <BlurView
          blurType="dark"
          blurAmount={10}
          style={styles.blurView}
          reducedTransparencyFallbackColor={Colors.black}
        />

        <View style={styles.headerOutside}>
          <Text style={[styles.headerTitle, { color: Colors.white }]}>
            Weighing Reminder
          </Text>
          <TouchableOpacity
            onPress={onClose}
            style={[
              styles.closeButton,
              { backgroundColor: theme.appBackground8 },
            ]}>
            <Text style={[styles.closeText, { color: Colors.red1 }]}>✕</Text>
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.modalContainer,
            { backgroundColor: theme.appBackground8 },
          ]}>
          <View
            style={[
              styles.settingRow,
              { backgroundColor: theme.appBackground3 },
            ]}>
            <Text style={[styles.settingLabel, { color: theme.text }]}>
              Off / On
            </Text>
            <Switch
              trackColor={{ false: Colors.black, true: Colors.red1 }}
              thumbColor={reminderEnabled ? Colors.white : Colors.white6}
              ios_backgroundColor={Colors.gray17}
              onValueChange={() => setReminderEnabled(!reminderEnabled)}
              value={reminderEnabled}
            />
          </View>

          <TouchableOpacity
            style={[
              styles.settingRow,
              { backgroundColor: theme.appBackground3 },
            ]}
            onPress={() => setTimePickerVisible(true)}>
            <Text style={[styles.settingLabel, { color: theme.text }]}>
              Time
            </Text>
            <View style={styles.rowRight}>
              <Text style={[styles.settingValue, { color: theme.text }]}>
                {time.toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true,
                }).toUpperCase()}
              </Text>
              <Arrow />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.settingRow,
              { backgroundColor: theme.appBackground3 },
            ]}
            onPress={() => setShowRepeatModal(true)}>
            <Text style={[styles.settingLabel, { color: theme.text }]}>
              Repeat
            </Text>
            <View style={styles.rowRight}>
              <Text style={[styles.settingValue, { color: theme.text }]}>
                Every Day
              </Text>
              <Arrow/>
            </View>
          </TouchableOpacity>

          <View style={[styles.settingRow, { backgroundColor: theme.appBackground3 }]}>
            <Text style={[styles.settingLabel, { color: theme.text }]}>
              Reminder Notification
            </Text>
            <Switch
              trackColor={{ false: Colors.black, true: Colors.red1 }}
              thumbColor={notificationEnabled ? Colors.white : Colors.white6}
              ios_backgroundColor={Colors.gray17}
              onValueChange={() => setNotificationEnabled(!notificationEnabled)}
              value={notificationEnabled}
            />
          </View>

          <TouchableOpacity style={[styles.confirmButton, { backgroundColor: Colors.red1 }]}>
            <Text style={styles.confirmButtonText}>Confirm</Text>
          </TouchableOpacity>

          <Text style={[styles.instructionText, { color: theme.text }]}>
            Some devices do not suppose switching units through the APP.{'\n'}
            Instead press the UNIT button on the bottom of the scale or under
            the battery cover.
          </Text>
        </View>
      </View>
      {showRepeatModal && (
        <RepeatDaysModal
          onClose={() => setShowRepeatModal(false)}
          onConfirm={days => {
            setSelectedDays(days);
            setShowRepeatModal(false);
          }}
        />
      )}

      <Modal
        visible={timePickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setTimePickerVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.timePickerModal, { backgroundColor: theme.appBackground8 }]}>
            <AppText style={[styles.timePickerTitle, { color: theme.text }]}>
              Select Time
            </AppText>

            <Text style={[styles.timeValue, { color: theme.text }]}>
              {time.toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
                hour12: true,
              }).toUpperCase()}
            </Text>

            <View style={[styles.timePickerContainer, { backgroundColor: theme.appBackground7 }]}>
              <DatePicker
                mode="time"
                date={time}
                onDateChange={setTime}
                style={styles.datePicker}
              />
            </View>

            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={[styles.cancelButton, { backgroundColor: theme.appBackground7 }]}
                onPress={() => setTimePickerVisible(false)}>
                <AppText style={[styles.buttonText, { color: theme.text }]}>
                  Cancel
                </AppText>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.confirmButton, { backgroundColor: Colors.red1, paddingHorizontal: moderateScale(30) }]}
                onPress={() => handleConfirmTime(time)}>
                <AppText style={[styles.buttonText, { color: Colors.white }]}>
                  Confirm
                </AppText>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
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
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'transparent',
    marginBottom: moderateScale(20),
    paddingVertical: moderateScale(12),
    borderRadius: moderateScale(8),
    paddingHorizontal: moderateScale(10),
  },
  settingLabel: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(14),
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingValue: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(12),
    marginRight: moderateScale(5),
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
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.black18
  },
  timePickerModal: {
    width: '85%',
    borderRadius: 12,
    padding: moderateScale(10),
    alignItems: 'center',
  },
  timePickerTitle: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(16),
    textAlign: 'center',
  },
  timeValue: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(20),
    textAlign: 'center',
    marginVertical: moderateScale(2),
  },
  timePickerContainer: {
    width: '100%',
    borderRadius: 10,
    paddingVertical: moderateScale(20),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: moderateScale(16),
  },
  datePicker: {
    alignSelf: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    width: '100%',
  },
  modalButton: {
    flex: 1,
    paddingVertical: moderateScale(12),
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    alignSelf: 'center',
    paddingVertical: moderateScale(14),
    paddingHorizontal: moderateScale(30),
    borderRadius: moderateScale(10),
    marginBottom: moderateScale(15),
  },
  buttonText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(14),
  },
});
