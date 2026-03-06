import React, { useEffect, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Alert, ScrollView, StyleSheet, Switch, TouchableOpacity, View } from 'react-native';
import { Colors, Fonts, Sizes } from '@styles';
import { useTheme } from '@context/ThemeContext';
import { AppAlert, AppBackClose, AppLoader, AppText, AppView } from '@components/shared';
import { moderateScale } from 'react-native-size-matters';
import { useProfileSetting, useUpdateProfileSettings } from '@customHooks';

const DeviceSync = () => {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation();
    const { theme } = useTheme();

    const { getProfileSetting, loading } = useProfileSetting();
    const { updateSettings, loading: updating } = useUpdateProfileSettings();

    const [notifications, setNotifications] = useState([
        { key: 'sync_iphone', label: 'Sync iPhone', value: false },
        { key: 'sync_apple_watch', label: 'Sync Apple Watch', value: false },
        { key: 'sync_apple_health_kit', label: 'Sync Apple Health Kit', value: false },
        { key: 'sync_android', label: 'Sync Android', value: false },
        { key: 'sync_android_fit', label: 'Sync Android Fit', value: false },
        { key: 'sync_samsung_smart_watch', label: 'Sync Samsung Smart Watch', value: false },
        { key: 'sync_fitbit', label: 'Sync Fitbit', value: false },
    ]);

    const [originalNotifications, setOriginalNotifications] = useState([...notifications]);
    const [isChanged, setIsChanged] = useState(false);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const response = await getProfileSetting();
                if (response?.status && response.data) {
                    const updatedNotifications = notifications.map(item => ({
                        ...item,
                        value: response.data[item.key] ?? item.value
                    }));
                    setNotifications(updatedNotifications);
                    setOriginalNotifications(updatedNotifications.map(item => ({ ...item })));
                    setIsChanged(false);
                }
            } catch (err) {
                console.log('Error fetching profile settings:', err);
            }
        };
        fetchSettings();
    }, []);

    const toggleSwitch = (index: number) => {
        const newList = [...notifications];
        const currentItem = newList[index];
        const isTurningOn = !currentItem.value;

        if (
            isTurningOn &&
            (currentItem.key === 'sync_iphone' || currentItem.key === 'sync_apple_watch')
        ) {
            Alert.alert(
                `"Sapien Eleven" Would Like To Send You Notifications`,
                'Notifications may include alerts, sounds, and icon badges. These can be configured in Settings.',
                [
                    {
                        text: "Don't Allow",
                        style: 'cancel',
                        onPress: () => {
                            newList[index].value = false;
                            setNotifications([...newList]);
                            updateIsChanged(newList);
                        }
                    },
                    {
                        text: 'Allow',
                        onPress: () => {
                            newList[index].value = true;
                            setNotifications([...newList]);
                            updateIsChanged(newList);
                        }
                    }
                ],
                { cancelable: false }
            );
        } else {
            newList[index].value = isTurningOn;
            setNotifications(newList);
            updateIsChanged(newList);
        }
    };

    const updateIsChanged = (currentList: typeof notifications) => {
        const changed = currentList.some(
            (item, index) => item.value !== originalNotifications[index]?.value
        );
        setIsChanged(changed);
    };

    const saveChanges = async () => {
        try {
            const payload = notifications.reduce((acc, curr) => {
                acc[curr.key] = curr.value;
                return acc;
            }, {} as Record<string, boolean>);

            const response = await updateSettings(payload);

            if (response?.status) {
                AppAlert.show('success', 'Device sync settings updated successfully');
                setOriginalNotifications(notifications.map(item => ({ ...item })));
                setIsChanged(false);
                navigation.goBack();
            } else {
                AppAlert.show('error', 'Failed to update settings');
            }
        } catch (err) {
            AppAlert.show('error', 'An error occurred while updating settings');
        }
    };

    return (
        <AppView style={[styles.container, { paddingTop: insets.top }]}>
            <AppLoader visible={loading || updating} />
            <AppBackClose onPress={() => navigation.goBack()} onClose={() => navigation.goBack()} />
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                <AppText style={styles.title}>Device Sync</AppText>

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
};

export default DeviceSync;

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollContent: {
        paddingHorizontal: Sizes.padding1
    },
    title: {
        fontSize: moderateScale(22),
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
        fontSize: moderateScale(16),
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
        fontSize: moderateScale(14),
        fontFamily: Fonts.SyneBold,
    },
    bottomPadding: {
        paddingBottom: 70
    }
});
