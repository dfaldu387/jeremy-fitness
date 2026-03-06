import React, { useState, useCallback, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
} from 'react-native';
import { AppIcons, AppText, AppView, AppLoader, AppImageLoader } from '@components/shared';
import { moderateScale } from 'react-native-size-matters';
import { Colors, Fonts, screenHeight } from '@styles';
import { useTheme } from '@context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRoute, useFocusEffect } from '@react-navigation/native';
import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import CustomGraphCommon from '@components/custom/CustomGraphCommon';
import { FOOD_IMAGE_PATH } from '../../../../config';
import images from '@images/index';
import { Calendar } from 'react-native-calendars';
import dayjs from 'dayjs';
import { useGetDailyFoodSummary } from '@customHooks';
import { CalendarTransparent } from '@svgs/index';

const tabs = ['7D', '4W', '3M', '6M', '12M'];

const FoodItem = ({
    name,
    weight,
    calories,
    image,
    theme,
}: {
    name: string;
    weight: string;
    calories: number;
    image: any;
    theme: any;
}) => (
    <View style={[styles.foodItem, { backgroundColor: theme.appBackground6 }]}>
        <View style={styles.foodImageContainer}>
            {image ? (
                <AppImageLoader
                    source={image}
                    style={styles.foodImage}
                    defaultSource={images.foodImage}
                    borderRadius={moderateScale(8)}
                />
            ) : (
                <View style={[styles.foodImagePlaceholder, { backgroundColor: theme.appBackground4 }]}>
                    <AppIcons
                        type="MaterialCommunityIcons"
                        name="food"
                        size={20}
                        color={Colors.gray9}
                    />
                </View>
            )}
        </View>
        <View style={styles.foodInfo}>
            <AppText style={[styles.foodName, { color: theme.text }]} numberOfLines={1}>
                {name}
            </AppText>
        </View>
        <AppText style={[styles.foodWeight, { color: Colors.gray9 }]}>{weight}</AppText>
        <AppText style={styles.foodCalories}>{calories}</AppText>
    </View>
);

const MealSection = ({
    title,
    totalCalories,
    items,
    theme,
}: {
    title: string;
    totalCalories: number;
    items: any[];
    theme: any;
}) => {
    if (!items || items.length === 0) return null;

    return (
        <View style={styles.mealSection}>
            <View style={styles.mealHeader}>
                <AppText style={[styles.mealTitle, { color: theme.text }]}>{title}</AppText>
                <View style={styles.mealCaloriesContainer}>
                    <AppText style={[styles.mealCaloriesLabel, { color: Colors.gray9 }]}>
                        Calories
                    </AppText>
                    <AppText style={styles.mealCaloriesValue}>{totalCalories.toFixed(1)}</AppText>
                </View>
            </View>
            {items.map((item, index) => {
                const weight = item.total_weight_grams || item.weight_grams || item.quantity || '-';
                const imageSource = item.food_image
                    ? { uri: FOOD_IMAGE_PATH + item.food_image }
                    : null;

                return (
                    <FoodItem
                        key={item.id || index}
                        name={item.food_name || item.name || 'Food Item'}
                        weight={typeof weight === 'number' ? `${weight}g` : weight}
                        calories={Math.round(item.calories || 0)}
                        image={imageSource}
                        theme={theme}
                    />
                );
            })}
        </View>
    );
};

