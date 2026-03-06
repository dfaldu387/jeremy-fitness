import { Colors } from "@styles";
import { useEffect, useRef } from "react";
import { Animated, StyleSheet, View } from "react-native";
import { moderateScale } from "react-native-size-matters";

interface TypingIndicatorProps {
    color?: string;
}

const TypingIndicator: React.FC<TypingIndicatorProps> = ({ color }) => {
    const dot1 = useRef(new Animated.Value(0)).current;
    const dot2 = useRef(new Animated.Value(0)).current;
    const dot3 = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const animateDot = (dot: Animated.Value, delay: number) => {
            return Animated.loop(
                Animated.sequence([
                    Animated.delay(delay),
                    Animated.timing(dot, {toValue: 1, duration: 300, useNativeDriver: true}),
                    Animated.timing(dot, {toValue: 0, duration: 300, useNativeDriver: true}),
                ])
            );
        };
        const animation1 = animateDot(dot1, 0);
        const animation2 = animateDot(dot2, 150);
        const animation3 = animateDot(dot3, 300);
        animation1.start();
        animation2.start();
        animation3.start();
        return () => {
            animation1.stop();
            animation2.stop();
            animation3.stop();
        };
    }, [dot1, dot2, dot3]);

    const getDotStyle = (animValue: Animated.Value) => ({
        opacity: animValue.interpolate({
            inputRange: [0, 1],
            outputRange: [0.3, 1],
        }),
        transform: [
            {
                translateY: animValue.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -4],
                }),
            },
        ],
    });

    return (
        <View style={typingStyles.container}>
            <View style={[typingStyles.bubble, color && {borderColor: color}]}>
                <View style={typingStyles.dotsContainer}>
                    <Animated.View style={[typingStyles.dot, getDotStyle(dot1), color && {backgroundColor: color}]} />
                    <Animated.View style={[typingStyles.dot, getDotStyle(dot2), color && {backgroundColor: color}]} />
                    <Animated.View style={[typingStyles.dot, getDotStyle(dot3), color && {backgroundColor: color}]} />
                </View>
            </View>
        </View>
    );
};

const typingStyles = StyleSheet.create({
    container: {
        alignItems: 'flex-start',
        marginVertical: moderateScale(6),
        paddingHorizontal: moderateScale(12),
    },
    bubble: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: Colors.redFD4A5D,
        borderRadius: moderateScale(16),
        borderBottomLeftRadius: moderateScale(4),
        paddingVertical: moderateScale(14),
        paddingHorizontal: moderateScale(20),
    },
    dotsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: moderateScale(6),
    },
    dot: {
        width: moderateScale(8),
        height: moderateScale(8),
        borderRadius: moderateScale(4),
        backgroundColor: Colors.redFD4A5D,
    },
});


export default TypingIndicator;