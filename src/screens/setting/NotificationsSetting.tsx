import React, { useEffect, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Alert, ScrollView, StyleSheet, Switch, TouchableOpacity, View } from 'react-native';
import { Colors, Fonts, Sizes } from '@styles';
import { useTheme } from '@context/ThemeContext';
import { AppAlert, AppBackClose, AppLoader, AppText, AppView } from '@components/shared';
import { moderateScale } from 'react-native-size-matters';
import { useProfileSetting, useUpdateProfileSettings } from '@customHooks';

export default function NotificationsSetting() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { theme } = useTheme();

  const [notifications, setNotifications] = useState([
    { key: 'updates', label: 'Updates / News / Podcast', value: false },
    { key: 'hci', label: 'HAi Alerts', value: false },
    { key: 'exercise', label: 'Exercise alerts', value: false },
    { key: 'lane1', label: 'Nutrition Alerts', value: false },
    { key: 'lane2', label: 'Coaching Alerts / Messages', value: false },
    { key: 'lane3', label: 'Giveaway Alerts', value: false },
    { key: 'lane4', label: 'Lore Alerts', value: false },
    { key: 'newProduct', label: 'New Product Alerts', value: false },
  ]);

  const [originalNotifications, setOriginalNotifications] = useState([...notifications]);
  const [isChanged, setIsChanged] = useState(false);

  const { getProfileSetting, loading } = useProfileSetting();
  const { updateSettings, loading: updating } = useUpdateProfileSettings();

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await getProfileSetting();
        if (response?.status && response.data) {
          const apiData = response.data;

          const keyMapping: Record<string, string> = {
            updates: 'updates_news',
            hci: 'hai_alerts',
            exercise: 'exercise_alerts',
            lane1: 'nutrition_alerts',
            lane2: 'coaching_alerts',
            lane3: 'giveaway_alerts',
            lane4: 'lore_alerts',
            newProduct: 'new_product_alerts',
          };

          const updatedNotifications = notifications.map(item => {
            const apiKey = keyMapping[item.key];
            return apiKey ? { ...item, value: !!apiData[apiKey] } : item;
          });

          setNotifications(updatedNotifications);
          setOriginalNotifications(updatedNotifications.map(item => ({ ...item })));
          setIsChanged(false);
        }
      } catch (err) {
        console.log('Error fetching notifications:', err);
      }
    };

    fetchSettings();
  }, []);

  const toggleSwitch = (index: number) => {
    const newList = [...notifications];
    newList[index].value = !newList[index].value;
    setNotifications(newList);

    const hasChanges = newList.some(
      (item, i) => item.value !== originalNotifications[i].value
    );
    setIsChanged(hasChanges);

    const currentItem = newList[index];
    if (!currentItem.value && (currentItem.key === 'updates' || currentItem.key === 'hci')) {
      Alert.alert(
        `"Sapien Eleven" Would Like To Send You Notifications`,
        'Notifications may include alerts, sounds, and icon badges. These can be configured in Settings.',
        [
          { text: "Don't Allow", style: 'cancel' },
          {
            text: 'Allow',
            onPress: () => {
              const allowList = [...newList];
              allowList[index].value = true;
              setNotifications(allowList);
              const hasChangesAfter = allowList.some(
                (item, i) => item.value !== originalNotifications[i].value
              );
              setIsChanged(hasChangesAfter);
            }
          }
        ],
        { cancelable: false }
      );
    }
  };

  const saveChanges = async () => {
    try {
      const payload = {
        updates_news: notifications.find(n => n.key === 'updates')?.value || false,
        hai_alerts: notifications.find(n => n.key === 'hci')?.value || false,
        exercise_alerts: notifications.find(n => n.key === 'exercise')?.value || false,
        nutrition_alerts: notifications.find(n => n.key === 'lane1')?.value || false,
        coaching_alerts: notifications.find(n => n.key === 'lane2')?.value || false,
        giveaway_alerts: notifications.find(n => n.key === 'lane3')?.value || false,
        lore_alerts: notifications.find(n => n.key === 'lane4')?.value || false,
        new_product_alerts: notifications.find(n => n.key === 'newProduct')?.value || false,
      };

      const response = await updateSettings(payload);

      if (response?.status) {
        AppAlert.show("success", "Notification settings updated successfully");
        setOriginalNotifications([...notifications]); 
        setIsChanged(false);
        navigation.goBack();
      } else {
        AppAlert.show("error", "Failed to update settings");
      }
    } catch (err) {
      AppAlert.show("error", "An error occurred while updating settings");
    }
  };

  return (
    <AppView style={[styles.container, { paddingTop: insets.top }]}>
      <AppLoader visible={loading || updating} />
      <AppBackClose onPress={() => navigation.goBack()} onClose={() => navigation.goBack()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <AppText style={styles.title}>Notifications</AppText>

        {notifications.map((item, index) => (
          <View key={item.key} style={[styles.notificationItem, { backgroundColor: theme.level2 }]}>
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
          onPress={saveChanges}
          disabled={!isChanged}
          style={[styles.btn, { backgroundColor: isChanged ? Colors.red1 : theme.appBackground1 }]}>
          <AppText style={[styles.saveText, { color: isChanged ? Colors.white : theme.text }]}>
            Save Changes
          </AppText>
        </TouchableOpacity>
        <View style={styles.bottomPadding} />
      </ScrollView>
    </AppView>
  );
}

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
    marginBottom: moderateScale(50)
  },
  btn: {
    borderWidth: 2.3,
    borderColor: Colors.red1,
    borderRadius: 13,
    padding: Sizes.padding2,
    marginTop: Sizes.padding1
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
