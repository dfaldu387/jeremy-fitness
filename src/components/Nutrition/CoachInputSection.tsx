import React, { useRef } from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet, Animated, Platform } from 'react-native';
import { moderateScale } from 'react-native-size-matters';
import { Colors, Fonts } from '@styles';
import { useTheme } from '@context/ThemeContext';
import { useTabBarVisibility } from '@context/TabBarVisibilityContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SendIcon, SendAll } from '@svgs/index';
import FastImage from 'react-native-fast-image';
import { AppIcons } from '@components/shared';

export interface CoachInputSectionProps {
    placeholder: string;
    inputText: string;
    setInputText: (text: string) => void;
    loading: boolean;
    isListening: boolean;
    isKeyboardVisible: boolean;
    pulseAnim: Animated.Value;
    onSendMessage: () => void;
    onToggleVoice: () => void;
    WaveIcon: React.ComponentType<{ height?: number; width?: number; fill?: string }>;
    loadingGif: any;
    activeColor?: string;
    iconFills?: boolean;
    textInputRef?: React.RefObject<TextInput> | any;
}

export const CoachInputSection: React.FC<CoachInputSectionProps> = ({
    placeholder,
    inputText,
    setInputText,
    loading,
    isListening,
    isKeyboardVisible,
    pulseAnim,
    onSendMessage,
    onToggleVoice,
    WaveIcon,
    iconFills,
    loadingGif,
    activeColor,
    textInputRef,
}) => {
    const { theme } = useTheme();
    const { isTabBarVisible } = useTabBarVisibility();
    const insets = useSafeAreaInsets();
    const internalRef = useRef<TextInput>(null);
    const inputRef = textInputRef || internalRef;
    const themeActiveColor = activeColor || theme.text;

    const getInputBottomMargin = () => {
        console.log({ isKeyboardVisible, isTabBarVisible, insetsBottom: insets.bottom });
        if (isKeyboardVisible) return 0;
        if (isTabBarVisible) return moderateScale(Platform.OS === 'android' ? 80 : 50);
        return insets.bottom + moderateScale(10);
    };

    return (
        <View style={[styles.inputWrapper, { backgroundColor: theme.level2, paddingVertical: inputText.trim() ? moderateScale(8) : 0, marginBottom: getInputBottomMargin() }]}>
            <TextInput
                ref={inputRef}
                style={[styles.textInput, { color: theme.text }]}
                placeholder={placeholder}
                placeholderTextColor={Colors.gray}
                value={inputText}
                onChangeText={setInputText}
                editable={!loading}
            />
            {inputText.trim() ? (
                <TouchableOpacity style={[styles.sendButton, loading && styles.sendButtonDisabled]} disabled={loading} onPress={onSendMessage}>
                    {iconFills ? <SendAll fill={!loading ? theme.text : Colors.gray} /> :
                        //  <SendIcon fill={!loading ? theme.text : Colors.gray} />
                        <AppIcons
                            type="FontAwesome"
                            name="send"
                            size={22}
                            color={Colors.yellowFFBA21}
                        />
                    }
                </TouchableOpacity>
            ) : (
                <TouchableOpacity style={[styles.voiceButton, { paddingVertical: moderateScale(6) }]} onPress={onToggleVoice} disabled={loading}>
                    <Animated.View style={[styles.micButtonInner, isListening && [styles.micButtonActive, { backgroundColor: themeActiveColor + '30' }], { transform: [{ scale: isListening ? pulseAnim : 1 }] }]}>
                        {!isListening ? <WaveIcon height={40} width={40} /> : <FastImage source={loadingGif} style={styles.loadingGif} resizeMode={FastImage.resizeMode.contain} />}
                    </Animated.View>
                </TouchableOpacity>
            )}
            {isListening && (
                <View style={[styles.listeningIndicator, { backgroundColor: themeActiveColor }]}>
                    <Text style={styles.listeningText}>Listening...</Text>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: moderateScale(15),
        paddingVertical: moderateScale(5),
        borderRadius: 14,
        marginHorizontal: moderateScale(15),
    },
    textInput: {
        flex: 1,
        paddingVertical: moderateScale(10),
        paddingHorizontal: moderateScale(12),
        fontSize: moderateScale(13),
        fontFamily: Fonts.SyneSemiBold,
        maxHeight: moderateScale(100),
    },
    sendButton: {
        paddingVertical: moderateScale(8),
        paddingHorizontal: moderateScale(16),
        marginLeft: moderateScale(8),
    },
    sendButtonDisabled: {
        opacity: 0.5,
    },
    voiceButton: {
        paddingVertical: moderateScale(8),
        paddingHorizontal: moderateScale(8),
        marginLeft: moderateScale(8),
        alignItems: 'center',
        justifyContent: 'center',
    },
    micButtonInner: {
        padding: moderateScale(4),
        borderRadius: moderateScale(20),
        justifyContent: 'center',
        alignItems: 'center',
    },
    micButtonActive: {},
    listeningIndicator: {
        position: 'absolute',
        top: -moderateScale(25),
        left: moderateScale(16),
        paddingHorizontal: moderateScale(12),
        paddingVertical: moderateScale(4),
        borderRadius: moderateScale(12),
    },
    listeningText: {
        color: Colors.black,
        fontFamily: Fonts.OutfitMedium,
        fontSize: moderateScale(12),
    },
    loadingGif: {
        height: moderateScale(40),
        width: moderateScale(40),
    },
});

export default CoachInputSection;
