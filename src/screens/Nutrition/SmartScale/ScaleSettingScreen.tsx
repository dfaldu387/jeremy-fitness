import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Modal,
  TextInput,
} from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { AppText, AppView } from '@components/shared';
import { Colors, Fonts } from '@styles';
import { CommonHeaderNewsContents } from '@components/custom';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { moderateScale } from 'react-native-size-matters';
import { useNavigation } from '@react-navigation/native';
import { Profile, Weight } from '@svgs/index';

export default function ScaleSettingScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const [visibleModal, setVisibleModal] = useState<number | null>(null);
  const [deviceFound, setDeviceFound] = useState<boolean>(false);

  const closeAll = () => {
    setVisibleModal(null);
    setDeviceFound(false);
  };

  useEffect(() => {
    if (visibleModal === 5) {
      setDeviceFound(false);
      const timer = setTimeout(() => {
        setDeviceFound(true);
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [visibleModal]);

  return (
    <AppView
      style={[
        styles.container,
        { backgroundColor: theme.homeBg, paddingTop: insets.top },
      ]}>
      <SafeAreaView style={[styles.container, { backgroundColor: theme.appBackground1 }]}>
        <CommonHeaderNewsContents type="smartScale" />

        <AppText style={styles.title}>Smart Scale Settings</AppText>

        <View style={styles.settingContainer}>
          <TouchableOpacity onPress={() => setVisibleModal(1)}>
            <Weight height={60} width={60} fill={Colors.gray8} />
            <AppText style={[styles.settingText, { color: theme.text }]}>
              Device
            </AppText>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() =>
              navigation.navigate('SmartScaleHomeStack', {
                screen: 'SmartScaleSettingsScreen',
              })
            }>
            <Profile height={60} width={60} fill={Colors.gray8} />
            <AppText style={[styles.settingText, { color: theme.text }]}>
              Settings
            </AppText>
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.addDeviceContainer,
            { paddingBottom: insets.bottom + moderateScale(100) }]}>
          <TouchableOpacity onPress={() => setVisibleModal(5)}>
            <AppText style={styles.addDeviceText}>Add New Device</AppText>
          </TouchableOpacity>
        </View>

        <Modal visible={visibleModal === 1} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View
              style={[
                styles.modalBox,
                { backgroundColor: theme.appBackground5 },
              ]}>
              <View style={styles.modalHeader}>
                <AppText style={styles.modalTitle}>Device</AppText>

                <TouchableOpacity
                  style={styles.closeIconWrapper}
                  onPress={closeAll}>
                  <AppText style={styles.closeText}>✕</AppText>
                </TouchableOpacity>
              </View>
              <View style={styles.deviceInfoContainer}>
                <Weight width={111} height={111} style={styles.iconCenter} />

                <TouchableOpacity
                  onPress={() => setVisibleModal(2)}
                  style={styles.row}>
                  <AppText style={[styles.label, { color: theme.text }]}>
                    Device Name
                  </AppText>
                  <AppText style={styles.value}>MY_S11_SCALE </AppText>
                </TouchableOpacity>

                <View style={styles.row}>
                  <AppText style={[styles.label, { color: theme.text }]}>
                    MAC
                  </AppText>
                  <AppText style={styles.value}>B4:56:5D:5E:1D:DF</AppText>
                </View>

                <View style={styles.row}>
                  <AppText style={[styles.label, { color: theme.text }]}>
                    Firmware Version
                  </AppText>
                  <AppText style={styles.value}>A1.01.1</AppText>
                </View>

                <TouchableOpacity
                  style={styles.deleteBtnWrapper}
                  onPress={() => setVisibleModal(3)}>
                  <AppText style={[styles.deleteText, { color: Colors.red1 }]}>
                    Delete Device
                  </AppText>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        <Modal visible={visibleModal === 2} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalBox, { backgroundColor: theme.appBackground5 }]}>
              <View style={styles.modalHeader}>
                <AppText style={styles.modalTitle}>Device</AppText>
                <TouchableOpacity
                  style={styles.closeIconWrapper}
                  onPress={closeAll}>
                  <AppText style={styles.closeText}>✕</AppText>
                </TouchableOpacity>
              </View>

              <Weight width={111} height={111} style={styles.iconCenter} />
              <View style={styles.modifyDeviceContainer}>
                <AppText style={styles.subTitle}>Modify Device Name</AppText>
                <TextInput
                  placeholder="Device Name"
                  placeholderTextColor={Colors.disabledGray}
                  style={[
                    styles.input,
                    styles.deviceNameInput,
                    {
                      borderColor: theme.text,
                      backgroundColor: theme.text,
                    },
                  ]}
                />
                <View style={styles.btnRow}>
                  <TouchableOpacity
                    style={[styles.modalBtn, styles.cancelBtn]}
                    onPress={closeAll}>
                    <AppText style={styles.btnText}>Cancel</AppText>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalBtn, styles.confirmBtn]}
                    onPress={closeAll}>
                    <AppText style={styles.btnText}>Confirm</AppText>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        </Modal>

        <Modal visible={visibleModal === 3} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View
              style={[styles.modalBox, { backgroundColor: theme.appBackground5 }]}>
              <View style={styles.modalHeader}>
                <AppText style={styles.modalTitle}>Device</AppText>
                <TouchableOpacity
                  style={styles.closeIconWrapper}
                  onPress={closeAll}>
                  <AppText style={styles.closeText}>✕</AppText>
                </TouchableOpacity>
              </View>

              <Weight width={111} height={111} style={styles.iconCenter} />
              <AppText style={[styles.subTitle, { color: theme.text }]}>
                Delete Device
              </AppText>

              <View style={styles.btnRow}>
                <TouchableOpacity
                  style={[styles.modalBtn, styles.cancelBtn]}
                  onPress={closeAll}>
                  <AppText style={styles.btnText}>Cancel</AppText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalBtn, styles.confirmBtn]}
                  onPress={() => setVisibleModal(4)}>
                  <AppText style={styles.btnText}>Confirm</AppText>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        <Modal visible={visibleModal === 4} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalBox, { backgroundColor: theme.appBackground5 }]}>
              <View style={styles.modalHeader}>
                <AppText style={styles.modalTitle}>Device</AppText>
                <TouchableOpacity
                  style={styles.closeIconWrapper}
                  onPress={closeAll}>
                  <AppText style={styles.closeText}>✕</AppText>
                </TouchableOpacity>
              </View>

              <Weight width={111} height={111} style={styles.iconCenter} />
              <AppText style={[styles.subTitle, { color: theme.text }]}>
                Device Deleted
              </AppText>

              <TouchableOpacity
                style={[styles.modalBtn, styles.confirmBtn, styles.addNewBtn]}
                onPress={() => setVisibleModal(5)}>
                <AppText style={styles.btnText}>Add New Device</AppText>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        <Modal visible={visibleModal === 5} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalBox, { backgroundColor: theme.appBackground5 }]}>
              <View style={styles.modalHeader}>
                <AppText style={styles.modalTitle}>Add New Device</AppText>
                <TouchableOpacity
                  style={styles.closeIconWrapper}
                  onPress={closeAll}>
                  <AppText style={styles.closeText}>✕</AppText>
                </TouchableOpacity>
              </View>

              <Weight width={111} height={111} style={styles.iconCenter} />

              {!deviceFound ? (
                <>
                  <AppText style={[styles.subTitle, { color: theme.text }]}>
                    Searching for Device
                  </AppText>
                  <AppText style={[styles.descText, { color: theme.text }]}>
                    Make sure bluetooth is on and device is nearby.
                  </AppText>
                </>
              ) : (
                <>
                  <AppText style={[styles.subTitle, { color: theme.text }]}>
                    Device Found
                  </AppText>
                  <AppText
                    style={[
                      styles.deviceName,
                      styles.deviceNameMargin,
                      { color: theme.text }]}>
                    MY_S11_SCALE
                  </AppText>
                  <TouchableOpacity
                    style={[
                      styles.modalBtn,
                      styles.confirmBtn,
                      styles.connectBtn,
                    ]}
                    onPress={closeAll}>
                    <AppText style={styles.btnText}>Connect Device</AppText>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>
        </Modal>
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
  settingContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: moderateScale(40),
    gap: moderateScale(60),
    alignItems: 'center',
  },
  settingText: {
    textAlign: 'center',
    marginTop: moderateScale(8),
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(14),
  },
  addDeviceContainer: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    alignItems: 'center',
  },
  addDeviceText: {
    fontFamily: Fonts.SyneBold,
    color: Colors.red1,
    fontSize: moderateScale(14),
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.black20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBox: {
    width: '85%',
    borderRadius: moderateScale(14),
    paddingVertical: moderateScale(20),
    paddingHorizontal: moderateScale(16),
    alignItems: 'center',
  },
  closeIconWrapper: {
    backgroundColor: Colors.black21,
    borderRadius: 10,
    width: moderateScale(34),
    height: moderateScale(34),
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalHeader: {
    position: 'absolute',
    top: moderateScale(-40),
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(20),
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.SyneBold,
    color: Colors.white,
  },
  closeText: {
    color: Colors.red1,
    fontSize: moderateScale(14),
  },
  iconCenter: {
    marginTop: moderateScale(10),
    marginBottom: moderateScale(15),
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginVertical: moderateScale(5),
  },
  label: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitSemiBold,
  },
  value: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitRegular,
    color: Colors.gray8,
  },
  deleteBtnWrapper: {
    marginTop: moderateScale(15),
  },
  deleteText: {
    fontFamily: Fonts.SyneBold,
    color: Colors.red1,
    fontSize: moderateScale(14),
  },
  subTitle: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitSemiBold,
    color: Colors.white,
    marginTop: moderateScale(10),
  },
  descText: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitRegular,
    color: Colors.white,
    marginTop: moderateScale(8),
    textAlign: 'center',
  },
  input: {
    width: '100%',
    height: moderateScale(40),
    borderWidth: 1,
    borderColor: Colors.gray8,
    borderRadius: 8,
    paddingHorizontal: 16,
    color: Colors.disabledGray,
    marginTop: moderateScale(8),
  },
  btnRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: moderateScale(15),
    width: '100%',
  },
  modalBtn: {
    width: '40%',
    paddingVertical: moderateScale(8),
    borderRadius: 6,
    alignItems: 'center',
  },
  cancelBtn: {
    backgroundColor: Colors.gray8,
  },
  confirmBtn: {
    backgroundColor: Colors.red1,
  },
  btnText: {
    fontFamily: Fonts.OutfitSemiBold,
    color: Colors.white,
    fontSize: moderateScale(13),
  },
  addNewBtn: {
    marginTop: moderateScale(15),
    width: '60%',
  },
  deviceName: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitSemiBold,
    marginBottom: moderateScale(10),
  },
  connectBtn: {
    marginTop: moderateScale(20),
    width: '70%',
  },
  deviceInfoContainer: {
    gap: moderateScale(20),
    alignItems: 'center',
  },
  modifyDeviceContainer: {
    gap: moderateScale(10),
    alignItems: 'center',
    backgroundColor: Colors.black8,
    paddingHorizontal: moderateScale(10),
    paddingVertical: moderateScale(15),
    borderRadius: moderateScale(8),
  },
  deviceNameInput: {
    width: 250,
  },
  deviceNameMargin: {
    marginTop: moderateScale(15),
  },
});
