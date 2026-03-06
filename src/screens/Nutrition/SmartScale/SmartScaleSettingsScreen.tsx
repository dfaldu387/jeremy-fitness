import React, { useState } from 'react';
import {
  StyleSheet,
  SafeAreaView,
  View,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { AppText, AppView } from '@components/shared';
import { Colors, Fonts } from '@styles';
import { CommonHeaderNewsContents } from '@components/custom';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { moderateScale } from 'react-native-size-matters';
import { useNavigation } from '@react-navigation/native';
import SwitchUnitsModal from './SwitchUnitsModal';
import WeighingReminderModal from './WeighingReminderModal';
import SetTargetModal from './Modals/SetTargetModal';
import { Arrow } from '@svgs/index';

export default function SmartScaleSettingsScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  const [bodyTypeEnabled, setBodyTypeEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [showSwitchUnitsModal, setShowSwitchUnitsModal] = useState(false);
  const [showWeighingReminderModal, setShowWeighingReminderModal] =
    useState(false);
  const [showRepeatModal, setShowRepeatModal] = useState(false);
  const [selectedDays, setSelectedDays] = useState({});
  const [showSetTargetModal, setShowSetTargetModal] = useState(false);

  return (
    <AppView
      style={[
        styles.container,
        { backgroundColor: theme.homeBg, paddingTop: insets.top },
      ]}>
      <SafeAreaView style={[styles.container, { backgroundColor: theme.appBackground1 }]}>
        <CommonHeaderNewsContents type="smartScale" />

        <AppText style={styles.title}>Smart Scale Settings</AppText>

        <View style={styles.headerRow}>
          <AppText style={[styles.modalTitle, { color: theme.text }]}>
            Settings
          </AppText>
          <TouchableOpacity
            style={[
              styles.closeIconWrapper,
              { backgroundColor: theme.appBackground8 },
            ]}
            onPress={navigation.goBack}>
            <AppText style={styles.closeText}>✕</AppText>
          </TouchableOpacity>
        </View>

        <View
          style={[styles.settingsBox, { backgroundColor: theme.appBackground8 }]}>
          <TouchableOpacity
            style={[
              styles.settingItem,
              { backgroundColor: theme.appBackground3 },
            ]}
            onPress={() => setShowSwitchUnitsModal(true)}>
            <AppText style={[styles.itemText, { color: theme.text }]}>
              Switch Units
            </AppText>
            <Arrow />
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.settingItem,
              { backgroundColor: theme.appBackground3 },
            ]}
            onPress={() => setShowSetTargetModal(true)} >
            <AppText style={[styles.itemText, { color: theme.text }]}>
              Set Target
            </AppText>
            <Arrow />
          </TouchableOpacity>

          <View
            style={[styles.settingItem, { backgroundColor: theme.appBackground3 }]}>
            <AppText style={[styles.itemText, { color: theme.text }]}>
              Body Type Assessment
            </AppText>
            <Switch
              trackColor={{ false: Colors.black, true: Colors.red1 }}
              thumbColor={bodyTypeEnabled ? Colors.white : Colors.white6}
              ios_backgroundColor={Colors.gray17}
              onValueChange={() => setBodyTypeEnabled(!bodyTypeEnabled)}
              value={bodyTypeEnabled}
            />
          </View>

          <TouchableOpacity
            style={[styles.settingItem, { backgroundColor: theme.appBackground3 }]}
            onPress={() => setShowWeighingReminderModal(true)}>
            <AppText style={[styles.itemText, { color: theme.text }]}>
              Weighing Reminder
            </AppText>
            <Arrow />
          </TouchableOpacity>

          <View
            style={[
              styles.settingItem,
              { backgroundColor: theme.appBackground3 },
            ]}>
            <AppText style={[styles.itemText, { color: theme.text }]}>
              Measuring Sound
            </AppText>
            <Switch
              trackColor={{ false: Colors.black, true: Colors.red1 }}
              thumbColor={soundEnabled ? Colors.white : Colors.white6}
              ios_backgroundColor={Colors.gray17}
              onValueChange={() => setSoundEnabled(!soundEnabled)}
              value={soundEnabled}
            />
          </View>
        </View>
      </SafeAreaView>
      {showSwitchUnitsModal && (
        <SwitchUnitsModal onClose={() => setShowSwitchUnitsModal(false)} />
      )}
      {showWeighingReminderModal && (
        <WeighingReminderModal
          onClose={() => setShowWeighingReminderModal(false)}
        />
      )}
      {showSetTargetModal && (
        <SetTargetModal onClose={() => setShowSetTargetModal(false)} />
      )}
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  title: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.DrukWideBold,
    textAlign: 'center',
    marginVertical: moderateScale(20),
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: moderateScale(30),
  },
  closeIconWrapper: {
    backgroundColor: Colors.black21,
    borderRadius: 10,
    width: moderateScale(34),
    height: moderateScale(34),
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    color: Colors.red1,
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitBold,
  },
  modalTitle: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitSemiBold,
  },
  settingsBox: {
    borderRadius: moderateScale(10),
    margin: moderateScale(20),
    marginTop: moderateScale(4),
    padding: moderateScale(12),
    paddingVertical: moderateScale(20),
  },
  settingItem: {
    borderRadius: moderateScale(10),
    padding: moderateScale(16),
    marginBottom: moderateScale(10),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
  },
});
