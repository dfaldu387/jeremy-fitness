import React, { useState, useCallback } from 'react';
import {
    View,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    RefreshControl,
} from 'react-native';
import { AppLoader, AppText, AppView } from '@components/shared';
import { moderateScale } from 'react-native-size-matters';
import { Colors, Fonts, screenHeight } from '@styles';
import { useTheme } from '@context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import { Calendar } from 'react-native-calendars';
import dayjs from 'dayjs';
import { useGetNutritionDetailsByDate } from '@customHooks';
import { CalendarTransparent } from '@svgs/index';

interface NutrientRowProps {
    label: string;
    amount: string;
    dailyValue?: string;
    isIndented?: boolean;
    isBold?: boolean;
    theme: any;
}

const NutrientRow = ({ label, amount, dailyValue, isIndented = false, isBold = false, theme }: NutrientRowProps) => (
    <View style={[styles.nutrientRow, isIndented && styles.indentedRow]}>
        <View style={styles.nutrientLabelContainer}>
            <AppText style={[
                styles.nutrientLabel,
                isBold && styles.nutrientLabelBold,
                { color: theme.text }
            ]}>
                {label}
            </AppText>
            <AppText style={[styles.nutrientAmount, { color: theme.text }]}>{amount}</AppText>
        </View>
        {dailyValue !== undefined && (
            <AppText style={[styles.nutrientDailyValue, { color: theme.text }]}>{dailyValue}</AppText>
        )}
    </View>
);

