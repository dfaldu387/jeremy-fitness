import React from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import Logo from "../../asset/svgs/LogoAuthFlow.svg";
import Notification from "../../asset/svgs/notification.svg";
import { Colors, Sizes } from "@styles";
import { useTheme } from "@context/ThemeContext";
import { AppIcons } from "@components/shared";
import { ProviderType, useAppContext } from "@context/index";
import { MenuNews } from "@svgs/index";

interface Props {
    isSuggestions?: boolean;
    onPress?: any;
}

const NewsStackHeader: React.FC<Props> = ({ isSuggestions, onPress }) => {
    const { theme } = useTheme();
    const { dispatch } = useAppContext();

    const handleNotification = () => {
        if (isSuggestions) {
            dispatch({ type: ProviderType.CurrentSuggestion, payload: 3 });
        }
    };

    const handleLogo = () => {
        if (isSuggestions) {
            dispatch({ type: ProviderType.CurrentSuggestion, payload: 6 });
        }
    };

    const onMenuPress = () => { };

    return (
        <View style={styles.headerContainer}>
            <View style={styles.leftGroup}>
                <TouchableOpacity
                    style={[styles.iconContainer, { backgroundColor: theme.profileIconBg }]}
                    onPress={onPress}>
                    <AppIcons type="Entypo" name="chevron-left" size={20} color={Colors.red1} />
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.iconContainer, { backgroundColor: theme.profileIconBg }]}
                    onPress={onMenuPress}>
                    <MenuNews width={25} height={25} fill={theme.menuNews} />
                </TouchableOpacity>
            </View>

            <View style={styles.centerLogo}>
                <TouchableOpacity onPress={handleLogo}>
                    <Logo width={40} height={40} />
                </TouchableOpacity>
            </View>

            <View style={styles.rightGroup}>
                <TouchableOpacity
                    style={[styles.iconContainer, { backgroundColor: theme.profileIconBg }]}
                    onPress={handleNotification}>
                    <Notification fill={theme.menuNews} width={20} height={20} />
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    headerContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: Sizes.padding1,
        paddingVertical: Sizes.padding2,
        minHeight: 50,
    },
    leftGroup: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        zIndex: 1,
    },
    rightGroup: {
        flexDirection: "row",
        alignItems: "center",
        zIndex: 1,
    },
    centerLogo: {
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        alignItems: "center",
        justifyContent: "center",
        zIndex: 0,
    },
    iconContainer: {
        height: 35,
        width: 35,
        borderRadius: Sizes.radius,
        justifyContent: "center",
        alignItems: "center",
    },
    notificationDot: {
        position: "absolute",
        top: 6,
        right: 6,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: Colors.red1,
    },
});

export default NewsStackHeader;
