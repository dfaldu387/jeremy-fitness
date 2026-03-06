import { StyleSheet, View } from 'react-native'
import React, { useState, useEffect } from 'react'
import { AppButton, AppText, AppView } from '../../components/shared'
import { Colors, Fonts, Sizes } from '../../styles'
import { useTheme } from '../../context/ThemeContext'
import { useNavigation, useRoute } from '@react-navigation/native'
import Logo from "../../asset/svgs/LogoAuthFlow.svg"
import { moderateScale } from 'react-native-size-matters'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { LocalSetHelper, LocalGetHelper } from '@helper'

const WelcomeYouSetScreen = () => {
    const { theme } = useTheme();
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const insets = useSafeAreaInsets();
    const [pressedButton, setPressedButton] = useState<string | null>(null);
    const [userName, setUserName] = useState('');

    useEffect(() => {
        // First try to get from route params, then fallback to stored profile
        const routeUserName = route.params?.userName;
        if (routeUserName) {
            setUserName(routeUserName);
        } else {
            const userProfile = LocalGetHelper.getUserProfile();
            setUserName(userProfile?.name || '');
        }
    }, [route.params]);

    const handleGetStarted = async () => {
        setPressedButton('getStarted');
        await LocalSetHelper.setOnboardingScreen('WelcomeStep');
        setTimeout(() => {
            navigation.navigate('WelcomeStep');
        }, 200);
    };

    const handleExploreFirst = async () => {
        setPressedButton('exploreFirst');
        await LocalSetHelper.clearOnboardingProgress();
        setTimeout(() => {
            navigation.navigate('MainTab');
        }, 200);
    };

    return (
        <AppView style={[styles.container, {
            backgroundColor: theme.appBackground,
            paddingTop: insets.top,
            paddingBottom: insets.bottom
        }]}>
            <View style={styles.content}>
                <View style={styles.logoContainer}>
                    <Logo width={50} height={50} />
                </View>

                <View style={styles.textContainer}>
                    <AppText style={styles.welcomeText}>WELCOME{userName ? `, ${userName.toUpperCase()}` : ''}</AppText>
                    <AppText style={[styles.titleText, { color: theme.text }]}>You're all set.</AppText>

                    <AppText style={[styles.descriptionText, { color: theme.text }]}>
                        Sapien Eleven Platforms is here to help you better understand wellness through personalized insight, simple tools, and data you control.
                    </AppText>

                    <AppText style={[styles.descriptionText, { color: theme.text }]}>
                        Let's start by learning a little about you so we can tailor your experience.
                    </AppText>
                </View>

                <View style={styles.buttonContainer}>
                    <AppButton
                        title="Get Started"
                        onPress={handleGetStarted}
                        bgColor={Colors.redFF0029}
                        textColor={theme.text}
                        style={pressedButton === 'getStarted' && styles.borderButton}
                    />

                    <AppButton
                        title="Explore First"
                        onPress={handleExploreFirst}
                        bgColor={theme.level2}
                        textColor={theme.text}
                        style={pressedButton === 'exploreFirst' && styles.borderButton}
                    />
                </View>

                <AppText style={[styles.skipText, { color: theme.text1 }]}>
                    You can skip any question and update it later
                </AppText>
            </View>
        </AppView>
    );
};

export default WelcomeYouSetScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
        paddingHorizontal: Sizes.padding1,
        alignItems: 'center',
    },
    logoContainer: {
        marginBottom: moderateScale(20),
    },
    textContainer: {
        alignItems: 'center',
        marginBottom: moderateScale(40),
    },
    welcomeText: {
        fontSize: moderateScale(18),
        fontFamily: Fonts.SyneBold,
        color: Colors.redFF0029,
        marginBottom: moderateScale(2),
    },
    titleText: {
        fontSize: moderateScale(28),
        fontFamily: Fonts.SyneBold,
        textAlign: 'center',
        marginBottom: moderateScale(25),
    },
    descriptionText: {
        fontSize: moderateScale(18),
        fontFamily: Fonts.SyneBold,
        textAlign: 'center',
        lineHeight: moderateScale(22),
        marginBottom: moderateScale(16),
        paddingHorizontal: moderateScale(10),
    },
    buttonContainer: {
        width: '100%',
        paddingHorizontal: moderateScale(20),
        gap: moderateScale(12),
    },
    borderButton: {
        borderWidth: 1,
        borderColor: Colors.redFF0029,
    },
    skipText: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.RobotoRegular,
        textAlign: 'center',
        marginTop: moderateScale(12),
    },
});
