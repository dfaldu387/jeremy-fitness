import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppBackClose, AppText, AppView } from '@components/shared';
import { Colors, Fonts, Sizes } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import { useTheme } from '@context/ThemeContext';

const GiveawaySuccess = () => {
    const navigation = useNavigation<any>();
    const insets = useSafeAreaInsets();
    const { theme } = useTheme();

    const handleBackPress = () => navigation.goBack();
    const handleClosePress = () => navigation.goBack();
    const handleReturnHome = () => navigation.navigate('Home');

    return (
        <AppView style={[styles.container, { paddingTop: insets.top }]}>
            <AppBackClose onPress={handleBackPress} onClose={handleClosePress} />
            <View style={styles.content}>
                <AppText style={styles.titleText}>Giveaways</AppText>

                <View style={styles.centerTextContainer}>
                    <AppText style={styles.thankYouText}>
                        Thank you!{"\n"}We will get it shipped right{"\n"}away
                    </AppText>
                    <AppText style={[styles.infoText, { color: theme.text }]}>
                        You will receive a shipping notification and tracking information in-app in the next 48–72 hours.
                    </AppText>
                </View>

            </View>
            <TouchableOpacity style={styles.button} onPress={handleReturnHome}>
                <AppText style={styles.buttonText}>Return to Home</AppText>
            </TouchableOpacity>
        </AppView>
    );
};

export default GiveawaySuccess;

const styles = StyleSheet.create({
    container: {
        flex: 1
    },
    content: {
        flex: 1,
        alignItems: 'center',
        padding: Sizes.padding1,
    },
    titleText: {
        fontSize: 22,
        fontFamily: Fonts.SyneBold,
        textAlign: 'center',
        marginBottom: Sizes.padding1,
        marginTop: Sizes.padding3
    },
    header: {
        fontFamily: Fonts.SyneBold,
        fontSize: moderateScale(40),
        color: Colors.red1,
        textAlign: 'center',
        marginVertical: Sizes.padding1,
    },
    button: {
        backgroundColor: Colors.red1,
        paddingVertical: moderateScale(14),
        borderRadius: 10,
        marginHorizontal: Sizes.padding1,
        marginBottom: Sizes.large2,
    },
    buttonText: {
        fontFamily: Fonts.OutfitBold,
        color: Colors.white,
        fontSize: moderateScale(17),
        textAlign: 'center',
    },
    centerTextContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: Sizes.padding2,
    },
    thankYouText: {
        fontFamily: Fonts.SyneBold,
        fontSize: moderateScale(40),
        color: Colors.red1,
        textAlign: 'center',
        marginBottom: Sizes.padding2,
    },
    infoText: {
        fontFamily: Fonts.SyneBold,
        fontSize: moderateScale(12),
        textAlign: 'center',
    },
});
