import { useTheme } from "@context/ThemeContext";
import React, { useState, useCallback } from "react";
import {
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

export default function PodcastScreen() {
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<any>();
    const { fetchContent, data, pagination, loading } = useFetchContent();
    const [page, setPage] = useState(1);
    const [episodes, setEpisodes] = useState<any[]>([]);
    const [refreshing, setRefreshing] = useState(false);

    useFocusEffect(
        useCallback(() => {
            loadEpisodes(1, true);
        }, [])
    );

    const loadEpisodes = async (pageNum = 1, isRefresh = false) => {
        try {
            const res = await fetchContent("wellness", pageNum, 10);

            const list = res?.data?.data || [];

            if (isRefresh) {
                setEpisodes(list);
            } else {
                setEpisodes(prev => [...prev, ...list]);
            }

            setPage(pageNum);
        } catch (err) {
            console.log("Error fetching episodes:", err);
        } finally {
            if (isRefresh) setRefreshing(false);
        }
    };


    const onRefresh = useCallback(() => {
        setRefreshing(true);
        loadEpisodes(1, true);
    }, []);

    const loadMore = () => {
        if (!loading && pagination?.totalPages && page < pagination.totalPages) {
            loadEpisodes(page + 1);
        }
    };

    const renderItem = ({ item }: { item: any }) => (
        <TouchableOpacity
            style={[styles.card, { backgroundColor: theme.appBackground3 }]}
            onPress={() => navigation.navigate("PodcastMusicScreen", { episode: item })}>
            <AppText style={styles.cardText}>{item.title}</AppText>
            <AppIcons type="Ionicons" name="chevron-forward" size={20} color={Colors.red1} />
        </TouchableOpacity>
    );

    return (
        <AppView
            style={[
                styles.container,
                { backgroundColor: theme.appBackground1, paddingTop: insets.top, paddingBottom: screenHeight * 0.12 },
            ]}>

            <CommonHeaderNewsContents type={'wellness'} />

            <AppText style={styles.title}>WELLNESS3.0 Podcast</AppText>

            <FlatList
                data={episodes}
                keyExtractor={(item, index) => String(item.id || index)}
                renderItem={renderItem}
                contentContainerStyle={styles.flatListContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.red1} />
                }
                onEndReached={loadMore}
                onEndReachedThreshold={0.5}
                ListFooterComponent={
                    loading && !refreshing ? (
                        <ListFooterLoader style={styles.loadingIndicator} />
                    ) : null
                }
            />
        </AppView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    title: {
        fontSize: moderateScale(20),
        textAlign: "center",
        marginVertical: moderateScale(16),
        fontFamily: Fonts.SyneBold,
    },
    card: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: moderateScale(16),
        borderRadius: 8,
        marginHorizontal: moderateScale(16),
        marginBottom: moderateScale(12),
    },
    cardText: {
        fontSize: moderateScale(16),
        fontFamily: Fonts.OutfitBold,
        flex: 1,
        marginRight: 8,
    },
    flatListContent: {
        paddingBottom: 20,
    },
    loadingIndicator: {
        marginVertical: 10,
    },
});
