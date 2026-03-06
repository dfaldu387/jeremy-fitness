import React from "react";
import { TouchableOpacity, Text, StyleSheet, TextStyle } from "react-native";
import { moderateScale } from "react-native-size-matters";
import { Colors, Fonts } from "@styles";

interface CommonButtonProps {
    title: string;
    onPress: () => void;
    disabled?: boolean;
    containerStyle?: any;
    textStyle?: TextStyle;
    backgroundColor?: string;
}

const CommonButton: React.FC<CommonButtonProps> = ({
    title,
    onPress,
    disabled = false,
    containerStyle,
    textStyle,
    backgroundColor,
}) => {
    return (
        <TouchableOpacity
            style={[
                styles.button,
                { backgroundColor: disabled ? Colors.redDisable : backgroundColor || Colors.red1 },
                containerStyle,
            ]}
            onPress={onPress}
            disabled={disabled}>
            <Text style={[styles.text, textStyle]}>{title}</Text>
        </TouchableOpacity>
    );
};

export default CommonButton;

const styles = StyleSheet.create({
    button: {
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: moderateScale(14),
        borderRadius: 10,
    },
    text: {
        fontFamily: Fonts.OutfitSemiBold,
        fontSize: moderateScale(15),
        color: Colors.white,
    },
});
