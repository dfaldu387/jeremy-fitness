import React, { useEffect, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScrollView, StyleSheet, Switch, TouchableOpacity, View } from 'react-native';
import { Colors, Fonts, Sizes } from '@styles';
import { useTheme } from '@context/ThemeContext';
import { AppAlert, AppBackClose, AppLoader, AppText, AppView } from '@components/shared';
import { moderateScale } from 'react-native-size-matters';
import { useProfileSetting, useUpdateProfileSettings } from '@customHooks';

const Reminders = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { theme } = useTheme();

  const [notifications, setNotifications] = useState([
    { key: 'hci', label: 'HAi Reminders', value: false },
    { key: 'exercise', label: 'Coaching Reminders', value: false },
    { key: 'lane1', label: 'S11 Reminders', value: false },
    { key: 'lane2', label: 'Drink Water', value: false },
    { key: 'lane3', label: 'Stand / Move', value: false },
    { key: 'lane4', label: 'Sleep', value: false },
  ]);
  const [originalNotifications, setOriginalNotifications] = useState([...notifications]);
  const [isChanged, setIsChanged] = useState(false);

  const { getProfileSetting, loading } = useProfileSetting();
  const { updateSettings, loading: updating } = useUpdateProfileSettings();

  const toggleSwitch = (index: number) => {
    const newList = [...notifications];
    newList[index].value = !newList[index].value;
    setNotifications(newList);
    const hasChanges = newList.some(
      (item, i) => item.value !== originalNotifications[i].value
    );
    setIsChanged(hasChanges);
  };

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await getProfileSetting();
        if (response?.status && response.data) {
          const apiData = response.data;

          const keyMapping: Record<string, string> = {
            hci: 'hci_reminders',
            exercise: 'coaching_reminders',
            lane1: 'sit_reminders',
            lane2: 'drink_water_reminders',
            lane3: 'stand_move_reminders',
            lane4: 'sleep_reminders',
          };


          const updatedNotifications = notifications.map((item) => {
            const apiKey = keyMapping[item.key];
            return apiKey ? { ...item, value: !!apiData[apiKey] } : item;
          });

          setNotifications(updatedNotifications);
          setOriginalNotifications(updatedNotifications.map(item => ({ ...item })));
          setIsChanged(false);
        }
      } catch (err) {
        AppAlert.show('error', 'Error fetching reminder settings');
      }
    };

    fetchSettings();
  }, []);

  const handleSave = async () => {
    try {
      const payload = {
        hci_reminders: notifications.find((n) => n.key === 'hci')?.value || false,
        coaching_reminders: notifications.find((n) => n.key === 'exercise')?.value || false,
        sit_reminders: notifications.find((n) => n.key === 'lane1')?.value || false,
        drink_water_reminders: notifications.find((n) => n.key === 'lane2')?.value || false,
        stand_move_reminders: notifications.find((n) => n.key === 'lane3')?.value || false,
        sleep_reminders: notifications.find((n) => n.key === 'lane4')?.value || false,
      };

      const response = await updateSettings(payload);

      if (response?.status) {
        AppAlert.show('success', 'Reminder settings updated successfully');
        setOriginalNotifications([...notifications]);
        setIsChanged(false);
        navigation.goBack();
      } else {
        AppAlert.show('error', 'Failed to update reminders');
      }
    } catch (err) {
      AppAlert.show('error', 'An error occurred while updating reminders');
    }
  };

  return (
    <AppView style={[styles.container, { paddingTop: insets.top }]}>
      <AppLoader visible={loading || updating} />

      <AppBackClose onPress={() => navigation.goBack()} onClose={() => navigation.goBack()} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <AppText style={styles.title}>Reminders</AppText>

        {notifications.map((item, index) => (
          <View
            key={item.key}
            style={[styles.notificationItem, { backgroundColor: theme.level2 }]}>
            <AppText style={styles.label}>{item.label}</AppText>
            <Switch
              trackColor={{ false: theme.appBackground1, true: Colors.red1 }}
              thumbColor={theme.text}
              ios_backgroundColor={theme.level3}
              onValueChange={() => toggleSwitch(index)}
              value={item.value}
            />
          </View>
        ))}

        <TouchableOpacity
          onPress={handleSave}
          disabled={!isChanged}
          style={[
            styles.btn,
            { backgroundColor: isChanged ? Colors.red1 : theme.appBackground1 },
          ]}>
          <AppText
            style={[
              styles.saveText,
              { color: isChanged ? Colors.white : theme.text },
            ]}>
            Save Changes
          </AppText>
        </TouchableOpacity>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </AppView>
  );
};

export default Reminders;

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: {
    paddingHorizontal: Sizes.padding1
  },
  title: {
    fontSize: moderateScale(20),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginTop: Sizes.padding2,
    marginBottom: moderateScale(50),
  },
  btn: {
    borderWidth: 2.3,
    borderColor: Colors.red1,
    borderRadius: 13,
    padding: Sizes.padding2,
    marginTop: Sizes.padding1,
  },
  saveText: {
    textAlign: 'center',
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(17),
  },
  notificationItem: {
    paddingVertical: moderateScale(14),
    paddingHorizontal: Sizes.padding2,
    borderRadius: Sizes.padding2,
    marginBottom: Sizes.padding1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: moderateScale(15),
    fontFamily: Fonts.SyneBold,
  },
  bottomPadding: {
    paddingBottom: 70
  }
});
