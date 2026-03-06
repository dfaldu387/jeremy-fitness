import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { moderateScale } from 'react-native-size-matters';
import { Fonts } from '@styles';
import { useTheme } from "@context/ThemeContext";

interface ChatBubbleProps {
    text: string;
    sender: 'user' | 'bot';
    color: string;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ text, sender, color }) => {
    const { theme } = useTheme();
    const isUser = sender === 'user';
    const strokeColor = isUser ? theme.text : color;
    const textColor = strokeColor;

    const pathD = isUser
        ? 'M10 10 H280 a10 10 0 0 1 10 10 v40 a10 10 0 0 1 -10 10 h-10 l10 10 v-10 H10 a10 10 0 0 1 -10 -10 V20 a10 10 0 0 1 10 -10 Z'
        : 'M10 10 H280 a10 10 0 0 1 10 10 v40 a10 10 0 0 1 -10 10 H20 l-10 10 v-10 H10 a10 10 0 0 1 -10 -10 V20 a10 10 0 0 1 10 -10 Z';

    return (
        <View style={[styles.row, isUser ? styles.userRow : styles.botRow]}>
            <View style={[styles.bubbleContainer, isUser ? styles.userBubble : styles.botBubble]}>
                <Svg width="100%" height={80} viewBox="0 0 300 80" style={styles.svgBubble}>
                    <Path d={pathD} stroke={strokeColor} strokeWidth="1.5" fill="none" />
                </Svg>
                <Text style={[styles.text, { color: textColor }]}>{text}</Text>
            </View>
        </View>
    );
};

export default ChatBubble;

const styles = StyleSheet.create({
    row: {
        width: '100%',
        flexDirection: 'row',
        marginVertical: moderateScale(4),
        paddingHorizontal: moderateScale(5),
    },
    userRow: {
        justifyContent: 'flex-end',
    },
    botRow: {
        justifyContent: 'flex-start',
    },
    bubbleContainer: {
        position: 'relative',
        width: '90%',
    },
    svgBubble: {
        position: 'absolute',
        top: 0,
        left: 0,
    },
    text: {
        fontSize: moderateScale(14),
        paddingHorizontal: moderateScale(18),
        paddingVertical: moderateScale(16),
        fontFamily: Fonts.OutfitMedium,
        textAlignVertical: 'center',
    },
    userBubble: {
        alignItems: 'flex-end',
    },
    botBubble: {
        alignItems: 'flex-start',
    },
});