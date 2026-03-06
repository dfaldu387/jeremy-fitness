import React, { useEffect, useCallback } from "react";
import {
    View,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Text,
    ActivityIndicator,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useTheme } from "@context/ThemeContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { moderateScale } from "react-native-size-matters";
import { AppView, AppText, ListFooterLoader } from "@components/shared";
import { Colors, Fonts, screenWidth } from "@styles";
import { CommonHeaderNewsContents } from "@components/custom";
import { useGroceries } from "@customHooks";
import { ArrowDown, Egg, History, TickImage } from "@svgs/index";

export default function GroceryCheckHistory() {
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const { selectedTab, date, startDate, endDate } = route.params || {};

    const {
        mealsWithGroceries,
        loading,
        loadingMore,
        hasMore,
        fetchGroceries,
        loadMoreGroceries,
        resetPagination
    } = useGroceries();

    useEffect(() => {
        if (startDate && endDate) {
            resetPagination();
            fetchGroceries(startDate, endDate, 1, false, 'deleted');
        }
    }, [startDate, endDate]);

    const handleLoadMore = useCallback(() => {
        if (hasMore && !loadingMore && startDate && endDate) {
            loadMoreGroceries(startDate, endDate, 'deleted');
        }
    }, [hasMore, loadingMore, startDate, endDate]);

    const formattedRecipes = mealsWithGroceries?.map((item: any, index: number) => ({
        id: index.toString(),
        meal: item.meal,
        name: item.meal_name || item.example,
        date: item.date,
        items: item.groceries?.map((g: any) => ({
            id: g.id?.toString(),
            name: g.item,
            qty: g.quantity,
        })) || [],
    })) || [];

    const renderFooter = () => {
        if (!loadingMore) return null;
        return (
            <View style={styles.footerLoader}>
                <ListFooterLoader />
                <AppText style={[styles.loadingText, { color: theme.text1 }]}>Loading more...</AppText>
            </View>
        );
    };

    const handleBackPress = () => navigation.goBack();

    const renderItem = ({ item }: { item: any }) => {
        return (
            <View style={[styles.card, { backgroundColor: theme.listBg }]}>
                <View style={styles.leftSection}>
                    <View style={styles.foodIcon}>
                        <Egg width={10} height={10} />
                    </View>

                    <View style={styles.itemNameWrapper}>
                        <AppText style={[styles.itemName, { color: theme.text }]} numberOfLines={1}>
                            {item.name}
                        </AppText>
                    </View>

                    <View style={styles.itemQtyWrapper}>
                        <AppText style={styles.itemQty} numberOfLines={1}>
                            qt: {item.qty}
                        </AppText>
                    </View>
                </View>

                <View style={styles.rightSection}>
                    <View style={styles.checkCircle}>
                        <View style={styles.tickWrapper}>
                            <TickImage width={20} height={20} />
                        </View>
                    </View>
                </View>
            </View>
        );
    };

    const renderRecipe = ({ item }: { item: any }) => (
        <View style={[styles.recipeSection, { backgroundColor: theme.appBackground4 }]}>
            <AppText style={[styles.recipeTitle, { color: theme.text1 }]}>{item.name}</AppText>
            {item.items.map((ingredient: any) => (
                <View key={ingredient.id}>{renderItem({ item: ingredient })}</View>
            ))}
        </View>
    );

    return (
        <AppView
            style={[
                styles.container,
                {
                    backgroundColor: theme.homeBg, paddingTop: insets.top,

                },
            ]}>
            <CommonHeaderNewsContents
                menuIconPressScreen='NutritionDashboard'
                type={"calories"} onBackPress={handleBackPress} />

            <AppText style={[styles.title, { color: theme.text }]}>
                Grocery List
            </AppText>

            <View style={styles.contentContainer}>
                <View
                    style={[styles.tabContainer, { backgroundColor: theme.appBackground3 }]}>
                    <TouchableOpacity
                        style={[styles.tab, selectedTab === 0 && styles.activeTab]}
                        onPress={() => navigation.navigate('GroceryListScreen', { selectedTab: 0 })}>
                        <AppText
                            style={[
                                styles.tabText,
                                { color: selectedTab === 0 ? Colors.white : theme.text },
                            ]}>
                            Grocery List
                        </AppText>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.tab, selectedTab === 1 && styles.activeTab]}
                        onPress={() => navigation.navigate('GroceryListScreen', { selectedTab: 1 })}>
                        <AppText
                            style={[
                                styles.tabText,
                                { color: selectedTab === 1 ? Colors.white : theme.text },
                            ]}>
                            Pantry
                        </AppText>
                    </TouchableOpacity>
                </View>

                <View
                    style={[styles.listWrapperContainer,
                    {
                        backgroundColor: theme.appBackground4,
                        marginBottom: moderateScale(10)
                    }
                    ]}>
                    <View style={[styles.dateContainer, { backgroundColor: theme.appBackground4 }]}>
                        <View style={styles.leftIcons}>
                            <View style={styles.iconWrapper}>
                                <History width={20} height={20} fill={Colors.red1} />
                            </View>
                        </View>

                        <Text style={[styles.dateText, { color: theme.text }]}>
                            Grocery List Checked History
                        </Text>

                        <TouchableOpacity
                            onPress={() => navigation.goBack()}
                            style={styles.rightIcon}>
                            <ArrowDown width={12} height={12} fill={Colors.red1} />
                        </TouchableOpacity>
                    </View>

                    {loading ? (
                        <View style={styles.loaderContainer}>
                            <ListFooterLoader size="large" />
                        </View>
                    ) : (
                        <FlatList
                            data={formattedRecipes}
                            keyExtractor={(item) => item.id}
                            renderItem={renderRecipe}
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={styles.containerList}
                            onEndReached={handleLoadMore}
                            onEndReachedThreshold={0.5}
                            ListFooterComponent={renderFooter}
                            ListEmptyComponent={
                                <AppText style={[styles.emptyText, { color: theme.text1 }]}>
                                    No deleted groceries found
                                </AppText>
                            }
                        />
                    )}
                </View>

            </View>
        </AppView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    title: {
        fontFamily: Fonts.DrukWideBold,
        fontSize: moderateScale(18),
        textAlign: "center",
        marginTop: moderateScale(10),
    },
    tabContainer: {
        flexDirection: "row",
        borderRadius: 12,
        alignSelf: "center",
        marginTop: moderateScale(20),
        padding: moderateScale(6),
    },
    tab: {
        flex: 1,
        paddingVertical: moderateScale(10),
        alignItems: "center",
        borderRadius: 8,
    },
    activeTab: {
        backgroundColor: Colors.red1,
    },
    tabText: {
        fontSize: moderateScale(15),
        fontFamily: Fonts.OutfitSemiBold,
    },
    listWrapperContainer: {
        flex: 1,
        borderRadius: moderateScale(12),
        marginTop: moderateScale(16),
        marginHorizontal: moderateScale(6),
        overflow: "hidden",
    },
    dateContainer: {
        paddingVertical: moderateScale(14),
        justifyContent: "center",
        marginBottom: moderateScale(15)
    },
    itemNameWrapper: {
        width: moderateScale(100),
        alignItems: 'flex-start',
    },
    itemQtyWrapper: {
        width: moderateScale(120),
        alignItems: 'flex-start',
    },
    recipeSection: {
        paddingHorizontal: moderateScale(10),
        paddingBottom: moderateScale(10),
    },
    recipeTitle: {
        fontFamily: Fonts.OutfitRegular,
        fontSize: moderateScale(15),
        marginLeft: moderateScale(6),
        marginTop: moderateScale(14),
    },
    card: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderRadius: 12,
        paddingVertical: moderateScale(8),
        paddingHorizontal: moderateScale(10),
        marginVertical: moderateScale(4),
    },
    foodIcon: {
        backgroundColor: Colors.redDisable,
        borderRadius: 8,
        padding: moderateScale(8),
        marginRight: moderateScale(12),
    },
    leftSection: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
        justifyContent: "space-between",
    },
    itemName: {
        fontFamily: Fonts.OutfitBold,
        fontSize: moderateScale(14),
    },
    itemQty: {
        fontFamily: Fonts.OutfitMedium,
        fontSize: moderateScale(12),
        color: Colors.red1,
        marginLeft: moderateScale(8),
        textAlign: 'left'
    },
    rightSection: {
        flexDirection: "row",
        alignItems: "center",
    },
    checkCircle: {
        width: moderateScale(22),
        height: moderateScale(22),
        borderRadius: 11,
        borderWidth: 1.5,
        borderColor: Colors.gray,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: Colors.gray6,
        marginRight: moderateScale(12),
    },
    tickWrapper: {
        position: "absolute",
        right: moderateScale(-2),
        top: moderateScale(-2),
    },
    leftSectionDate: {
        flexDirection: "row",
        alignItems: "center",
    },
    leftIcons: {
        position: "absolute",
        left: moderateScale(8),
        top: 0,
        bottom: 0,
        flexDirection: "row",
        alignItems: "center",
    },
    iconWrapper: {
        width: moderateScale(28),
        height: moderateScale(28),
        borderRadius: moderateScale(6),
        alignItems: "center",
        justifyContent: "center",
        marginRight: moderateScale(6),
    },
    iconWrapperSmall: {
        width: moderateScale(26),
        height: moderateScale(26),
        borderRadius: moderateScale(6),
        alignItems: 'flex-start',
        justifyContent: "center",
    },
    rightIcon: {
        position: "absolute",
        right: moderateScale(10),
        top: 0,
        bottom: 0,
        justifyContent: "center",
        alignItems: "center",
    },
    dateText: {
        alignSelf: "center",
        fontFamily: Fonts.OutfitBold,
        fontSize: moderateScale(14),
        textAlign: 'center'
    },
    containerList: {
        paddingBottom: screenWidth * 0.25,
    },
    contentContainer: {
        paddingHorizontal: moderateScale(12),
        flex: 1,
    },
    loaderContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: moderateScale(40),
    },
    footerLoader: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: moderateScale(16),
    },
    loadingText: {
        fontFamily: Fonts.OutfitRegular,
        fontSize: moderateScale(12),
        marginLeft: moderateScale(8),
    },
    emptyText: {
        fontFamily: Fonts.OutfitRegular,
        fontSize: moderateScale(14),
        textAlign: 'center',
        paddingVertical: moderateScale(40),
    },
});