export default function CaloriesNutritionDashboard() {
    const { theme, mode } = useTheme();
    const insets = useSafeAreaInsets();
    const route = useRoute<any>();
    const [selectedTab, setSelectedTab] = useState('7D');
    const [showCalendar, setShowCalendar] = useState(false);
    const [selectedDate, setSelectedDate] = useState(dayjs().format('YYYY-MM-DD'));

    const isDark = mode === 'dark';
    const { foodEntriesData: passedData, chartData: passedChartData } = route.params || {};

    const { loading: dailySummaryLoading, foodSummary, getDailyFoodSummary, setFoodSummary } = useGetDailyFoodSummary();

    const foodEntriesData = passedData;

    const getDataPointCount = (tab: string) => {
        switch (tab) {
            case '7D': return 7;
            case '4W': return 4;
            case '3M': return 3;
            case '6M': return 6;
            case '12M': return 12;
            default: return 7;
        }
    };

    const getInitialLabels = (tab: string): string[] => {
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const today = new Date();

        switch (tab) {
            case '7D': {
                const labels: string[] = [];
                for (let i = 6; i >= 0; i--) {
                    const date = new Date(today);
                    date.setDate(today.getDate() - i);
                    labels.push(dayNames[date.getDay()]);
                }
                return labels;
            }
            case '4W':
                return ['W1', 'W2', 'W3', 'W4'];
            case '3M': {
                const labels: string[] = [];
                for (let i = 2; i >= 0; i--) {
                    const date = new Date(today);
                    date.setMonth(today.getMonth() - i);
                    labels.push(monthNames[date.getMonth()]);
                }
                return labels;
            }
            case '6M': {
                const labels: string[] = [];
                for (let i = 5; i >= 0; i--) {
                    const date = new Date(today);
                    date.setMonth(today.getMonth() - i);
                    labels.push(monthNames[date.getMonth()]);
                }
                return labels;
            }
            case '12M': {
                const labels: string[] = [];
                for (let i = 11; i >= 0; i--) {
                    const date = new Date(today);
                    date.setMonth(today.getMonth() - i);
                    labels.push(monthNames[date.getMonth()].slice(0, 1));
                }
                return labels;
            }
            default:
                return dayNames;
        }
    };

    const [chartData, setChartData] = useState(passedChartData || {
        labels: getInitialLabels('7D'),
        datasets: [
            {
                data: Array(getDataPointCount('7D')).fill(0),
                color: () => Colors.yellowF6D42E,
                strokeWidth: 3,
            },
        ],
    });

    useEffect(() => {
        if (selectedTab === 'calendar' && foodSummary) {
            const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
            const selectedDateObj = new Date(selectedDate);
            const previousDateObj = new Date(selectedDate);
            previousDateObj.setDate(selectedDateObj.getDate() - 1);

            const caloriesData = foodSummary.calories?.data;
            let day1Calories = 0;
            let day2Calories = 0;

            if (caloriesData && Array.isArray(caloriesData) && caloriesData.length >= 2) {
                day1Calories = caloriesData[0]?.calories || 0;
                day2Calories = caloriesData[1]?.calories || 0;
            } else if (caloriesData && Array.isArray(caloriesData) && caloriesData.length === 1) {
                day2Calories = caloriesData[0]?.calories || 0;
            } else {
                day2Calories = foodSummary.total_calories || 0;
            }

            setChartData({
                labels: [dayNames[previousDateObj.getDay()], dayNames[selectedDateObj.getDay()]],
                datasets: [
                    {
                        data: [day1Calories, day2Calories],
                        color: () => Colors.yellowF6D42E,
                        strokeWidth: 3,
                    },
                ],
            });
            return;
        }

        if (foodSummary?.calories?.data && Array.isArray(foodSummary.calories.data)) {
            const caloriesData = foodSummary.calories.data;
            let processedData: number[] = [];
            let processedLabels: string[] = [];

            switch (selectedTab) {
                case '7D': {
                    processedData = caloriesData.map((item: any) => item.calories || 0);
                    processedLabels = caloriesData.map((item: any) => item.day || '');
                    break;
                }
                case '4W': {
                    const weeklyData: number[] = [];
                    const weeksCount = Math.min(4, Math.ceil(caloriesData.length / 7));
                    for (let i = 0; i < weeksCount; i++) {
                        const weekStart = i * 7;
                        const weekEnd = Math.min(weekStart + 7, caloriesData.length);
                        const weekCalories = caloriesData
                            .slice(weekStart, weekEnd)
                            .reduce((sum: number, item: any) => sum + (item.calories || 0), 0);
                        weeklyData.push(weekCalories);
                    }
                    processedData = weeklyData;
                    processedLabels = weeklyData.map((_, index) => `W${index + 1}`);
                    break;
                }
                case '3M':
                case '6M':
                case '12M': {
                    const monthlyData: { [key: string]: number } = {};
                    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                    const monthCount = selectedTab === '3M' ? 3 : selectedTab === '6M' ? 6 : 12;

                    caloriesData.forEach((item: any) => {
                        const date = new Date(item.date);
                        const monthKey = `${date.getFullYear()}-${String(date.getMonth()).padStart(2, '0')}`;
                        if (!monthlyData[monthKey]) {
                            monthlyData[monthKey] = 0;
                        }
                        monthlyData[monthKey] += item.calories || 0;
                    });

                    const today = new Date();
                    const expectedMonths: string[] = [];
                    for (let i = monthCount - 1; i >= 0; i--) {
                        const date = new Date(today);
                        date.setMonth(today.getMonth() - i);
                        const monthKey = `${date.getFullYear()}-${String(date.getMonth()).padStart(2, '0')}`;
                        expectedMonths.push(monthKey);
                    }

                    processedData = expectedMonths.map(key => monthlyData[key] || 0);
                    processedLabels = expectedMonths.map(key => {
                        const month = parseInt(key.split('-')[1], 10);
                        return selectedTab === '12M' ? monthNames[month].slice(0, 1) : monthNames[month];
                    });
                    break;
                }
                default:
                    processedData = caloriesData.map((item: any) => item.calories || 0);
                    processedLabels = caloriesData.map((item: any) => item.day || '');
            }

            if (processedData.length === 0) {
                processedData = Array(getDataPointCount(selectedTab)).fill(0);
                processedLabels = getInitialLabels(selectedTab);
            }

            setChartData({
                labels: processedLabels,
                datasets: [
                    {
                        data: processedData,
                        color: () => Colors.yellowF6D42E,
                        strokeWidth: 3,
                    },
                ],
            });
        }
    }, [foodSummary, selectedTab, selectedDate]);

    const formatDate = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const getDateRangeForTab = (tab: string) => {
        const endDate = new Date();
        const startDate = new Date();

        switch (tab) {
            case '7D':
                startDate.setDate(endDate.getDate() - 6);
                break;
            case '4W':
                startDate.setDate(endDate.getDate() - 27);
                break;
            case '3M':
                startDate.setMonth(endDate.getMonth() - 3);
                break;
            case '6M':
                startDate.setMonth(endDate.getMonth() - 6);
                break;
            case '12M':
                startDate.setFullYear(endDate.getFullYear() - 1);
                break;
            default:
                startDate.setDate(endDate.getDate() - 6);
        }

        return {
            startDate: formatDate(startDate),
            endDate: formatDate(endDate),
        };
    };

    useFocusEffect(
        useCallback(() => {
            const { startDate, endDate } = getDateRangeForTab(selectedTab || '7D');
            getDailyFoodSummary({ startDate, endDate });
        }, [])
    );

    const getLatestDayBreakdown = () => {
        if (!foodEntriesData?.daily_breakdown?.length) return null;
        const sorted = [...foodEntriesData.daily_breakdown].sort(
            (a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime()
        );
        return sorted[0];
    };

    const getEntriesByType = (type: string) => {
        if (foodSummary?.breakdown) {
            const summaryBreakdown = foodSummary.breakdown[type as keyof typeof foodSummary.breakdown];
            if (summaryBreakdown?.items && summaryBreakdown.items.length > 0) {
                return summaryBreakdown.items.map((item: any) => ({
                    id: item.id,
                    food_name: item.dish_name || item.food_name,
                    calories: item.calories,
                    total_weight_grams: item.total_weight_grams,
                    food_image: item.food_image,
                    food_type: item.food_type,
                }));
            }
            return [];
        }

        const latestDay = getLatestDayBreakdown();
        const entries = latestDay?.entries || [];
        const filteredEntries = entries.filter((entry: any) => entry.food_type === type);

        return filteredEntries;
    };

    const getCaloriesByType = () => {
        if (foodSummary?.breakdown) {
            const breakdown = foodSummary.breakdown;
            return {
                breakfast: breakdown.breakfast?.calories || 0,
                lunch: breakdown.lunch?.calories || 0,
                dinner: breakdown.dinner?.calories || 0,
                snack: breakdown.snack?.calories || 0,
            };
        }

        const latestDay = getLatestDayBreakdown();
        const mealTotals = latestDay?.meal_totals;

        return {
            breakfast: mealTotals?.breakfast?.total_calories || 0,
            lunch: mealTotals?.lunch?.total_calories || 0,
            dinner: mealTotals?.dinner?.total_calories || 0,
            snack: mealTotals?.snack?.total_calories || 0,
        };
    };

    const caloriesByType = getCaloriesByType();

    const handleTabPress = async (tab: string) => {
        setSelectedTab(tab);
        setShowCalendar(false);
        setFoodSummary(null);

        const dataPointCount = getDataPointCount(tab);
        setChartData({
            labels: getInitialLabels(tab),
            datasets: [
                {
                    data: Array(dataPointCount).fill(0),
                    color: () => Colors.yellowF6D42E,
                    strokeWidth: 3,
                },
            ],
        });

        const { startDate, endDate } = getDateRangeForTab(tab);
        await getDailyFoodSummary({ startDate, endDate });
    };

    const handleCalendarToggle = () => {
        setShowCalendar((prev) => !prev);
    };

    const onDayPress = async (day: any) => {
        setSelectedDate(day.dateString);
        setShowCalendar(false);
        setSelectedTab('calendar');
        setFoodSummary(null);

        const selectedDateObj = new Date(day.dateString);
        const previousDateObj = new Date(day.dateString);
        previousDateObj.setDate(selectedDateObj.getDate() - 1);

        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

        setChartData({
            labels: [dayNames[previousDateObj.getDay()], dayNames[selectedDateObj.getDay()]],
            datasets: [
                {
                    data: [0, 0],
                    color: () => Colors.yellowF6D42E,
                    strokeWidth: 3,
                },
            ],
        });

        const startDate = formatDate(previousDateObj);
        const endDate = day.dateString;
        await getDailyFoodSummary({ startDate, endDate });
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
        dotColor: Colors.yellowF6D42E,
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
    };

    const chartConfig = {
        backgroundGradientFrom: theme.homeSubBg,
        backgroundGradientTo: theme.homeSubBg,
        backgroundGradientFromOpacity: 0,
        backgroundGradientToOpacity: 0,
        color: () => 'transparent',
        labelColor: () => (isDark ? Colors.white : Colors.black),
        strokeWidth: 2,
        decimalPlaces: 0,
        propsForLabels: {
            fontSize: moderateScale(10),
            fontFamily: Fonts.OutfitMedium,
        },
        propsForDots: {
            r: '4',
            strokeWidth: '2',
            stroke: Colors.yellowF6D42E,
        },
    };

    const getXAxisLabels = () => {
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const today = new Date();
        const labels: { day: string; date: string }[] = [];

        const caloriesData = foodSummary?.calories?.data;

        switch (selectedTab) {
            case 'calendar': {

                const selectedDateObj = new Date(selectedDate);
                const previousDateObj = new Date(selectedDate);
                previousDateObj.setDate(selectedDateObj.getDate() - 1);

                const prevFormattedDate = `${String(previousDateObj.getMonth() + 1).padStart(2, '0')}/${String(previousDateObj.getDate()).padStart(2, '0')}`;
                labels.push({
                    day: dayNames[previousDateObj.getDay()],
                    date: prevFormattedDate,
                });

                const selectedFormattedDate = `${String(selectedDateObj.getMonth() + 1).padStart(2, '0')}/${String(selectedDateObj.getDate()).padStart(2, '0')}`;
                labels.push({
                    day: dayNames[selectedDateObj.getDay()],
                    date: selectedFormattedDate,
                });
                break;
            }
            case '7D': {
                if (caloriesData && caloriesData.length > 0) {
                    caloriesData.forEach((item) => {
                        labels.push({
                            day: item.day,
                            date: item.formatted_date,
                        });
                    });
                } else {
                    for (let i = 6; i >= 0; i--) {
                        const date = new Date(today);
                        date.setDate(today.getDate() - i);
                        const dateLabel = `${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}`;
                        labels.push({
                            day: dayNames[date.getDay()],
                            date: dateLabel,
                        });
                    }
                }
                break;
            }
            case '4W': {
                if (caloriesData && caloriesData.length > 0) {
                    const weeksCount = Math.min(4, Math.ceil(caloriesData.length / 7));
                    for (let i = 0; i < weeksCount; i++) {
                        const weekStart = i * 7;
                        const startItem = caloriesData[weekStart];
                        labels.push({
                            day: `W${i + 1}`,
                            date: startItem?.formatted_date || '',
                        });
                    }
                } else {
                    for (let i = 3; i >= 0; i--) {
                        const weekStart = new Date(today);
                        weekStart.setDate(today.getDate() - (i * 7) - 6);
                        labels.push({
                            day: `W${4 - i}`,
                            date: `${String(weekStart.getMonth() + 1).padStart(2, '0')}/${String(weekStart.getDate()).padStart(2, '0')}`,
                        });
                    }
                }
                break;
            }
            case '3M': {
                for (let i = 2; i >= 0; i--) {
                    const date = new Date(today);
                    date.setMonth(today.getMonth() - i);
                    labels.push({
                        day: monthNames[date.getMonth()],
                        date: String(date.getFullYear()),
                    });
                }
                break;
            }
            case '6M': {
                for (let i = 5; i >= 0; i--) {
                    const date = new Date(today);
                    date.setMonth(today.getMonth() - i);
                    labels.push({
                        day: monthNames[date.getMonth()],
                        date: String(date.getFullYear()).slice(-2),
                    });
                }
                break;
            }
            case '12M': {
                for (let i = 11; i >= 0; i--) {
                    const date = new Date(today);
                    date.setMonth(today.getMonth() - i);
                    labels.push({
                        day: monthNames[date.getMonth()].slice(0, 1),
                        date: String(date.getFullYear()).slice(-2),
                    });
                }
                break;
            }
            default: {
                if (caloriesData && caloriesData.length > 0) {
                    caloriesData.forEach((item) => {
                        labels.push({
                            day: item.day,
                            date: item.formatted_date,
                        });
                    });
                } else {
                    for (let i = 6; i >= 0; i--) {
                        const date = new Date(today);
                        date.setDate(today.getDate() - i);
                        const dateLabel = `${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}`;
                        labels.push({
                            day: dayNames[date.getDay()],
                            date: dateLabel,
                        });
                    }
                }
            }
        }

        return labels;
    };

    const handleDataPointClick = (_data: any) => { };

    const getHighestCalories = () => {
        const dataPoints = chartData?.datasets?.[0]?.data || [];
        if (dataPoints.length === 0) return 0;
        return Math.max(...dataPoints);
    };

    const getTotalCaloriesFromAPI = () => {
        return foodSummary?.total_calories || 0;
    };

    const highestCalories = getHighestCalories();
    const totalCaloriesFromAPI = getTotalCaloriesFromAPI();
    const percentChange = '+1%';

    return (
        <AppView
            style={[
                styles.container,
                {
                    backgroundColor: theme.homeBg,
                    paddingTop: insets.top,
                }]}>
            <CommonHeaderNewsContents
                type="calories"
                menuIconPressScreen="NutritionDashboard"
            />

            <AppText style={[styles.screenTitle, { color: theme.text }]}>Calories</AppText>

            <View style={[styles.tabContainer, { backgroundColor: theme.appBackground6 }]}>
                {tabs.map((tab) => {
                    const isActive = tab === selectedTab && selectedTab !== 'calendar';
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
                    style={[styles.iconTab, (showCalendar || selectedTab === 'calendar') && styles.activeTab]}
                    onPress={handleCalendarToggle}
                    activeOpacity={0.7}>
                    <CalendarTransparent fill={(showCalendar || selectedTab === 'calendar') ? Colors.white : theme.text} />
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

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={[styles.scrollContent, {
                    paddingBottom: screenHeight * 0.1,
                }]}
                showsVerticalScrollIndicator={false}>
                <CustomGraphCommon
                    title="Calories"
                    value={Math.round(totalCaloriesFromAPI).toString()}
                    unit="kcal"
                    change={percentChange}
                    kcal={`Peak: ${Math.round(highestCalories)} kcal`}
                    chartData={chartData}
                    chartConfig={chartConfig}
                    lineColor={Colors.yellowF6D42E}
                    theme={theme}
                    onDataPointClick={handleDataPointClick}
                    xAxisLabels={getXAxisLabels()}
                />
                {(() => {
                    const breakfastItems = getEntriesByType('breakfast');
                    const lunchItems = getEntriesByType('lunch');
                    const dinnerItems = getEntriesByType('dinner');
                    const snackItems = getEntriesByType('snack');

                    const hasNoData =
                        (!breakfastItems || breakfastItems.length === 0) &&
                        (!lunchItems || lunchItems.length === 0) &&
                        (!dinnerItems || dinnerItems.length === 0) &&
                        (!snackItems || snackItems.length === 0);

                    if (hasNoData && !dailySummaryLoading) {
                        return (
                            <View style={styles.noDataContainer}>
                                <AppIcons
                                    type="MaterialCommunityIcons"
                                    name="food-off"
                                    size={50}
                                    color={Colors.gray9}
                                />
                                <AppText style={[styles.noDataText, { color: theme.text }]}>
                                    No food entries found
                                </AppText>
                                <AppText style={[styles.noDataSubText, { color: Colors.gray9 }]}>
                                    Start tracking your meals to see data here
                                </AppText>
                            </View>
                        );
                    }

                    return (
                        <>
                            <MealSection
                                title="Breakfast"
                                totalCalories={caloriesByType.breakfast}
                                items={breakfastItems}
                                theme={theme}
                            />
                            <MealSection
                                title="Lunch"
                                totalCalories={caloriesByType.lunch}
                                items={lunchItems}
                                theme={theme}
                            />
                            <MealSection
                                title="Dinner"
                                totalCalories={caloriesByType.dinner}
                                items={dinnerItems}
                                theme={theme}
                            />
                            <MealSection
                                title="Snacks"
                                totalCalories={caloriesByType.snack}
                                items={snackItems}
                                theme={theme}
                            />
                        </>
                    );
                })()}
            </ScrollView>

            {/* Daily Food Summary Loading */}
            <AppLoader visible={dailySummaryLoading} />
        </AppView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: moderateScale(16),
        paddingBottom: moderateScale(30),
    },
    screenTitle: {
        fontFamily: Fonts.DrukWideBold,
        fontSize: moderateScale(18),
        textAlign: 'center',
        marginTop: moderateScale(10),
    },
    tabContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        borderRadius: 12,
        paddingHorizontal: moderateScale(8),
        paddingVertical: moderateScale(6),
        alignItems: "center",
        marginVertical: moderateScale(9),
        alignSelf: "center",
        width: "90%",
    },
    tab: {
        paddingVertical: moderateScale(8),
        paddingHorizontal: moderateScale(8),
        borderRadius: 8,
    },
    activeTab: {
        backgroundColor: Colors.red1
    },
    label: {
        fontSize: moderateScale(16),
        fontFamily: Fonts.OutfitSemiBold,
    },
    iconTab: {
        padding: moderateScale(6),
        borderRadius: 6,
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
    mealSection: {
        marginBottom: moderateScale(20),
    },
    mealHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: moderateScale(12),
    },
    mealTitle: {
        fontFamily: Fonts.OutfitBold,
        fontSize: moderateScale(18),
    },
    mealCaloriesContainer: {
        alignItems: 'flex-end',
    },
    mealCaloriesLabel: {
        fontFamily: Fonts.OutfitSemiBold,
        fontSize: moderateScale(14),
    },
    mealCaloriesValue: {
        fontFamily: Fonts.OutfitSemiBold,
        fontSize: moderateScale(16),
        color: Colors.yellowF6D42E,
    },
    foodItem: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: moderateScale(12),
        padding: moderateScale(10),
        marginBottom: moderateScale(8),
    },
    foodImageContainer: {
        marginRight: moderateScale(12),
    },
    foodImage: {
        width: moderateScale(40),
        height: moderateScale(40),
        borderRadius: moderateScale(8),
    },
    foodImagePlaceholder: {
        width: moderateScale(40),
        height: moderateScale(40),
        borderRadius: moderateScale(8),
        justifyContent: 'center',
        alignItems: 'center',
    },
    foodInfo: {
        flex: 1,
    },
    foodName: {
        fontFamily: Fonts.OutfitMedium,
        fontSize: moderateScale(14),
    },
    foodWeight: {
        fontFamily: Fonts.OutfitRegular,
        fontSize: moderateScale(12),
        marginRight: moderateScale(16),
    },
    foodCalories: {
        fontFamily: Fonts.OutfitBold,
        fontSize: moderateScale(14),
        color: Colors.yellowF6D42E,
        minWidth: moderateScale(40),
        textAlign: 'right',
    },
    noDataContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: moderateScale(40),
        marginTop: moderateScale(20),
    },
    noDataText: {
        fontFamily: Fonts.OutfitSemiBold,
        fontSize: moderateScale(16),
        marginTop: moderateScale(16),
    },
    noDataSubText: {
        fontFamily: Fonts.OutfitRegular,
        fontSize: moderateScale(13),
        marginTop: moderateScale(8),
        textAlign: 'center',
    },
});
