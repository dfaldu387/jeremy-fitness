import { useTheme } from "@context/ThemeContext";
import React from "react";
import {
    StyleSheet,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Fonts } from "@styles";
import { AppText, AppView } from "@components/shared";
import { moderateScale } from "react-native-size-matters";
import CommonHeaderNewsContents from "@components/custom/CommonHeaderNewsContents";
import CommonFavourites from "@components/custom/CommonFavourites";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";

export default function WellnessFavouritesScreen() {
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();
    const tabBarHeight = useBottomTabBarHeight();

    return (
        <AppView
            style={[
                styles.container,
                { backgroundColor: theme.appBackground1, paddingTop: insets.top, paddingBottom: tabBarHeight + 10 },
            ]}>
            <CommonHeaderNewsContents type='wellness' />
            <AppText style={styles.title}>WELLNESS3.0 Podcast</AppText>

            <CommonFavourites type='wellness' />
        </AppView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    title: {
        fontSize: moderateScale(24),
        textAlign: "center",
        marginVertical: moderateScale(22),
        fontFamily: Fonts.SyneBold,
    },
});
