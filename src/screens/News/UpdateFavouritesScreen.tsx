import { useTheme } from "@context/ThemeContext";
import React from "react";
import {
    StyleSheet,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Fonts, screenHeight } from "@styles";
import { AppText, AppView } from "@components/shared";
import { moderateScale } from "react-native-size-matters";
import CommonHeaderNewsContents from "@components/custom/CommonHeaderNewsContents";
import CommonFavourites from "@components/custom/CommonFavourites";

export default function UpdateFavouritesScreen() {
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();

    return (
        <AppView
            style={[
                styles.container,
                { backgroundColor: theme.appBackground1, paddingTop: insets.top, paddingBottom: screenHeight * 0.12 },
            ]}>
            <CommonHeaderNewsContents type='update' />
            <AppText style={styles.title}>Updates</AppText>
            <CommonFavourites type='update' />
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
