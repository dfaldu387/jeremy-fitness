import { useTheme } from "@context/ThemeContext";
import React, { useCallback, useState } from "react";
import {
    View,
    TouchableOpacity,
    StyleSheet,
    FlatList,
    RefreshControl,
    ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { Colors, Fonts, screenHeight } from "@styles";
import { AppIcons, AppText, AppView, ListFooterLoader } from "@components/shared";
import { moderateScale } from "react-native-size-matters";
import CommonHeaderNewsContents from "@components/custom/CommonHeaderNewsContents";
import { useFetchContent } from "@customHooks";
import { COMMON_STRINGS } from "@constants/strings";

export default function UpdatesScreen() {
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<any>();
    const { fetchContent, pagination, loading } = useFetchContent();
    const [refreshing, setRefreshing] = useState(false);
    const [page, setPage] = useState(1);
    const [updates, setUpdates] = useState<any[]>([]);

    useFocusEffect(
        useCallback(() => {
            loadData(1, true);
        }, [])
    );

    const loadData = async (pageNumber: number, reset = false) => {
        try {
            if (reset) setRefreshing(true);

            const result = await fetchContent("update", pageNumber, 10);
            const list = result?.data?.data || [];

            if (reset) {
                setUpdates(list);
            } else {
                setUpdates((prev) => [...prev, ...list]);
            }

            setPage(pageNumber);
        } finally {
            if (reset) setRefreshing(false);
        }
    };

    const onRefresh = useCallback(() => {
        loadData(1, true);
    }, []);

    const loadMore = () => {
        if (pagination && page < pagination.totalPages && !loading) {
            loadData(page + 1);
        }
    };

    const handleUpdateDetails = (item: any) => {
        navigation.navigate("UpdatesLaunchScreen", { updateItem: item });
    };

    const renderItem = ({ item }: { item: any }) => (
        <TouchableOpacity
            style={[styles.card, { backgroundColor: theme.appBackground3 }]}
            onPress={() => handleUpdateDetails(item)}>
            <AppText style={styles.cardText}>{item.title}</AppText>
            <AppIcons
                type="Ionicons"
                name="chevron-forward"
                size={20}
                color={Colors.red1}
            />
        </TouchableOpacity>
    );

    return (
        <AppView
            style={[
                styles.container,
                styles.containerDynamic,
                { backgroundColor: theme.appBackground1, paddingTop: insets.top },
            ]}>
            <CommonHeaderNewsContents type={'update'} />

            <AppText style={styles.title}>Updates</AppText>

            <FlatList
                data={updates}
                keyExtractor={(item, index) => `${item.id}-${index}`}
                renderItem={renderItem}
                contentContainerStyle={styles.flatListContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={[Colors.red1]}
                        tintColor={Colors.red1}
                    />
                }
                onEndReached={loadMore}
                onEndReachedThreshold={0.5}
                ListFooterComponent={
                    loading && !refreshing ? (
                        <ListFooterLoader />
                    ) : null
                }
                ListEmptyComponent={
                    !loading && !refreshing ? (
                        <View style={styles.emptyContainer}>
                            <AppText>{COMMON_STRINGS.NO_UPDATES_FOUND}</AppText>
                        </View>
                    ) : null
                }
            />
        </AppView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    containerDynamic: {
        paddingBottom: screenHeight * 0.12,
    },
    title: {
        fontSize: moderateScale(24),
        textAlign: "center",
        marginVertical: moderateScale(16),
        fontFamily: Fonts.SyneBold,
    },
    card: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: moderateScale(16),
        borderRadius: moderateScale(8),
        marginHorizontal: moderateScale(16),
        marginVertical: moderateScale(10),
    },
    cardText: {
        fontSize: moderateScale(16),
        fontFamily: Fonts.OutfitBold,
    },
    flatListContent: {
        paddingBottom: 100,
    },
    emptyContainer: {
        alignItems: "center",
        marginTop: 40,
    },
});
