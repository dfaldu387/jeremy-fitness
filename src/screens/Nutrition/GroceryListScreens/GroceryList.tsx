import React, { useEffect, useState } from "react";
import {
    View,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    ScrollView,
    RefreshControl,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useTheme } from "@context/ThemeContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { moderateScale } from "react-native-size-matters";
import { AppView, AppText, ListFooterLoader } from "@components/shared";
import { Colors, Fonts, screenHeight } from "@styles";
import CommonHeaderNewsContents from "@components/custom/CommonHeaderNewsContents";
import { Calendar } from "react-native-calendars";
import dayjs from "dayjs";
import { useGroceries } from "@customHooks";
import { ArrowDown, Egg } from "@svgs/index";

export default function GroceryListScreen() {
    const { theme, mode } = useTheme();
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const initialTab = route.params?.selectedTab ?? 0;

    const getCurrentWeekGroceries = () => {
        const start = dayjs().startOf("week").format("YYYY-MM-DD");
        const end = dayjs().endOf("week").format("YYYY-MM-DD");
        return { start, end };
    };

    const { start, end } = getCurrentWeekGroceries();

    const [selectedTab, setSelectedTab] = useState(initialTab);
    const [startDate, setStartDate] = useState(start);
    const [endDate, setEndDate] = useState(end);

    const {
        loading,
        groceryData,
        fetchGroceries,
        rawData,
        mealsWithGroceries,
        loadMoreGroceries,
        loadingMore,
        hasMore,
        resetPagination
    } = useGroceries();

    useEffect(() => {
        if (startDate && endDate) {
            resetPagination();
            fetchGroceries(startDate, endDate, 1, false);
        }
    }, [startDate, endDate]);

    useEffect(() => {
        if (route.params?.selectedTab !== undefined) {
            setSelectedTab(route.params.selectedTab);
        }
    }, [route.params?.selectedTab]);

    const handleLoadMore = () => {
        if (hasMore && !loadingMore && startDate && endDate) {
            loadMoreGroceries(startDate, endDate);
        }
    };

    const handleRefresh = async () => {
        if (startDate && endDate) {
            resetPagination();
            await fetchGroceries(startDate, endDate, 1, false);
        }
    };

    const handleBackPress = () => navigation.goBack();

    const onDayPress = (day: any) => {
        const { dateString } = day;

        if (!startDate || (startDate && endDate)) {
            setStartDate(dateString);
            setEndDate("");
        } else if (dayjs(dateString).isBefore(dayjs(startDate))) {
            setStartDate(dateString);
            setEndDate("");
        } else {
            setEndDate(dateString);
        }
    };

    const getMarkedDates = () => {
        let marked: Record<string, any> = {};

        if (startDate) {
            marked[startDate] = {
                startingDay: true,
                color: Colors.red1,
                textColor: Colors.white,
            };
        }

        if (endDate) {
            marked[endDate] = {
                endingDay: true,
                color: Colors.red1,
                textColor: Colors.white,
            };

            const start = dayjs(startDate);
            const end = dayjs(endDate);
            let current = start.add(1, "day");

            while (current.isBefore(end)) {
                marked[current.format("YYYY-MM-DD")] = {
                    color: Colors.red1,
                    textColor: Colors.white,
                };
                current = current.add(1, "day");
            }
        }

        return marked;
    };

    const formatDateRange = () => {
        const start = startDate ? dayjs(startDate).format("D MMM") : "";
        const end = endDate ? dayjs(endDate).format("D MMM") : "";

        if (start && end) return `${start} - ${end}`;
        return start;
    };

    const isDark = mode === "dark";

    const lightmodeCalenderTheme = {
        backgroundColor: Colors.white,
        calendarBackground: Colors.white,
        dayTextColor: Colors.black,
        monthTextColor: Colors.black,
        textMonthFontFamily: Fonts.OutfitSemiBold,
        textDayFontFamily: Fonts.OutfitRegular,
        textDayHeaderFontFamily: Fonts.OutfitBold,
        arrowColor: Colors.red1,
        todayTextColor: Colors.red1,
        selectedDayBackgroundColor: Colors.red1,
        selectedDayTextColor: Colors.white,
        textDisabledColor: Colors.calendarDisabledLight,
        dotColor: Colors.red1,
        selectedDotColor: Colors.white,
        textSectionTitleColor: Colors.black,
    };

    const darkmodeCalenderTheme = {
        backgroundColor: theme.appBackground3,
        calendarBackground: theme.appBackground3,
        dayTextColor: Colors.white,
        monthTextColor: Colors.white,
        textMonthFontFamily: Fonts.OutfitSemiBold,
        textDayFontFamily: Fonts.OutfitRegular,
        textDayHeaderFontFamily: Fonts.OutfitBold,
        arrowColor: Colors.red1,
        todayTextColor: Colors.red1,
        selectedDayBackgroundColor: Colors.red1,
        selectedDayTextColor: Colors.white,
        textDisabledColor: Colors.calendarDisabledDark,
        dotColor: Colors.red1,
        selectedDotColor: Colors.white,
        textSectionTitleColor: Colors.white,
    };

    return (
        <AppView style={[styles.container, { backgroundColor: theme.homeBg, paddingTop: insets.top },]}>
            <CommonHeaderNewsContents
                menuIconPressScreen="NutritionDashboard"
                type={"calories"}
                onBackPress={handleBackPress}
            />

            <View style={styles.mainContainer}>
                <AppText style={[styles.title, { color: theme.text }]}>
                    Grocery List
                </AppText>

                <View
                    style={[
                        styles.tabContainer,
                        { backgroundColor: theme.appBackground3 },
                    ]}>
                    <TouchableOpacity
                        style={[styles.tab, selectedTab === 0 && styles.activeTab]}
                        onPress={() => {
                            setSelectedTab(0);
                            if (startDate && endDate) {
                                resetPagination();
                                fetchGroceries(startDate, endDate, 1, false);
                            }
                        }}>
                        <AppText style={[styles.tabText, { color: selectedTab === 0 ? Colors.white : theme.text },]}>
                            Grocery List
                        </AppText>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.tab, selectedTab === 1 && styles.activeTab]}
                        onPress={() => {
                            setSelectedTab(1);
                            if (startDate && endDate) {
                                resetPagination();
                                fetchGroceries(startDate, endDate, 1, false);
                            }
                        }}>
                        <AppText style={[styles.tabText, { color: selectedTab === 1 ? Colors.white : theme.text }]}>
                            Pantry
                        </AppText>
                    </TouchableOpacity>
                </View>

                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    refreshControl={
                        <RefreshControl
                            refreshing={loading}
                            onRefresh={handleRefresh}
                            colors={[Colors.red1]}
                            tintColor={Colors.red1}
                        />
                    }>
                    <View
                        style={[
                            styles.calendarView,
                            { backgroundColor: isDark ? theme.appBackground3 : Colors.white },
                        ]}>
                        <View style={styles.calendarViewSeprate}>
                            <Calendar
                                current={dayjs().format("YYYY-MM-DD")}
                                onDayPress={onDayPress}
                                markingType="period"
                                markedDates={getMarkedDates()}
                                theme={isDark ? darkmodeCalenderTheme : lightmodeCalenderTheme}
                                enableSwipeMonths={true}
                            />
                        </View>

                        <View
                            style={[
                                styles.weekContainer,
                                {
                                    backgroundColor: theme.appBackground4,
                                    maxHeight: screenHeight * 0.26
                                }]}>
                            <TouchableOpacity
                                onPress={() =>
                                    navigation.navigate("GroceryFullList", {
                                        selectedTab,
                                        date: formatDateRange(),
                                        groceries: groceryData,
                                        rawData: rawData,
                                        mealsWithGroceries: mealsWithGroceries,
                                        startDate: startDate,
                                        endDate: endDate,
                                        onRefresh: () => {
                                            resetPagination();
                                            fetchGroceries(startDate, endDate, 1, false);
                                        },
                                    })
                                }
                                style={styles.weekHeader}>
                                <View style={styles.weekTitleRow}>
                                    <AppText style={[styles.weekTitle, { color: theme.text }]}>
                                        {formatDateRange()}
                                    </AppText>
                                </View>

                                <View style={styles.arrowButton}>
                                    <ArrowDown width={14} height={14} fill={Colors.red1} />
                                </View>
                            </TouchableOpacity>

                            {loading ? (
                                <View style={styles.loaderContainer}>
                                    <ListFooterLoader size="large" />
                                </View>
                            ) : (
                                <FlatList
                                    data={groceryData}
                                    keyExtractor={(item) => item.id.toString()}
                                    showsVerticalScrollIndicator={false}
                                    scrollEnabled={false}
                                    nestedScrollEnabled={false}
                                    ListEmptyComponent={
                                        <AppText style={[styles.emptyText, { color: theme.text1 }]}>
                                            No groceries available for selected dates
                                        </AppText>
                                    }
                                    renderItem={({ item }) => (
                                        <View style={[styles.itemCard, { backgroundColor: theme.level4 }]}>
                                            <View style={styles.itemLeft}>
                                                <View style={styles.foodIcon}>
                                                    <Egg width={10} height={10} />
                                                </View>
                                                <AppText style={[styles.itemName, { color: theme.text }]}>
                                                    {item.name}
                                                </AppText>
                                            </View>
                                            <AppText style={styles.itemQty}>{item.qty}</AppText>
                                        </View>
                                    )}
                                />
                            )}
                        </View>
                    </View>
                </ScrollView>
            </View>
        </AppView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1
    },
    mainContainer: {
        flex: 1,
        paddingHorizontal: moderateScale(12)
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
        marginTop: moderateScale(25),
        padding: moderateScale(6),
    },
    tab: {
        flex: 1,
        paddingVertical: moderateScale(10),
        alignItems: "center",
        borderRadius: 8,
    },
    activeTab: {
        backgroundColor: Colors.red1
    },
    tabText: {
        fontSize: moderateScale(16),
        fontFamily: Fonts.OutfitSemiBold,
    },
    calendarView: {
        flex: 1,
        marginTop: moderateScale(20),
        borderRadius: 10
    },
    calendarViewSeprate: {
        marginTop: moderateScale(5)
    },
    weekContainer: {
        flex: 1,
        marginTop: moderateScale(20),
        borderRadius: 14,
        paddingHorizontal: moderateScale(12),
        paddingVertical: moderateScale(10),
        margin: moderateScale(10),
    },
    itemCard: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        borderRadius: 16,
        paddingVertical: moderateScale(10),
        paddingHorizontal: moderateScale(12),
        marginVertical: moderateScale(5),
    },
    itemLeft: {
        flexDirection: "row",
        alignItems: "center"
    },
    itemName: {
        fontFamily: Fonts.OutfitMedium,
        fontSize: moderateScale(14)
    },
    itemQty: {
        fontFamily: Fonts.OutfitMedium,
        fontSize: moderateScale(12),
        color: Colors.red1,
        marginRight: moderateScale(15),
    },
    weekHeader: {
        alignItems: "center",
        justifyContent: "center",
        marginBottom: moderateScale(8),
        position: "relative",
    },
    weekTitleRow: {
        flexDirection: "row",
        alignItems: "baseline",
        justifyContent: "center",
    },
    weekTitle: {
        fontFamily: Fonts.OutfitBold,
        fontSize: moderateScale(16),
        textAlign: "center",
    },
    arrowButton: {
        position: "absolute",
        right: 15,
        top: "50%",
        transform: [{ translateY: -7 }],
    },
    foodIcon: {
        backgroundColor: Colors.redDisable,
        borderRadius: 8,
        padding: moderateScale(6),
        marginRight: moderateScale(15),
    },
    mealSection: {
        marginBottom: moderateScale(12),
    },
    mealHeader: {
        marginBottom: moderateScale(6),
    },
    mealTitle: {
        fontFamily: Fonts.OutfitBold,
        fontSize: moderateScale(14),
    },
    mealName: {
        fontFamily: Fonts.OutfitRegular,
        fontSize: moderateScale(12),
        marginTop: moderateScale(2),
    },
    scrollContent: {
        paddingBottom: moderateScale(120),
    },
    emptyText: {
        fontFamily: Fonts.OutfitRegular,
        fontSize: moderateScale(14),
        textAlign: "center",
        paddingVertical: moderateScale(20),
    },
    loaderContainer: {
        paddingVertical: moderateScale(30),
        justifyContent: "center",
        alignItems: "center",
    },
});
