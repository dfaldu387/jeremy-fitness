import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, } from "react-native";
import { Colors, Fonts, screenHeight } from "@styles";
import { useTheme } from "@context/ThemeContext";
import { AppAlert, AppLoader, AppText, AppView } from "@components/shared";
import { moderateScale } from "react-native-size-matters";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRoute } from "@react-navigation/native";
import { formatThreeDividerDate, onShare } from "../../function";
import CommonHeaderNewsContents from "@components/custom/CommonHeaderNewsContents";
import { useAddToFavourites } from "@customHooks";
import { ArrowShare, Favourite } from "@svgs/index";

export default function UpdatesLaunchScreen() {
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();
    const route = useRoute<any>();
    const { updateItem } = route.params || {};
    const [isFavourite, setIsFavourite] = useState<boolean>(updateItem?.isFavourite || false);

    const { addToFavourites, loading } = useAddToFavourites();


    const handleToggleFavourite = async () => {
        try {
            const response = await addToFavourites(
                updateItem?.user_id,
                updateItem?.id,
                "update"
            );
            AppAlert.show("Success", response?.message);
            setIsFavourite(!!response?.isFavourite);
        } catch (err: any) {
            AppAlert.show("Error", err?.message || "Something went wrong");
        }
    };

    return (
        <AppView style={[styles.container, { backgroundColor: theme.appBackground1, paddingTop: insets.top, paddingBottom: screenHeight * 0.12 }]}>
            <CommonHeaderNewsContents type={'update'} />

            <AppText style={styles.title}>Updates</AppText>

            <ScrollView
                style={styles.content}
                contentContainerStyle={styles.scrollView}
                showsVerticalScrollIndicator={false}>

                <View style={styles.actionsInline}>
                    <TouchableOpacity
                        onPress={() => handleToggleFavourite()}
                        style={styles.inlineIcon}
                        accessibilityRole="button"
                        accessibilityLabel={'Add to favorites'}>
                        <Favourite fill={!isFavourite ? theme.level4 : Colors.red1} width={20} height={20} />
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => onShare(updateItem)}
                        style={styles.inlineIcon}
                        accessibilityRole="button"
                        accessibilityLabel="Share">
                        <ArrowShare fill={theme.level4} width={20} height={20} />
                    </TouchableOpacity>
                </View>

                <AppText style={styles.updateTitle}>{updateItem?.title}</AppText>
                <AppText style={styles.date}>{formatThreeDividerDate(updateItem?.created_date)}</AppText>
                <Text style={styles.description}>{updateItem?.details}</Text>
                <AppLoader visible={loading} />
            </ScrollView>
        </AppView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    title: {
        textAlign: "center",
        marginTop: moderateScale(20),
        fontSize: moderateScale(24),
        fontFamily: Fonts.SyneBold
    },
    content: {
        paddingHorizontal: 16,
    },
    updateTitle: {
        color: Colors.red1,
        fontSize: moderateScale(16),
        fontFamily: Fonts.SyneBold,
        marginBottom: moderateScale(4),
    },
    date: {
        fontSize: moderateScale(14),
        marginBottom: moderateScale(18),
        fontFamily: Fonts.OutfitRegular
    },
    description: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.OutfitRegular,
        color: Colors.black6,
        lineHeight: moderateScale(18)
    },
    scrollView: {
        paddingBottom: moderateScale(100)
    },
    actionsInline: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: moderateScale(12),
    },
    inlineIcon: {
        padding: moderateScale(4),
    },
});
