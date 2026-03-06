import React from "react";
import { TouchableOpacity, View, StyleSheet } from "react-native";
import { AppText } from "@components/shared";
import { Colors, Fonts, Sizes } from "@styles";
import { useTheme } from "@context/ThemeContext";
import { moderateScale } from "react-native-size-matters";

interface Props {
    icon: React.ReactNode;
    title: string;
    subtitle: string;
    onPress: () => void;
    iconBgColor?: string;
}

const ProfileMenuItem = ({ icon, title, subtitle, onPress, iconBgColor }: Props) => {
    const { theme } = useTheme();

    return (
        <TouchableOpacity
            style={styles.menuItem}
            onPress={onPress}>
            <View style={styles.iconContainer}>
                {icon}
            </View>
            <View style={styles.titleView}>
                <AppText style={styles.menuText2}>{title}</AppText>
                <AppText style={styles.menuText}>{subtitle}</AppText>
            </View>
        </TouchableOpacity>
    );
};

export default ProfileMenuItem;

const styles = StyleSheet.create({
    menuItem: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: moderateScale(8),
        paddingHorizontal: moderateScale(8),
        gap: moderateScale(12),
    },
    menuText: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.OutfitMedium,
    },
    menuText2: {
        fontSize: moderateScale(15),
        fontFamily: Fonts.SyneBold,
    },
    titleView: {
        gap: Sizes.base
    },
    iconContainer: {
        padding: moderateScale(8),
        borderRadius: 50,
        backgroundColor: 'transparent',
    }
});
