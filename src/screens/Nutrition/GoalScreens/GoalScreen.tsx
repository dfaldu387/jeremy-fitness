import { AppText, AppView, ListFooterLoader } from "@components/shared";
import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from "react-native";
import { moderateScale } from "react-native-size-matters";
import Svg, { Rect } from "react-native-svg";
import { useTheme } from "@context/ThemeContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors, Fonts, screenHeight, screenWidth } from "@styles";
import { useNavigation } from "@react-navigation/native";
import { CommonHeaderNewsContents } from "@components/custom";
import dayjs from "dayjs";
import weekOfYear from "dayjs/plugin/weekOfYear";
import { Calendar } from "react-native-calendars";
import { useDayWiseMealBreakdown } from "@customHooks";
import { CalendarTransparent } from "@svgs/index";

dayjs.extend(weekOfYear);

const tabs = ['7D', "4W", "3M", "6M", "12M"];

const GoalScreen = () => {
    const { theme, mode } = useTheme();
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<any>();

    const { loading, breakdownData, getDayWiseMealBreakdown } = useDayWiseMealBreakdown();

    const usableHeight = screenHeight - (insets.top + screenHeight * 0.12 - 10);
    const cardHeight = usableHeight / 2.6;
    const isDark = mode === "dark";

    const [selectedDate, setSelectedDate] = useState(dayjs().format("YYYY-MM-DD"));
    const [selectedTab, setSelectedTab] = useState("7D");
    const [showCalendar, setShowCalendar] = useState(false);
    const [isCalendarWeekMode, setIsCalendarWeekMode] = useState(false);

    useEffect(() => {
        handleTabPress("7D");
    }, []);

    const handleTabPress = async (tab: string) => {
        setSelectedTab(tab);
        setShowCalendar(false);
        setIsCalendarWeekMode(false);

        await getDayWiseMealBreakdown({ period: tab });
    };

    const handleCalendarToggle = () => {
        setShowCalendar((prev) => !prev);
        setSelectedTab("");
    };

    const lightmodeCalenderTheme = {
        backgroundColor: theme.appBackground2,
        calendarBackground: theme.appBackground2,
        dayTextColor: Colors.black,
        monthTextColor: Colors.black,
        textMonthFontFamily: Fonts.OutfitSemiBold,
        textDayFontFamily: Fonts.OutfitRegular,
        textDayHeaderFontFamily: Fonts.OutfitBold,
        arrowColor: Colors.red1,
        todayTextColor: Colors.red1,
        selectedDayBackgroundColor: Colors.red1,
        selectedDayTextColor: Colors.white,
        textDisabledColor: Colors.gray3,
        textSectionTitleColor: Colors.black,
        dotColor: Colors.red1,
        selectedDotColor: Colors.white,
    };

    const darkmodeCalenderTheme = {
        backgroundColor: theme.appBackground4,
        calendarBackground: theme.appBackground4,
        dayTextColor: Colors.white,
        monthTextColor: Colors.white,
        textMonthFontFamily: Fonts.OutfitSemiBold,
        textDayFontFamily: Fonts.OutfitRegular,
        textDayHeaderFontFamily: Fonts.OutfitBold,
        arrowColor: Colors.red1,
        todayTextColor: Colors.red1,
        selectedDayBackgroundColor: Colors.red1,
        selectedDayTextColor: Colors.white,
        textDisabledColor: Colors.gray5,
        textSectionTitleColor: Colors.white,
        dotColor: Colors.red1,
        selectedDotColor: Colors.white,
    }

    const onDayPress = async (day: any) => {
        const date = day.dateString;
        setSelectedDate(date);
        setIsCalendarWeekMode(true);
        setSelectedTab("");

        await getDayWiseMealBreakdown({ date: date });
    };

    const buildMetrics = () => {
        const apiChartData = breakdownData?.chart_data;

        if (!apiChartData || apiChartData.length === 0) {
            return [];
        }

        const getChartDataForKey = (key: string) => {
            return apiChartData.map((item: any) => ({
                date: item.date,
                value: item[key] || 0,
                weekNumber: item.weekNumber,
                weekStart: item.weekStart,
                weekEnd: item.weekEnd,
            }));
        };

        return [
            {
                id: "1",
                title: "Water Intake",
                range: { min: 0, max: 5000 },
                calTextColor: Colors.tertiary9,
                chartData: getChartDataForKey("water_intake"),
            },
            {
                id: "2",
                title: "Calories",
                range: { min: 0, max: 4000 },
                calTextColor: Colors.tertiary9,
                chartData: getChartDataForKey("calories"),
            },
            {
                id: "3",
                title: "Protein",
                range: { min: 0, max: 300 },
                calTextColor: Colors.tertiary9,
                chartData: getChartDataForKey("protein"),
            },
            {
                id: "4",
                title: "Carbohydrates",
                range: { min: 0, max: 500 },
                calTextColor: Colors.tertiary9,
                chartData: getChartDataForKey("carbohydrates"),
            },
            {
                id: "5",
                title: "Total Fat",
                range: { min: 0, max: 200 },
                calTextColor: Colors.tertiary9,
                chartData: getChartDataForKey("fat"),
            },
            {
                id: "6",
                title: "Saturated Fat",
                range: { min: 0, max: 100 },
                calTextColor: Colors.red1,
                chartData: getChartDataForKey("saturated_fat"),
            },
            {
                id: "7",
                title: "Unsaturated Fat",
                range: { min: 0, max: 100 },
                calTextColor: Colors.tertiary9,
                chartData: getChartDataForKey("unsaturated_fat"),
            },
            {
                id: "8",
                title: "Cholesterol",
                range: { min: 0, max: 600 },
                calTextColor: Colors.tertiary9,
                chartData: getChartDataForKey("cholesterol"),
            },
            {
                id: "9",
                title: "Fiber",
                range: { min: 0, max: 50 },
                calTextColor: Colors.tertiary9,
                chartData: getChartDataForKey("fiber"),
            },
            {
                id: "10",
                title: "Sugar",
                range: { min: 0, max: 100 },
                calTextColor: Colors.red1,
                chartData: getChartDataForKey("sugar"),
            },
            {
                id: "11",
                title: "Body Weight",
                range: { min: 0, max: 300 },
                calTextColor: Colors.tertiary9,
                chartData: getChartDataForKey("body_weight"),
            },
        ];
    };


    const handleBackPress = () => navigation.goBack();

    const formatDateLabel = (item: any, index: number, totalItems: number, effectiveTab?: string) => {
        const d = dayjs(item.date);
        const tab = effectiveTab || selectedTab;

        switch (tab) {
            case "7D":
                return d.format("MM/DD");

            case "4W":
                if (item.weekStart && item.weekEnd) {
                    const start = dayjs(item.weekStart);
                    const end = dayjs(item.weekEnd);
                    return `${start.format("MM/DD")}-${end.format("MM/DD")}`;
                }
                const weekStart = d.startOf('week');
                const weekEnd = d.endOf('week');
                return `${weekStart.format("MM/DD")}-${weekEnd.format("MM/DD")}`;

            case "3M":
                return d.format("MMMM");

            case "6M":
            case "12M":
                return d.format("MMM");

            default:
                return d.format("MM/DD");
        }
    };

    const formatFooterDate = (item: any, effectiveTab?: string) => {
        const d = dayjs(item.date);
        const tab = effectiveTab || (isCalendarWeekMode ? "7D" : selectedTab);

        switch (tab) {
            case "7D":
                return d.format("MM/DD/YYYY");

            case "4W":
                if (item.weekStart && item.weekEnd) {
                    const start = dayjs(item.weekStart);
                    const end = dayjs(item.weekEnd);
                    return `${start.format("MM/DD")}-${end.format("MM/DD")}`;
                }
                const weekStart = d.startOf('week');
                const weekEnd = d.endOf('week');
                return `${weekStart.format("MM/DD")}-${weekEnd.format("MM/DD")}`;

            case "3M":
            case "6M":
            case "12M":
                return d.format("MMMM YYYY");

            default:
                return d.format("MM/DD/YYYY");
        }
    };

    const MetricCard = ({ title, range, calTextColor, chartData }: any) => {
        const minY = range?.min || 0;
        const maxY = range?.max || 100;
        const cardChartData = chartData || [];

        const graphWidth = screenWidth * 0.82;
        let barWidth: number;

        const effectiveTab = isCalendarWeekMode ? "7D" : selectedTab;

        switch (effectiveTab) {
            case "7D":
                barWidth = moderateScale(24);
                break;
            case "4W":
                barWidth = moderateScale(45);
                break;
            case "3M":
                barWidth = moderateScale(65);
                break;
            case "6M":
                barWidth = moderateScale(30);
                break;
            case "12M":
                barWidth = moderateScale(14);
                break;
            default:
                barWidth = moderateScale(24);
        }

        const [localSelectedIndex, setLocalSelectedIndex] = useState<number>(cardChartData.length - 1);

        useEffect(() => {
            setLocalSelectedIndex(cardChartData.length - 1);
        }, [cardChartData.length]);

        const selectedItem = cardChartData[localSelectedIndex] || cardChartData[cardChartData.length - 1];

        const getFooterDate = () => {
            if (selectedItem?.date) {
                return formatFooterDate(selectedItem, effectiveTab);
            }
            return '';
        };

        const getFooterValue = () => {
            if (selectedItem?.value !== undefined) {
                const value = selectedItem.value;
                if (title === "Calories") {
                    return `${Math.round(value)} kcal`;
                }
                return `${Math.round(value)}`;
            }
            return '';
        };

        return (
            <View style={[styles.card, { height: cardHeight, backgroundColor: theme.appBackground6 }]}>
                <View style={styles.header}>
                    <Text style={[styles.cardTitle, { color: theme.text }]}>{title}</Text>
                </View>

                <View style={styles.chartScrollContainer}>
                    <View style={[styles.chartContainer, { width: graphWidth }]}>
                        <Svg height={100} width={graphWidth} viewBox={`0 0 ${graphWidth} 100`}>
                            {cardChartData.map((item: any, index: number) => {
                                const clampedValue = Math.max(minY, Math.min(item.value, maxY));
                                const normalized = (clampedValue - minY) / (maxY - minY);
                                const maxBarHeight = 85;
                                const minBarHeight = 20;
                                const barHeight = minBarHeight + normalized * (maxBarHeight - minBarHeight);
                                const slotWidth = graphWidth / cardChartData.length;
                                const x = (index * slotWidth) + (slotWidth - barWidth) / 2;
                                const y = 95 - barHeight;
                                const isSelected = index === localSelectedIndex;

                                return (
                                    <Rect
                                        key={index}
                                        x={x}
                                        y={y}
                                        width={barWidth}
                                        height={barHeight}
                                        rx={barWidth / 2}
                                        ry={barWidth / 2}
                                        fill={isSelected ? Colors.white : theme.level5}
                                        opacity={isSelected ? 1 : 0.6}
                                        onPress={() => setLocalSelectedIndex(index)}
                                    />
                                );
                            })}
                        </Svg>

                        <View style={styles.dateLabelsContainer}>
                            {cardChartData.map((item: any, index: number) => {
                                const isSelected = index === localSelectedIndex;
                                const slotWidth = graphWidth / cardChartData.length;

                                return (
                                    <TouchableOpacity
                                        key={index}
                                        onPress={() => setLocalSelectedIndex(index)}
                                        style={[styles.dateLabelTouchable, { width: slotWidth }]}>
                                        <Text
                                            numberOfLines={1}
                                            adjustsFontSizeToFit
                                            minimumFontScale={0.6}
                                            style={[
                                                styles.dateText,
                                                {
                                                    color: isSelected ? Colors.white : theme.level5,
                                                    fontSize: effectiveTab === "4W" ? moderateScale(8) :
                                                        effectiveTab === "12M" ? moderateScale(8) :
                                                            effectiveTab === "3M" ? moderateScale(12) : moderateScale(10),
                                                    textAlign: 'center',
                                                },
                                            ]}>
                                            {formatDateLabel(item, index, cardChartData.length, effectiveTab)}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </View>
                </View>

                <View style={styles.footer}>
                    <Text style={[styles.selectedDate, { color: theme.text }]}>{getFooterDate()}</Text>
                    <View style={styles.weightSection}>
                        <Text style={[styles.weightValue, { color: calTextColor }]}>{getFooterValue()}</Text>
                        <Text style={[styles.percentage, { color: Colors.tertiary9 }]}>0%</Text>
                    </View>
                </View>
            </View>
        );
    };

    return (
        <AppView
            style={[
                styles.container, {
                    backgroundColor: theme.homeBg,
                    paddingTop: insets.top,
                }]}>
            <CommonHeaderNewsContents
                menuIconPressScreen='NutritionDashboard'
                type={"calories"} onBackPress={handleBackPress} />

            <AppText style={[styles.title, { color: theme.text }]}>Goals / Tracking</AppText>

            <View style={[styles.tabContainer, { backgroundColor: theme.appBackground6 }]}>
                {tabs.map((tab) => {
                    const isActive = tab === selectedTab && !showCalendar;
                    return (
                        <TouchableOpacity
                            key={tab}
                            style={[styles.tab, isActive && styles.activeTab]}
                            onPress={() => handleTabPress(tab)}
                            activeOpacity={0.7}>
                            <Text
                                style={[
                                    styles.label,
                                    { color: isActive ? Colors.white : theme.text },
                                ]}>
                                {tab}
                            </Text>
                        </TouchableOpacity>
                    );
                })}

                <TouchableOpacity
                    style={[styles.iconTab, showCalendar && styles.activeTab]}
                    onPress={handleCalendarToggle}
                    activeOpacity={0.7}>
                    <CalendarTransparent fill={showCalendar ? Colors.white : theme.text} />
                </TouchableOpacity>
            </View>

            {showCalendar && (
                <View style={[styles.calendarViewSeparate, { backgroundColor: theme.appBackground4 }]}>
                    <Calendar
                        current={selectedDate}
                        onDayPress={onDayPress}
                        markedDates={{
                            [selectedDate]: {
                                selected: true,
                                selectedColor: Colors.red1,
                            },
                        }}
                        theme={isDark ? darkmodeCalenderTheme : lightmodeCalenderTheme}
                        enableSwipeMonths={true}
                    />
                </View>
            )}

            {loading ? (
                <View style={styles.loadingContainer}>
                    <ListFooterLoader size="large" />
                </View>
            ) : buildMetrics().length === 0 ? (
                <View style={styles.noDataContainer}>
                    <Text style={[styles.noDataText, { color: theme.text1 }]}>No data available</Text>
                    <Text style={[styles.noDataSubText, { color: theme.text1 }]}>
                        Start tracking your nutrition to see your progress here
                    </Text>
                </View>
            ) : (
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.metricsScrollContent}
                    nestedScrollEnabled={true}>
                    {buildMetrics().map((item) => (
                        <MetricCard
                            key={item.id}
                            title={item.title}
                            range={item.range}
                            calTextColor={item.calTextColor}
                            chartData={item.chartData}
                        />
                    ))}
                </ScrollView>
            )}
        </AppView>
    );
};

export default GoalScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    card: {
        borderRadius: 14,
        padding: moderateScale(14),
        width: "90%",
        alignSelf: "center",
        marginBottom: moderateScale(15),
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: moderateScale(6),
    },
    title: {
        fontFamily: Fonts.DrukWideBold,
        fontSize: moderateScale(18),
        textAlign: "center",
        marginTop: moderateScale(10),
    },
    cardTitle: {
        fontSize: moderateScale(18),
        fontFamily: Fonts.OutfitSemiBold,
    },
    tabContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        borderRadius: 12,
        paddingHorizontal: moderateScale(8),
        paddingVertical: moderateScale(6),
        alignItems: "center",
        marginVertical: moderateScale(19),
        alignSelf: "center",
        width: "90%",
    },
    tab: {
        paddingVertical: moderateScale(8),
        paddingHorizontal: moderateScale(8),
        borderRadius: 8,
    },
    activeTab: {
        backgroundColor: Colors.red1,
    },
    label: {
        fontSize: moderateScale(16),
        fontFamily: Fonts.OutfitSemiBold,
    },
    iconTab: {
        padding: moderateScale(6),
        borderRadius: 6,
    },
    goalText: {
        fontFamily: Fonts.OutfitSemiBold,
        fontSize: moderateScale(12),
    },
    chartContainer: {
        justifyContent: "center",
        alignItems: "center",
        marginVertical: moderateScale(4),
    },
    chartScrollContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: moderateScale(4),
    },
    dateText: {
        fontSize: moderateScale(12),
    },
    footer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-end",
        marginTop: moderateScale(8),
    },
    selectedDate: {
        fontFamily: Fonts.OutfitSemiBold,
        fontSize: moderateScale(16),
        marginBottom: moderateScale(8),
    },
    weightSection: {
        alignItems: "flex-end",
    },
    weightValue: {
        fontSize: moderateScale(16),
        fontFamily: Fonts.OutfitSemiBold,
    },
    percentage: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.OutfitSemiBold,
        marginTop: moderateScale(2),
    },
    calendarView: {
        flex: 1,
        marginTop: moderateScale(20),
        borderRadius: 10,
    },
    calendarViewSeparate: {
        borderRadius: moderateScale(14),
        marginBottom: moderateScale(10),
        marginHorizontal: '5%',
        overflow: 'hidden',
        elevation: 2,
        alignSelf: 'center',
        width: '90%',
    },
    dateLabelsContainer: {
        flexDirection: 'row',
        marginTop: moderateScale(8),
    },
    dateLabelTouchable: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    metricsScrollContent: {
        paddingBottom: screenHeight * 0.12,
    },
    weekContainer: {
        flex: 1,
        marginTop: moderateScale(20),
        borderRadius: 14,
        paddingHorizontal: moderateScale(12),
        paddingVertical: moderateScale(10),
        margin: moderateScale(10)
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: moderateScale(100),
    },
    loadingText: {
        marginTop: moderateScale(16),
        fontSize: moderateScale(14),
        fontFamily: Fonts.OutfitRegular,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: moderateScale(100),
    },
    emptyText: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.OutfitRegular,
    },
    noDataContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: moderateScale(100),
        paddingHorizontal: moderateScale(20),
    },
    noDataText: {
        fontSize: moderateScale(18),
        fontFamily: Fonts.OutfitSemiBold,
        marginBottom: moderateScale(8),
    },
    noDataSubText: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.OutfitRegular,
        textAlign: 'center',
    },
});
