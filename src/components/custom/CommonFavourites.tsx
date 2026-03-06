import { useTheme } from "@context/ThemeContext";
import React, { useCallback, useEffect, useState } from "react";
import {
    View,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    FlatList,
    RefreshControl,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { Colors, Fonts } from "@styles";
import { AppIcons, AppLoader, AppText, ListFooterLoader } from "@components/shared";
import { moderateScale } from "react-native-size-matters";
import { useGetFavouritesByType } from "@customHooks";
import { COMMON_STRINGS } from "@constants/strings";

type FavouritesType = "news" | "update" | "wellness";

interface CommonFavouritesProps {
    type: FavouritesType;
}

export default function CommonFavourites({ type }: CommonFavouritesProps) {
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<any>();

    const [page, setPage] = useState(1);
    const { data: favourites, loading, error, total, refetch, } = useGetFavouritesByType(type, page, 10, true);

    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        if (refreshing) {
            refetch().finally(() => setRefreshing(false));
        }
    }, [refreshing]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setPage(1);
    }, []);

    const loadMore = () => {
        if (favourites.length < total && !loading) {
            setPage((prev) => prev + 1);
        }
    };

    const handleItemDetails = (item: any) => {
        if (type === "news") {
            navigation.navigate("NewsDetails", { newsItem: item });
        } else if (type === "update") {
            navigation.navigate("UpdatesLaunchScreen", { updateItem: item });
        } else if (type === "wellness") {
            navigation.navigate("PodcastMusicScreen", { episode: item });
        }
    };

    const renderItem = ({ item }: { item: any }) => (
        <TouchableOpacity
            style={[styles.card, { backgroundColor: theme.appBackground3 }]}
            onPress={() => handleItemDetails(item)}>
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
        <SafeAreaView
            style={[
                styles.container,
                { backgroundColor: theme.appBackground1, paddingTop: insets.top },
            ]}>

            <AppText style={[styles.fav, { color: theme.text }]}>{COMMON_STRINGS.FAVOURITES}</AppText>

            <FlatList
                data={favourites}
                keyExtractor={(item, index) => `${item.id}-${index}`}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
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
                        <View style={styles.noData}>
                            <AppText>{COMMON_STRINGS.NO_FAVOURITES_FOUND}</AppText>
                        </View>
                    ) : null
                }
            />
            <AppLoader visible={loading} />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1
    },
    title: {
        fontSize: moderateScale(24),
        textAlign: "center",
        marginVertical: moderateScale(18),
        fontFamily: Fonts.SyneBold,
    },
    card: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: moderateScale(12),
        borderRadius: moderateScale(8),
        marginHorizontal: moderateScale(16),
        marginBottom: moderateScale(12),
    },
    cardText: {
        fontSize: moderateScale(16),
        fontFamily: Fonts.OutfitBold,
    },
    fav: {
        marginHorizontal: moderateScale(16),
        fontSize: moderateScale(18),
        fontFamily: Fonts.OutfitMedium,
        marginBottom: moderateScale(12),
    },
    list: {
        paddingBottom: moderateScale(100),
    },
    noData: {
        alignItems: "center",
        marginTop: moderateScale(40)
    }
});