export default function AllNutrientsNutritionDashboard() {
    const { theme, mode } = useTheme();
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<any>();
    const [showCalendar, setShowCalendar] = useState(false);
    const [selectedDate, setSelectedDate] = useState(dayjs());
    const isDark = mode === 'dark';

    const handleBackPress = () => {
        if (navigation.canGoBack()) {
            navigation.goBack();
        } else {
            navigation.navigate('NutritionDashboard');
        }
    };
    const { loading, nutritionDetailsData, getNutritionDetailsByDate, dataFetched } = useGetNutritionDetailsByDate();
    const [refreshing, setRefreshing] = useState(false);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await getNutritionDetailsByDate(selectedDate.format('YYYY-MM-DD'));
        setRefreshing(false);
    }, [selectedDate]);

    const checkHasNoData = () => {
        if (!dataFetched) return false;
        const totalNutrients = nutritionDetailsData?.total_nutrients as any;
        if (!totalNutrients) return true;
        const calories = totalNutrients['calories']?.total_amount || 0;
        return calories === 0;
    };
    const hasNoData = checkHasNoData();

    const fetchNutritionDetails = async (date: string) => {
        await getNutritionDetailsByDate(date);
    };

    useFocusEffect(
        useCallback(() => {
            fetchNutritionDetails(selectedDate.format('YYYY-MM-DD'));
        }, [selectedDate])
    );

    const getNutrients = () => {
        const totalNutrients = nutritionDetailsData?.total_nutrients as any;

        const defaultNutrient = { amount: 0, dailyValue: 0 };

        if (!totalNutrients) {
            return {
                calories: 0,
                protein: defaultNutrient,
                totalFat: defaultNutrient,
                saturatedFat: defaultNutrient,
                transFat: defaultNutrient,
                polyunsaturatedFat: defaultNutrient,
                monounsaturatedFat: defaultNutrient,
                cholesterol: defaultNutrient,
                sodium: defaultNutrient,
                totalCarbohydrate: defaultNutrient,
                dietaryFiber: defaultNutrient,
                sugars: defaultNutrient,
                vitaminD: defaultNutrient,
                calcium: defaultNutrient,
                iron: defaultNutrient,
                potassium: defaultNutrient,
                vitaminA: defaultNutrient,
                vitaminC: defaultNutrient,
            };
        }

        const getVal = (key: string) => parseFloat(String(totalNutrients[key]?.total_amount)) || 0;
        const getDV = (key: string) => parseFloat(String(totalNutrients[key]?.daily_value_percent)) || 0;
        const getNutrient = (key: string) => ({ amount: getVal(key), dailyValue: getDV(key) });

        return {
            calories: getVal('calories'),
            protein: getNutrient('protein_g'),
            totalFat: getNutrient('total_fat'),
            saturatedFat: getNutrient('saturated_fat'),
            transFat: getNutrient('trans_fat'),
            polyunsaturatedFat: getNutrient('polyunsaturated_fat'),
            monounsaturatedFat: getNutrient('monounsaturated_fat'),
            cholesterol: getNutrient('cholesterol'),
            sodium: getNutrient('sodium'),
            totalCarbohydrate: getNutrient('total_carbohydrates'),
            dietaryFiber: getNutrient('dietary_fiber'),
            sugars: getNutrient('sugars'),
            vitaminD: getNutrient('vitamin_d'),
            calcium: getNutrient('calcium'),
            iron: getNutrient('iron'),
            potassium: getNutrient('potassium'),
            vitaminA: getNutrient('vitamin_a'),
            vitaminC: getNutrient('vitamin_c'),
        };
    };

    const nutrients = getNutrients();

    const handlePrevDate = () => {
        setSelectedDate(prev => prev.subtract(1, 'day'));
    };

    const handleNextDate = () => {
        const tomorrow = dayjs().add(1, 'day');
        if (selectedDate.isBefore(tomorrow, 'day')) {
            setSelectedDate(prev => prev.add(1, 'day'));
        }
    };

    const handleCalendarToggle = () => {
        setShowCalendar(prev => !prev);
    };

    const onDayPress = (day: any) => {
        setSelectedDate(dayjs(day.dateString));
        setShowCalendar(false);
    };

    const formatAmount = (value: number | null, unit: string) => {
        if (value === null || value === undefined) return '-';
        return `${value}${unit}`;
    };

    const formatDailyValue = (value: number | null) => {
        if (value === null || value === undefined) return '';
        return `${Math.round(value)}%`;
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
            <AppLoader visible={loading} />
            <CommonHeaderNewsContents
                type="calories"
                menuIconPressScreen="NutritionDashboard"
                onBackPress={handleBackPress}
            />

            <AppText style={[styles.screenTitle, { color: theme.text }]}>All Nutrients</AppText>

            <View style={[styles.datePickerContainer, { backgroundColor: theme.homeSubBg }]}>
                <TouchableOpacity onPress={handlePrevDate} style={styles.arrowButton}>
                    <AppText style={[styles.arrowText, { color: Colors.red1 }]}>←</AppText>
                </TouchableOpacity>

                <TouchableOpacity onPress={handleCalendarToggle} style={styles.dateDisplay}>
                    <AppText style={[styles.dateText, { color: theme.text }]}>
                        {selectedDate.format('dddd, MMM D')}
                    </AppText>
                </TouchableOpacity>

                <TouchableOpacity onPress={handleNextDate} style={styles.arrowButton}>
                    <AppText style={[styles.arrowText, { color: Colors.red1 }]}>→</AppText>
                </TouchableOpacity>

                <TouchableOpacity onPress={handleCalendarToggle} style={styles.calendarButton}>
                    <CalendarTransparent fill={theme.text} width={20} height={20} />
                </TouchableOpacity>
            </View>

            {showCalendar && (
                <View style={[styles.calendarViewSeparate, { backgroundColor: theme.appBackground4 }]}>
                    <Calendar
                        current={selectedDate.format('YYYY-MM-DD')}
                        onDayPress={onDayPress}
                        markedDates={{
                            [selectedDate.format('YYYY-MM-DD')]: {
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
                contentContainerStyle={[styles.scrollContent, { paddingBottom: screenHeight * 0.11, }]}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={Colors.red1}
                        colors={[Colors.red1]}
                    />
                }>

                {hasNoData ? (
                    <View style={styles.noDataContainer}>
                        <AppText style={[styles.noDataText, { color: theme.text }]}>
                            No nutrition data available for this date
                        </AppText>
                        <AppText style={[styles.noDataSubText, { color: Colors.gray5 }]}>
                            Log your meals to see nutrition details
                        </AppText>
                    </View>
                ) : (
                    <View style={styles.nutritionFactsCard}>
                        <AppText style={[styles.nutritionFactsTitle, { color: theme.text }]}>Nutrition Facts</AppText>

                        <View style={styles.dividerThin} />

                        <AppText style={[styles.amountPerServing, { color: theme.text }]}>Amount Per Serving</AppText>

                        <View style={styles.caloriesRow}>
                            <AppText style={[styles.caloriesLabel, { color: theme.text }]}>Calories</AppText>
                            <AppText style={[styles.caloriesValue, { color: theme.text }]}>{Math.round(nutrients.calories)}</AppText>
                        </View>

                        <View style={styles.dividerMedium} />

                        <AppText style={[styles.dailyValueHeader, { color: theme.text }]}>% Daily Values*</AppText>

                        <View style={styles.dividerThin} />

                        <NutrientRow
                            label="Total Fat"
                            amount={formatAmount(nutrients.totalFat.amount, 'g')}
                            dailyValue={formatDailyValue(nutrients.totalFat.dailyValue)}
                            isBold
                            theme={{ text: theme.text }}
                        />
                        <View style={styles.dividerThin} />

                        <NutrientRow
                            label="Saturated Fat"
                            amount={formatAmount(nutrients.saturatedFat.amount, 'g')}
                            dailyValue={formatDailyValue(nutrients.saturatedFat.dailyValue)}
                            isIndented
                            theme={{ text: theme.text }}
                        />
                        <View style={styles.dividerThin} />

                        <NutrientRow
                            label="Trans Fat"
                            amount={formatAmount(nutrients.transFat.amount, 'g')}
                            isIndented
                            theme={{ text: theme.text }}
                        />
                        <View style={styles.dividerThin} />

                        <NutrientRow
                            label="Polyunsaturated Fat"
                            amount={formatAmount(nutrients.polyunsaturatedFat.amount, 'g')}
                            isIndented
                            theme={{ text: theme.text }}
                        />
                        <View style={styles.dividerThin} />

                        <NutrientRow
                            label="Monounsaturated Fat"
                            amount={formatAmount(nutrients.monounsaturatedFat.amount, 'g')}
                            isIndented
                            theme={{ text: theme.text }}
                        />
                        <View style={styles.dividerThin} />

                        <NutrientRow
                            label="Cholesterol"
                            amount={formatAmount(nutrients.cholesterol.amount, 'mg')}
                            dailyValue={formatDailyValue(nutrients.cholesterol.dailyValue)}
                            isBold
                            theme={{ text: theme.text }}
                        />
                        <View style={styles.dividerThin} />

                        <NutrientRow
                            label="Sodium"
                            amount={formatAmount(nutrients.sodium.amount, 'mg')}
                            dailyValue={formatDailyValue(nutrients.sodium.dailyValue)}
                            isBold
                            theme={{ text: theme.text }}
                        />
                        <View style={styles.dividerThin} />

                        <NutrientRow
                            label="Total Carbohydrate"
                            amount={formatAmount(nutrients.totalCarbohydrate.amount, 'g')}
                            dailyValue={formatDailyValue(nutrients.totalCarbohydrate.dailyValue)}
                            isBold
                            theme={{ text: theme.text }}
                        />
                        <View style={styles.dividerThin} />

                        <NutrientRow
                            label="Dietary Fiber"
                            amount={formatAmount(nutrients.dietaryFiber.amount, 'g')}
                            dailyValue={formatDailyValue(nutrients.dietaryFiber.dailyValue)}
                            isIndented
                            theme={{ text: theme.text }}
                        />
                        <View style={styles.dividerThin} />

                        <NutrientRow
                            label="Sugars"
                            amount={formatAmount(nutrients.sugars.amount, 'g')}
                            isIndented
                            theme={{ text: theme.text }}
                        />
                        <View style={styles.dividerThin} />

                        <NutrientRow
                            label="Protein"
                            amount={formatAmount(nutrients.protein.amount, 'g')}
                            isBold
                            theme={{ text: theme.text }}
                        />

                        <View style={styles.dividerThick} />

                        <NutrientRow
                            label="Vitamin D"
                            amount={formatAmount(nutrients.vitaminD.amount, 'mcg')}
                            dailyValue={formatDailyValue(nutrients.vitaminD.dailyValue)}
                            theme={{ text: theme.text }}
                        />
                        <View style={styles.dividerThin} />

                        <NutrientRow
                            label="Calcium"
                            amount={formatAmount(nutrients.calcium.amount, 'mg')}
                            dailyValue={formatDailyValue(nutrients.calcium.dailyValue)}
                            theme={{ text: theme.text }}
                        />
                        <View style={styles.dividerThin} />

                        <NutrientRow
                            label="Iron"
                            amount={formatAmount(nutrients.iron.amount, 'mg')}
                            dailyValue={formatDailyValue(nutrients.iron.dailyValue)}
                            theme={{ text: theme.text }}
                        />
                        <View style={styles.dividerThin} />

                        <NutrientRow
                            label="Potassium"
                            amount={formatAmount(nutrients.potassium.amount, 'mg')}
                            dailyValue={formatDailyValue(nutrients.potassium.dailyValue)}
                            theme={{ text: theme.text }}
                        />
                        <View style={styles.dividerThin} />

                        <NutrientRow
                            label="Vitamin A"
                            amount={formatAmount(nutrients.vitaminA.amount, 'mcg')}
                            dailyValue={formatDailyValue(nutrients.vitaminA.dailyValue)}
                            theme={{ text: theme.text }}
                        />
                        <View style={styles.dividerThin} />

                        <NutrientRow
                            label="Vitamin C"
                            amount={formatAmount(nutrients.vitaminC.amount, 'mg')}
                            dailyValue={formatDailyValue(nutrients.vitaminC.dailyValue)}
                            theme={{ text: theme.text }}
                        />

                        <View style={styles.dividerMedium} />

                        <AppText style={[styles.footnote, { color: theme.text }]}>
                            * The % Daily Value (DV) tells you how much a nutrient in a serving of food contributes to a daily diet. 2,000 calories a day is used for general nutrition advice.
                        </AppText>
                    </View>
                )}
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
    datePickerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: moderateScale(16),
        paddingVertical: moderateScale(12),
        marginHorizontal: moderateScale(16),
        marginVertical: moderateScale(12),
        borderRadius: moderateScale(12),
    },
    arrowButton: {
        padding: moderateScale(8),
    },
    arrowText: {
        fontSize: moderateScale(18),
        fontFamily: Fonts.OutfitBold,
    },
    dateDisplay: {
        flex: 1,
        alignItems: 'center',
    },
    dateText: {
        fontFamily: Fonts.OutfitSemiBold,
        fontSize: moderateScale(16),
    },
    calendarButton: {
        padding: moderateScale(8),
    },
    calendarViewSeparate: {
        borderRadius: moderateScale(14),
        marginBottom: moderateScale(10),
        marginHorizontal: moderateScale(16),
        overflow: 'hidden',
        elevation: 2,
    },
    nutritionFactsCard: {
        borderRadius: moderateScale(12),
        paddingHorizontal: moderateScale(10),
        marginTop: moderateScale(10),
    },
    nutritionFactsTitle: {
        fontFamily: Fonts.OutfitBold,
        fontSize: moderateScale(28),
        marginBottom: moderateScale(4),
    },
    dividerThick: {
        height: 8,
        backgroundColor: Colors.gray10,
        marginVertical: moderateScale(4),
    },
    dividerMedium: {
        height: 4,
        backgroundColor: Colors.gray10,
        marginVertical: moderateScale(4),
    },
    dividerThin: {
        height: 1,
        backgroundColor: Colors.gray10,
        marginVertical: moderateScale(2),
    },
    servingSizeRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: moderateScale(4),
    },
    servingSizeLabel: {
        fontFamily: Fonts.OutfitBold,
        fontSize: moderateScale(14),
    },
    servingSizeValue: {
        fontFamily: Fonts.OutfitBold,
        fontSize: moderateScale(14),
    },
    amountPerServing: {
        fontFamily: Fonts.OutfitMedium,
        fontSize: moderateScale(11),
        marginTop: moderateScale(4),
    },
    caloriesRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: moderateScale(4),
    },
    caloriesLabel: {
        fontFamily: Fonts.OutfitBold,
        fontSize: moderateScale(20),
    },
    caloriesValue: {
        fontFamily: Fonts.OutfitBold,
        fontSize: moderateScale(28),
    },
    dailyValueHeader: {
        fontFamily: Fonts.OutfitBold,
        fontSize: moderateScale(11),
        textAlign: 'right',
        marginVertical: moderateScale(2),
    },
    nutrientRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: moderateScale(3),
    },
    indentedRow: {
        paddingLeft: moderateScale(16),
    },
    nutrientLabelContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    nutrientLabel: {
        fontFamily: Fonts.OutfitRegular,
        fontSize: moderateScale(12),
    },
    nutrientLabelBold: {
        fontFamily: Fonts.OutfitBold,
    },
    nutrientAmount: {
        fontFamily: Fonts.OutfitRegular,
        fontSize: moderateScale(12),
        marginLeft: moderateScale(6),
    },
    nutrientDailyValue: {
        fontFamily: Fonts.OutfitBold,
        fontSize: moderateScale(12),
        minWidth: moderateScale(35),
        textAlign: 'right',
    },
    footnote: {
        fontFamily: Fonts.OutfitRegular,
        fontSize: moderateScale(9),
        lineHeight: moderateScale(12),
        marginTop: moderateScale(8),
    },
    noDataContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: moderateScale(60),
    },
    noDataText: {
        fontFamily: Fonts.OutfitSemiBold,
        fontSize: moderateScale(16),
        textAlign: 'center',
        marginBottom: moderateScale(8),
    },
    noDataSubText: {
        fontFamily: Fonts.OutfitRegular,
        fontSize: moderateScale(14),
        textAlign: 'center',
    },
    loaderContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
        zIndex: 999,
    },
});
