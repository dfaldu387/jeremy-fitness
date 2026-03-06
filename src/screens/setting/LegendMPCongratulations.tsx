import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View,
    Image,
} from 'react-native';
import { Colors, Fonts, screenHeight, screenWidth, Sizes } from '@styles';
import { AppBackClose, AppText, AppView } from '@components/shared';
import { moderateScale } from 'react-native-size-matters';
import { useTheme } from '@context/ThemeContext';
import { Ellipse, LegendMPBG } from '@svgs/index';

const LegendMPCongratulations: React.FC = (props: any) => {
    const { type } = props.route.params;
    const insets = useSafeAreaInsets();
    const navigation = useNavigation();
    const { theme } = useTheme();

    const handleBackPress = () => {
        navigation.goBack();
    };

    const handleClosePress = () => {
        navigation.goBack();
    };

    const handleReturnToHome = () => {
        navigation.goBack();
    };

    const renderSuccess = () => {
        return (
            <>
                <AppText style={styles.subtitle}>
                    Congratulations,{"\n"}DJ!
                </AppText>

                <View style={styles.codeWrapper}>
                    <LegendMPBG height={screenHeight * 0.48} width={screenWidth} />
                    <View style={styles.centerWrapper}>
                        <Ellipse width={180} height={200} />
                        <View style={styles.innerCircle}>
                            <Image
                                source={{ uri: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTXZElMNFXv-lQzkLqtLk7l1k090WNrupIZCw&s' }}
                                style={styles.avatar}
                            />
                        </View>
                    </View>
                </View>

                <AppText style={styles.bigText}>
                    Be A Legend
                </AppText>
            </>
        )
    }

    const renderFailure = () => {
        return (
            <View style={styles.codeWrapperFail}>
                <View style={styles.failWrapper}>
                    <LegendMPBG
                        height={screenHeight * 0.5}
                        width={screenWidth}
                    />
                    <View style={styles.failTextWrapper}>
                        <AppText style={styles.failText}>
                            {`Sorry, the code you\nentered is incorrect.`}
                        </AppText>
                    </View>
                </View>
            </View>
        );
    };

    return (
        <AppView style={[styles.container, { paddingTop: insets.top }]}>
            <AppBackClose onPress={handleBackPress} onClose={handleClosePress} />

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}>

                <AppText style={styles.title}>Legend MP</AppText>

                {type === 'success' ? renderSuccess() : renderFailure()}

                <TouchableOpacity
                    style={[styles.btn, { backgroundColor: Colors.red1 }]}
                    onPress={handleReturnToHome}>
                    <AppText style={[styles.saveText, { color: Colors.white }]}>
                        Return to Home Screen
                    </AppText>
                </TouchableOpacity>

                <View style={styles.bottomPadding} />
            </ScrollView>
        </AppView>
    );
};

export default LegendMPCongratulations;

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: Sizes.padding1,
        alignItems: 'center',
    },
    title: {
        fontSize: moderateScale(22),
        fontFamily: Fonts.SyneBold,
        textAlign: 'center',
        marginTop: Sizes.padding2,
    },
    subtitle: {
        fontSize: moderateScale(36),
        fontFamily: Fonts.RobotoBold,
        textAlign: 'center',
        marginTop: moderateScale(8),
        letterSpacing: -2
    },
    bigText: {
        fontSize: moderateScale(32),
        fontFamily: Fonts.DrukWideBold,
        textAlign: 'center',
        marginBottom: moderateScale(25),
        position: 'relative',
        letterSpacing: -2,
        top: moderateScale(-10)
    },
    btn: {
        borderRadius: 13,
        paddingVertical: Sizes.padding2,
        marginTop: Sizes.padding1,
        width: '100%',
    },
    saveText: {
        textAlign: 'center',
        fontFamily: Fonts.SyneBold,
        fontSize: moderateScale(16),
    },
    codeWrapper: {
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: moderateScale(40),
        width: '100%',
    },
    codeWrapperFail: {
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: moderateScale(60),
        width: '100%',
    },
    centerWrapper: {
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: [
            { translateX: -91.5 },
            { translateY: -91.5 },
        ],
        alignItems: 'center',
        justifyContent: 'center',
    },
    innerCircle: {
        position: 'absolute',
        width: 150,
        height: 175,
        borderRadius: 75,
        backgroundColor: Colors.black5,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatar: {
        width: 55,
        height: 55,
        borderRadius: 200,
    },
    failWrapper: {
        position: 'relative',
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    failTextWrapper: {
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: [
            { translateX: -screenWidth * 0.4 },
            { translateY: -20 }
        ],
        width: screenWidth * 0.8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    failText: {
        fontSize: moderateScale(32),
        fontFamily: Fonts.RobotoRegular,
        color: Colors.gray7,
        textAlign: 'center',
    },
    bottomPadding: {
        paddingBottom: 70
    }
});
