import { Alert, Platform, ToastAndroid } from 'react-native'

const ISIOS = Platform.OS === 'ios' ? true : false;

const AppAlert = {
    show: (title = "Everbreed", message: string, Duration = ToastAndroid.SHORT) => {
        ISIOS ? Alert.alert(title, message) : ToastAndroid.show(message, Duration);
    },


    showCustom: (title = "Everbreed", message: string) => {
        Alert.alert(title, message);
    },

    showButton: (title: string, message: string, buttonTitle: string, button: any) => {
        Alert.alert(title, message, [{ text: buttonTitle, onPress: button }], { cancelable: false });
    },

    buttonPress: () => {
        const option = {
            AppleAppID: "1506912544",
            preferInApp: ISIOS ? true : false,
            openAppStoreIfInAppFails: true,
        }
    },

    showReviewAlert: () => {
        setTimeout(() => {
            if (ISIOS) {
                AppAlert.buttonPress();
            } else {
                Alert.alert('Rate us', 'Would you like to share your review with us? This will help and motivate us a lot.', [
                    { text: 'Rate', onPress: () => AppAlert.buttonPress() },
                    { text: 'No Thanks!', onPress: () => console.log('No Thanks Pressed'), style: 'cancel' },
                ], { cancelable: false });
            }
        }, 2000);
    },
}

export default AppAlert;