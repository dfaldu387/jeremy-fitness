import React, { useState, useRef, useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
    ScrollView,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View,
    TextInput as RNTextInput,
} from 'react-native';
import { Colors, Fonts, screenHeight, screenWidth, Sizes } from '@styles';
import { useTheme } from '@context/ThemeContext';
import { AppAlert, AppBackClose, AppLoader, AppText, AppView } from '@components/shared';
import { moderateScale } from 'react-native-size-matters';
import { useCheckUserMintPass } from '@customHooks';
import { LegendMPBG } from '@svgs/index';

const LegendMP: React.FC = () => {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<any>();
    const { theme } = useTheme();

    const [code, setCode] = useState<string[]>(Array(11).fill(''));
    const inputRefs = useRef<(RNTextInput | null)[]>([]);

    const { checkMintPass, loading, error, data } = useCheckUserMintPass();

    const handleBackPress = () => {
        navigation.goBack();
    };

    const handleClosePress = () => {
        navigation.goBack();
    };

    const handleClaimMintPass = async () => {
        if (!allFilled) return;

        const fullCode = code.join('');

        try {
            const response = await checkMintPass(fullCode);

            if (response?.status) {
                navigation.navigate('LegendMPCongratulations', { type: 'success' });
            } else {
                navigation.navigate('LegendMPCongratulations', { type: 'failure' });
            }
        } catch (err: any) {
            AppAlert.show('error', err.message || 'Something went wrong');
        }
    };

    const allFilled = useMemo(() => code.every((digit) => digit.trim() !== ''), [code]);

    const handleChange = (text: string, index: number) => {
        const updated = [...code];
        updated[index] = text.replace(/[^0-9]/g, '');
        setCode(updated);

        if (text.length === 1 && index < code.length - 1) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const renderCodeInputs = (start: number, end: number) => {
        return code.slice(start, end).map((digit, index) => (
            <TextInput
                ref={(ref: any) => (inputRefs.current[start + index] = ref)}
                key={start + index}
                style={[styles.codeBox, { borderColor: theme.text, color: theme.text }]}
                value={digit}
                maxLength={1}
                keyboardType="numeric"
                onChangeText={(text) => handleChange(text, start + index)}
                onKeyPress={({ nativeEvent }) => {
                    if (
                        nativeEvent.key === 'Backspace' &&
                        !code[start + index] &&
                        start + index > 0
                    ) {
                        inputRefs.current[start + index - 1]?.focus();
                    }
                }}
            />
        ));
    };

    return (
        <AppView style={[styles.container, { paddingTop: insets.top }]}>
            <AppLoader visible={loading} />
            <AppBackClose onPress={handleBackPress} onClose={handleClosePress} />
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}>

                <AppText style={styles.title}>Legend MP</AppText>

                <AppText style={styles.subtitle}>
                    {`If you have won and received a Mint Pass enter\nthe 11 digit numeric code located on the pass\nbelow to claim.`}
                </AppText>

                <View style={styles.codeWrapper}>
                    <LegendMPBG height={screenHeight * 0.55} width={screenWidth} />
                    <View style={styles.inputContainer}>
                        <View style={styles.row}>{renderCodeInputs(0, 3)}</View>
                        <View style={styles.row}>{renderCodeInputs(3, 8)}</View>
                        <View style={styles.row}>{renderCodeInputs(8, 11)}</View>
                    </View>
                </View>

                <AppText style={styles.subtitleLast}>
                    {`Before clicking the ‘Claim’ button below double and triple check that\nthe code you entered is correct. You only get one chance.\nAlso make sure that your BTC wallet is connected to your profile, and\nis the wallet you want to mint with.`}
                </AppText>

                <TouchableOpacity
                    disabled={!allFilled}
                    onPress={() => handleClaimMintPass()}
                    style={[styles.btn, { backgroundColor: allFilled ? Colors.red1 : theme.appBackground1 }]}>
                    <AppText style={[styles.saveText, { color: allFilled ? Colors.white : theme.text }]}>Claim</AppText>
                </TouchableOpacity>

                <View style={styles.bottomPadding} />
            </ScrollView>
        </AppView>
    );
};

export default LegendMP;

const styles = StyleSheet.create({
    container: { flex: 1 },

    title: {
        fontSize: moderateScale(20),
        fontFamily: Fonts.SyneBold,
        textAlign: 'center',
        marginTop: Sizes.padding2,
        marginBottom: moderateScale(21),
    },
    btn: {
        borderWidth: 2.3,
        borderColor: Colors.red1,
        borderRadius: 13,
        padding: Sizes.padding2,
        marginTop: Sizes.padding4,
    },
    saveText: {
        textAlign: 'center',
        fontFamily: Fonts.SyneBold,
        fontSize: moderateScale(17),
    },
    subtitle: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.RobotoRegular,
        textAlign: 'center',
        color: Colors.gray7,
    },
    subtitleLast: {
        fontSize: moderateScale(10),
        fontFamily: Fonts.RobotoRegular,
        textAlign: 'center',
        lineHeight: 20,
        position: 'relative',
        top: moderateScale(-30)
    },
    codeWrapper: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    inputContainer: {
        position: 'absolute',
        top: '45%',
        transform: [{ translateY: -55 }],
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginVertical: 5,
    },
    codeBox: {
        width: moderateScale(45),
        height: moderateScale(60),
        borderRadius: 15,
        borderWidth: 1,
        borderColor: Colors.gray3,
        textAlign: 'center',
        fontSize: moderateScale(30),
        fontFamily: Fonts.PoppinsMedium,
        marginHorizontal: moderateScale(5),
        alignItems: 'center',
        justifyContent: 'center',
        textAlignVertical: 'center',
        padding: 0,
    },
    scrollContent: {
        paddingHorizontal: Sizes.padding1
    },
    bottomPadding: {
        paddingBottom: 70
    }
});
