import React, { useState, useCallback, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
} from 'react-native';
import { AppText, AppView } from '@components/shared';
import { moderateScale } from 'react-native-size-matters';
import { Colors, Fonts, screenHeight } from '@styles';
import { useTheme } from '@context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import { Calendar } from 'react-native-calendars';
import dayjs from 'dayjs';
import { CustomGraphCommon } from '@components/custom';
import { useGetMacronutrients } from '@customHooks';
import { CalendarTransparent } from '@svgs/index';

const tabs = ['7D', '4W', '3M', '6M', '12M'];

export default function MacronutrientsNutritionDashboard() {
    const { theme, mode } = useTheme();
    const insets = useSafeAreaInsets();
    const [selectedTab, setSelectedTab] = useState('7D');
    const [showCalendar, setShowCalendar] = useState(false);
    const [selectedDate, setSelectedDate] = useState(dayjs().format('YYYY-MM-DD'));
    const isDark = mode === 'dark';

    const { macronutrientsData, getMacronutrients } = useGetMacronutrients();

    const getDataPointCount = (tab: string) => {
        switch (tab) {
            case '7D': return 7;
            case '4W': return 4;
            case '3M': return 3;
            case '6M': return 6;
            case '12M': return 12;
            case 'calendar': return 2;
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

    const [carbsChartData, setCarbsChartData] = useState({
        labels: getInitialLabels('7D'),
        datasets: [{ data: Array(7).fill(0), strokeWidth: 2 }],
    });

    const [fatChartData, setFatChartData] = useState({
        labels: getInitialLabels('7D'),
        datasets: [{ data: Array(7).fill(0), strokeWidth: 2 }],
    });

    const [proteinChartData, setProteinChartData] = useState({
        labels: getInitialLabels('7D'),
        datasets: [{ data: Array(7).fill(0), strokeWidth: 2 }],
    });

    useEffect(() => {
        if (!macronutrientsData?.calories?.data) {
            return;
        }

        const dayWiseData = macronutrientsData.calories.data;

        if (selectedTab === 'calendar') {
            const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
            const selectedDateObj = new Date(selectedDate);
            const previousDateObj = new Date(selectedDate);
            previousDateObj.setDate(selectedDateObj.getDate() - 1);

            const previousDateStr = previousDateObj.toISOString().split('T')[0];
            const selectedDateStr = selectedDate;

            const day1Item = dayWiseData.find((item: any) => item.date === previousDateStr);
            const day2Item = dayWiseData.find((item: any) => item.date === selectedDateStr);

            const day1Data = {
                carbs: day1Item?.carbohydrates || 0,
                fat: day1Item?.fat || 0,
                protein: day1Item?.protein || 0,
            };
            const day2Data = {
                carbs: day2Item?.carbohydrates || 0,
                fat: day2Item?.fat || 0,
                protein: day2Item?.protein || 0,
            };

            const labels = [dayNames[previousDateObj.getDay()], dayNames[selectedDateObj.getDay()]];

            setCarbsChartData({
                labels,
                datasets: [{ data: [day1Data.carbs, day2Data.carbs], strokeWidth: 2 }],
            });
            setFatChartData({
                labels,
                datasets: [{ data: [day1Data.fat, day2Data.fat], strokeWidth: 2 }],
            });
            setProteinChartData({
                labels,
                datasets: [{ data: [day1Data.protein, day2Data.protein], strokeWidth: 2 }],
            });
            return;
        }

        let processedCarbs: number[] = [];
        let processedFat: number[] = [];
        let processedProtein: number[] = [];
        let processedLabels: string[] = [];

        switch (selectedTab) {
            case '7D': {
                const last7Days = dayWiseData.slice(-7);
                processedCarbs = last7Days.map((item: any) => item.carbohydrates || 0);
                processedFat = last7Days.map((item: any) => item.fat || 0);
                processedProtein = last7Days.map((item: any) => item.protein || 0);
                processedLabels = last7Days.map((item: any) => item.day || '');
                break;
            }
            case '4W': {
                const last28Days = dayWiseData.slice(-28);
                const weeksCount = Math.min(4, Math.ceil(last28Days.length / 7));

                for (let i = 0; i < weeksCount; i++) {
                    const weekStart = i * 7;
                    const weekEnd = Math.min(weekStart + 7, last28Days.length);
                    const weekData = last28Days.slice(weekStart, weekEnd);

                    processedCarbs.push(weekData.reduce((sum: number, item: any) => sum + (item.carbohydrates || 0), 0));
                    processedFat.push(weekData.reduce((sum: number, item: any) => sum + (item.fat || 0), 0));
                    processedProtein.push(weekData.reduce((sum: number, item: any) => sum + (item.protein || 0), 0));
                    processedLabels.push(`W${i + 1}`);
                }
                break;
            }
            case '3M':
            case '6M':
            case '12M': {
                const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                const monthCount = selectedTab === '3M' ? 3 : selectedTab === '6M' ? 6 : 12;

                const monthlyCarbs: { [key: string]: number } = {};
                const monthlyFat: { [key: string]: number } = {};
                const monthlyProtein: { [key: string]: number } = {};

                dayWiseData.forEach((item: any) => {
                    const date = new Date(item.date);
                    const monthKey = `${date.getFullYear()}-${String(date.getMonth()).padStart(2, '0')}`;
                    if (!monthlyCarbs[monthKey]) {
                        monthlyCarbs[monthKey] = 0;
                        monthlyFat[monthKey] = 0;
                        monthlyProtein[monthKey] = 0;
                    }
                    monthlyCarbs[monthKey] += item.carbohydrates || 0;
                    monthlyFat[monthKey] += item.fat || 0;
                    monthlyProtein[monthKey] += item.protein || 0;
                });

                const today = new Date();
                const expectedMonths: string[] = [];
                for (let i = monthCount - 1; i >= 0; i--) {
                    const date = new Date(today);
                    date.setMonth(today.getMonth() - i);
                    const monthKey = `${date.getFullYear()}-${String(date.getMonth()).padStart(2, '0')}`;
                    expectedMonths.push(monthKey);
                }

                processedCarbs = expectedMonths.map(key => monthlyCarbs[key] || 0);
                processedFat = expectedMonths.map(key => monthlyFat[key] || 0);
                processedProtein = expectedMonths.map(key => monthlyProtein[key] || 0);
                processedLabels = expectedMonths.map(key => {
                    const month = parseInt(key.split('-')[1], 10);
                    return selectedTab === '12M' ? monthNames[month].slice(0, 1) : monthNames[month];
                });
                break;
            }
            default: {
                const lastDays = dayWiseData.slice(-7);
                processedCarbs = lastDays.map((item: any) => item.carbohydrates || 0);
                processedFat = lastDays.map((item: any) => item.fat || 0);
                processedProtein = lastDays.map((item: any) => item.protein || 0);
                processedLabels = lastDays.map((item: any) => item.day || '');
            }
        }

        if (processedCarbs.length === 0) {
            const count = getDataPointCount(selectedTab);
            processedCarbs = Array(count).fill(0);
            processedFat = Array(count).fill(0);
            processedProtein = Array(count).fill(0);
            processedLabels = getInitialLabels(selectedTab);
        }

        setCarbsChartData({
            labels: processedLabels,
            datasets: [{ data: processedCarbs, strokeWidth: 2 }],
        });
        setFatChartData({
            labels: processedLabels,
            datasets: [{ data: processedFat, strokeWidth: 2 }],
        });
        setProteinChartData({
            labels: processedLabels,
            datasets: [{ data: processedProtein, strokeWidth: 2 }],
        });
    }, [macronutrientsData, selectedTab, selectedDate]);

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
            getMacronutrients({ startDate, endDate });
        }, [])
    );

    const handleTabPress = async (tab: string) => {
        setSelectedTab(tab);
        setShowCalendar(false);

        const dataPointCount = getDataPointCount(tab);
        const labels = getInitialLabels(tab);

        setCarbsChartData({
            labels,
            datasets: [{ data: Array(dataPointCount).fill(0), strokeWidth: 2 }],
        });
        setFatChartData({
            labels,
            datasets: [{ data: Array(dataPointCount).fill(0), strokeWidth: 2 }],
        });
        setProteinChartData({
            labels,
            datasets: [{ data: Array(dataPointCount).fill(0), strokeWidth: 2 }],
        });

        const { startDate, endDate } = getDateRangeForTab(tab);
        const result = await getMacronutrients({ startDate, endDate });
    };

    const handleCalendarToggle = () => {
        setShowCalendar((prev) => !prev);
    };

    const onDayPress = async (day: any) => {
        setSelectedDate(day.dateString);
        setShowCalendar(false);
        setSelectedTab('calendar');

        const selectedDateObj = new Date(day.dateString);
        const previousDateObj = new Date(day.dateString);
        previousDateObj.setDate(selectedDateObj.getDate() - 1);

        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const labels = [dayNames[previousDateObj.getDay()], dayNames[selectedDateObj.getDay()]];

        setCarbsChartData({
            labels,
            datasets: [{ data: [0, 0], strokeWidth: 2 }],
        });
        setFatChartData({
            labels,
            datasets: [{ data: [0, 0], strokeWidth: 2 }],
        });
        setProteinChartData({
            labels,
            datasets: [{ data: [0, 0], strokeWidth: 2 }],
        });

        const startDate = formatDate(previousDateObj);
        const endDate = day.dateString;
        await getMacronutrients({ startDate, endDate });
    };

    const getXAxisLabels = () => {
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const today = new Date();
        const labels: { day: string; date: string }[] = [];

        const dayWiseData = macronutrientsData?.calories?.data;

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
                if (dayWiseData && dayWiseData.length > 0) {
                    const last7Days = dayWiseData.slice(-7);
                    last7Days.forEach((item: any) => {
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
                if (dayWiseData && dayWiseData.length > 0) {
                    const last28Days = dayWiseData.slice(-28);
                    const weeksCount = Math.min(4, Math.ceil(last28Days.length / 7));
                    for (let i = 0; i < weeksCount; i++) {
                        const weekStart = i * 7;
                        const startItem = last28Days[weekStart];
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
                if (dayWiseData && dayWiseData.length > 0) {
                    const lastDays = dayWiseData.slice(-7);
                    lastDays.forEach((item: any) => {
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

    const getMacros = () => {
        const macroData = macronutrientsData?.macronutrients?.data;

        if (!macroData) {
            return {
                carbs: { grams: 0, percent: 0, kcal: 0, change: '+0%' },
                fat: { grams: 0, percent: 0, kcal: 0, change: '+0%' },
                protein: { grams: 0, percent: 0, kcal: 0, change: '+0%' },
            };
        }

        const formatChange = (changePercent: number) => {
            if (changePercent >= 0) {
                return `+${changePercent}%`;
            }
            return `${changePercent}%`;
        };

        return {
            carbs: {
                grams: macroData.carbs?.daily_avg || 0,
                percent: macroData.carbs?.percentage || 0,
                kcal: (macroData.carbs?.daily_avg || 0) * 4,
                change: formatChange(macroData.carbs?.change_percent || 0),
            },
            fat: {
                grams: macroData.fat?.daily_avg || 0,
                percent: macroData.fat?.percentage || 0,
                kcal: (macroData.fat?.daily_avg || 0) * 9,
                change: formatChange(macroData.fat?.change_percent || 0),
            },
            protein: {
                grams: macroData.protein?.daily_avg || 0,
                percent: macroData.protein?.percentage || 0,
                kcal: (macroData.protein?.daily_avg || 0) * 4,
                change: formatChange(macroData.protein?.change_percent || 0),
            },
        };
    };

    const macros = getMacros();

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

    const handleDataPointClick = (_data: any) => { };

    const getHighestValue = (data: number[]) => {
        if (!data || data.length === 0) return 0;
        return Math.max(...data);
    };

    return (
        <AppView
            style={[
                styles.container,
                {
                    backgroundColor: theme.homeBg,
                    paddingTop: insets.top,
                },
            ]}>
            <CommonHeaderNewsContents
                type="calories"
                menuIconPressScreen="NutritionDashboard"
            />

            <AppText style={[styles.screenTitle, { color: theme.text }]}>Macronutrients</AppText>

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
                contentContainerStyle={[styles.scrollContent, { paddingBottom: screenHeight * 0.1, }]}
                showsVerticalScrollIndicator={false}>

                <View style={[styles.summaryCard, { backgroundColor: theme.homeSubBg }]}>
                    <View style={styles.summaryContent}>
                        <View style={styles.circleChartContainer}>
                            <View style={[styles.circleChart, { backgroundColor: theme.homeSubBg }]}>
                                <View style={styles.circleTextWrapper}>
                                    <AppText style={[styles.circleTitleText, { color: theme.text }]}>
                                        Macronutrients
                                    </AppText>
                                </View>
                                <View style={[styles.arc, { transform: [{ rotate: '-30deg' }], borderColor: Colors.yellowFF7700 }]} />
                                <View style={[styles.arc, { transform: [{ rotate: '90deg' }], borderColor: Colors.blue028BD0 }]} />
                                <View style={[styles.arc, { transform: [{ rotate: '210deg' }], borderColor: Colors.blueCD07FF }]} />
                            </View>
                        </View>

                        <View style={styles.macroListContainer}>
                            <View style={styles.macroListItem}>
                                <View style={[styles.macroListDot, { backgroundColor: Colors.yellowFF7700 }]} />
                                <AppText style={[styles.macroListName, { color: theme.text1 }]}>Carbs</AppText>
                                <AppText style={[styles.macroListGrams, { color: theme.text }]}>{macros.carbs.grams.toFixed(1)}g</AppText>
                                <AppText style={[styles.macroListPercent, { color: theme.text }]}>{macros.carbs.percent}%</AppText>
                                <AppText style={[styles.macroListKcal, { color: Colors.yellowF6D42E }]}>{macros.carbs.kcal.toFixed(1)}</AppText>
                                <AppText style={[styles.macroListChange, { color: Colors.red1 }]}>{macros.carbs.change}</AppText>
                            </View>

                            <View style={styles.macroListItem}>
                                <View style={[styles.macroListDot, { backgroundColor: Colors.blue028BD0 }]} />
                                <AppText style={[styles.macroListName, { color: theme.text1 }]}>Fat</AppText>
                                <AppText style={[styles.macroListGrams, { color: theme.text }]}>{macros.fat.grams.toFixed(1)}g</AppText>
                                <AppText style={[styles.macroListPercent, { color: theme.text }]}>{macros.fat.percent}%</AppText>
                                <AppText style={[styles.macroListKcal, { color: Colors.yellowF6D42E }]}>{macros.fat.kcal.toFixed(1)}</AppText>
                                <AppText style={[styles.macroListChange, { color: Colors.tertiary9 }]}>{macros.fat.change}</AppText>
                            </View>

                            <View style={styles.macroListItem}>
                                <View style={[styles.macroListDot, { backgroundColor: Colors.blueCD07FF }]} />
                                <AppText style={[styles.macroListName, { color: theme.text1 }]}>Protein</AppText>
                                <AppText style={[styles.macroListGrams, { color: theme.text }]}>{macros.protein.grams.toFixed(1)}g</AppText>
                                <AppText style={[styles.macroListPercent, { color: theme.text }]}>{macros.protein.percent}%</AppText>
                                <AppText style={[styles.macroListKcal, { color: Colors.yellowF6D42E }]}>{macros.protein.kcal.toFixed(1)}</AppText>
                                <AppText style={[styles.macroListChange, { color: Colors.tertiary9 }]}>{macros.protein.change}</AppText>
                            </View>
                        </View>
                    </View>
                </View>

                <CustomGraphCommon
                    title="Carbohydrates"
                    value={macros.carbs.grams.toFixed(1)}
                    unit="g"
                    change={macros.carbs.change}
                    kcal={`Peak: ${getHighestValue(carbsChartData.datasets[0].data).toFixed(1)}g`}
                    chartData={carbsChartData}
                    chartConfig={chartConfig}
                    lineColor={Colors.yellowFF7700}
                    theme={theme}
                    onDataPointClick={handleDataPointClick}
                    xAxisLabels={getXAxisLabels()}
                />

                <CustomGraphCommon
                    title="Fats"
                    value={macros.fat.grams.toFixed(1)}
                    unit="g"
                    change={macros.fat.change}
                    kcal={`Peak: ${getHighestValue(fatChartData.datasets[0].data).toFixed(1)}g`}
                    chartData={fatChartData}
                    chartConfig={chartConfig}
                    lineColor={Colors.blue028BD0}
                    theme={theme}
                    onDataPointClick={handleDataPointClick}
                    xAxisLabels={getXAxisLabels()}
                />

                <CustomGraphCommon
                    title="Proteins"
                    value={macros.protein.grams.toFixed(1)}
                    unit="g"
                    change={macros.protein.change}
                    kcal={`Peak: ${getHighestValue(proteinChartData.datasets[0].data).toFixed(1)}g`}
                    chartData={proteinChartData}
                    chartConfig={chartConfig}
                    lineColor={Colors.blueCD07FF}
                    theme={theme}
                    onDataPointClick={handleDataPointClick}
                    xAxisLabels={getXAxisLabels()}
                />
            </ScrollView>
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
        flexDirection: 'row',
        justifyContent: 'space-between',
        borderRadius: 12,
        paddingHorizontal: moderateScale(8),
        paddingVertical: moderateScale(6),
        alignItems: 'center',
        marginVertical: moderateScale(9),
        alignSelf: 'center',
        width: '90%',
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
    calendarViewSeparate: {
        borderRadius: moderateScale(14),
        marginBottom: moderateScale(10),
        marginHorizontal: '5%',
        overflow: 'hidden',
        elevation: 2,
        alignSelf: 'center',
        width: '90%',
    },
    summaryCard: {
        borderRadius: moderateScale(19),
        padding: moderateScale(20),
        marginBottom: moderateScale(16),
    },
    summaryContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    circleChartContainer: {
        width: moderateScale(90),
        alignItems: 'center',
        justifyContent: 'center',
    },
    circleChart: {
        width: moderateScale(90),
        height: moderateScale(90),
        borderRadius: moderateScale(45),
        borderWidth: 5,
        borderColor: 'transparent',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },
    circleTextWrapper: {
        position: 'absolute',
        zIndex: 2,
        alignItems: 'center',
        justifyContent: 'center',
    },
    circleTitleText: {
        fontFamily: Fonts.OutfitBold,
        fontSize: moderateScale(10),
        textAlign: 'center',
        paddingHorizontal: 5,
    },
    arc: {
        position: 'absolute',
        width: moderateScale(108),
        height: moderateScale(108),
        borderRadius: moderateScale(54),
        borderWidth: 5,
        borderColor: 'transparent',
        borderTopColor: 'transparent',
        borderLeftColor: 'transparent',
    },
    macroListContainer: {
        flex: 1,
        marginLeft: moderateScale(12),
        paddingRight: '2%',
        justifyContent: 'center',
        gap: moderateScale(14),
    },
    macroListItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        flex: 1,
    },
    macroListDot: {
        width: moderateScale(5),
        height: moderateScale(14),
        borderRadius: moderateScale(2),
        marginRight: moderateScale(6),
    },
    macroListName: {
        fontFamily: Fonts.OutfitSemiBold,
        fontSize: moderateScale(11),
        width: moderateScale(44),
        flexShrink: 1,
    },
    macroListGrams: {
        fontFamily: Fonts.OutfitMedium,
        fontSize: moderateScale(10),
        width: moderateScale(38),
        flexShrink: 1,
    },
    macroListPercent: {
        fontFamily: Fonts.OutfitBold,
        fontSize: moderateScale(10),
        width: moderateScale(28),
        textAlign: 'center',
        flexShrink: 1,
    },
    macroListKcal: {
        fontFamily: Fonts.OutfitBold,
        fontSize: moderateScale(12),
        width: moderateScale(38),
        textAlign: 'right',
        flexShrink: 1,
    },
    macroListChange: {
        fontFamily: Fonts.OutfitMedium,
        fontSize: moderateScale(9),
        minWidth: moderateScale(36),
        textAlign: 'right',
    },
});
