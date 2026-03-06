import React, { useState } from "react";
import {
    View,
    Text,
    TouchableWithoutFeedback,
    StyleSheet,
    TextInput,
    ScrollView,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useTheme } from "@context/ThemeContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { moderateScale } from "react-native-size-matters";
import { Colors, Fonts } from "@styles";
import { AppAlert, AppButton, AppIcons, AppLoader, AppText, AppView } from "@components/shared";
import CommonHeaderNewsContents from "@components/custom/CommonHeaderNewsContents";
import DatePicker from "react-native-date-picker";
import { useFoodEntry } from "@customHooks";
import { SearchText } from "@svgs/index";

export default function ManualFoodEntryTime() {
    const navigation = useNavigation<any>();
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();
    const route = useRoute<any>();
    const { searchText, amount, selectedFood,
        food_type, analysis,
        fromText } = route.params || {};
    const [time, setTime] = useState(new Date());

    const { loading, addFoodEntryManual } = useFoodEntry();

    const handleBackPress = () => navigation.goBack();

    const formatTimeToHHMM = (date: Date): string => {
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        return `${hours}:${minutes}`;
    };

    const handleConfirm = async () => {
        const foodInfo = selectedFood || analysis?.data || analysis || {};

        const foodEntryData = {
            food_image: analysis?.data?.saved_image_path,
            food_name: foodInfo?.dish_name || searchText || 'Unknown Food',
            food_type: food_type?.toLowerCase() || 'other',
            food_time: formatTimeToHHMM(time),
            total_weight_grams: amount?.toString() || foodInfo?.total_weight_grams?.toString() || '0',
            water_content_ml: foodInfo?.water_content_ml?.toString() || '0',
            ai_details: JSON.stringify({
                data: {
                    nutritional_info: foodInfo?.nutritional_info || {},
                    grocery_items: foodInfo?.grocery_items || [],
                    ingredients_detected: foodInfo?.ingredients_detected || [],
                }
            }),
        };
        
        const response = await addFoodEntryManual(foodEntryData);

        if (response) {
            navigation.navigate("ManualFoodEntrySuccess", {
                selectedFood,
                searchText,
                amount,
                food_type,
                analysis,
                fromText,
                time: time
                    .toLocaleTimeString("en-US", {
                        hour: "numeric",
                        minute: "2-digit",
                        hour12: true,
                    })
                    .toUpperCase(),
                response,
            });
        } else {
            AppAlert.show("error", "Failed to add food entry. Please try again.");
        }
    };

    return (
        <TouchableWithoutFeedback>
            <AppView
                style={[
                    styles.container,
                    { backgroundColor: theme.homeBg, paddingTop: insets.top },
                ]}>
                <CommonHeaderNewsContents
                    type="calories"
                    menuIconPressScreen='NutritionDashboard'
                    onBackPress={handleBackPress} />
                <AppText style={[styles.title, { color: theme.text }]}>Manual Food Entry</AppText>
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={styles.containerScrollView}>
                    <View
                        style={[
                            styles.searchContainer,
                            { backgroundColor: theme.appBackground3 },
                        ]}>
                        <TextInput
                            placeholder="Search food item..."
                            placeholderTextColor={theme.level5}
                            value={searchText}
                            style={[styles.searchInput, { color: theme.text }]}
                            editable={false}
                            returnKeyType="search"
                        />
                        <SearchText />
                    </View>

                    <View style={[styles.cardContainer, { backgroundColor: theme.appBackground3 }]}>
                        <View style={styles.foodRow}>
                            <View style={styles.foodLeft}>
                                <View style={styles.foodIcon}>
                                    <AppIcons name="fish" type="Ionicons" size={18} color={Colors.white} />
                                </View>
                                <Text style={[styles.foodName, { color: theme.text }]}>
                                    {selectedFood?.dish_name}
                                </Text>
                            </View>

                            <Text style={[styles.qtyText, { color: theme.text }]}>Qty: {amount}g</Text>
                        </View>

                        <Text style={[styles.timeLabel, { color: theme.text }]}>Select Time</Text>

                        <Text style={[styles.timeValue, { color: theme.text }]}>
                            {time.toLocaleTimeString("en-US", {
                                hour: "numeric",
                                minute: "2-digit",
                                hour12: true,
                            }).toUpperCase()}

                        </Text>

                        <View style={[styles.timePickerContainer, { backgroundColor: theme.level4 }]}>
                            <DatePicker
                                mode="time"
                                date={time}
                                onDateChange={setTime}
                                style={styles.datePicker}
                            />
                        </View>

                        <AppButton
                            title="Confirm Time & Add to Log"
                            onPress={handleConfirm}
                            bgColor={Colors.red1}
                            textColor={Colors.white}
                            disabled={loading}
                        />
                    </View>

                </ScrollView>

                <AppLoader visible={loading} />
            </AppView>
        </TouchableWithoutFeedback>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    title: {
        fontFamily: Fonts.DrukWideBold,
        fontSize: moderateScale(18),
        textAlign: "center",
        marginTop: moderateScale(10),
    },
    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        borderRadius: 12,
        paddingHorizontal: moderateScale(12),
        paddingVertical: moderateScale(8),
        marginTop: moderateScale(20),
        marginHorizontal: moderateScale(12),
    },
    searchInput: {
        flex: 1,
        fontFamily: Fonts.OutfitRegular,
        fontSize: moderateScale(15),
        marginRight: moderateScale(8),
    },
    cardContainer: {
        marginTop: moderateScale(20),
        marginHorizontal: moderateScale(12),
        borderRadius: 16,
        padding: moderateScale(16),
    },
    foodIcon: {
        backgroundColor: Colors.redDisable,
        borderRadius: 8,
        padding: moderateScale(8),
    },
    foodName: {
        fontFamily: Fonts.OutfitMedium,
        fontSize: moderateScale(15),
        marginLeft: moderateScale(20),
        width: '65%'
    },
    confirmButton: {
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: moderateScale(14),
        borderRadius: 10,
        backgroundColor: Colors.red1
    },
    confirmText: {
        fontFamily: Fonts.OutfitSemiBold,
        fontSize: moderateScale(15),
        color: Colors.white,
    },
    datePicker: {
        alignSelf: "center",
        marginTop: -10,
    },
    foodRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: moderateScale(12),
        paddingHorizontal: moderateScale(10),
    },
    foodLeft: {
        flexDirection: "row",
        alignItems: "center",
    },
    qtyText: {
        fontFamily: Fonts.OutfitBold,
        fontSize: moderateScale(14),
    },
    timeLabel: {
        fontFamily: Fonts.OutfitSemiBold,
        fontSize: moderateScale(14),
        textAlign: "center",
        marginTop: moderateScale(8),
        marginBottom: moderateScale(4),
    },
    timeValue: {
        fontFamily: Fonts.OutfitSemiBold,
        fontSize: moderateScale(20),
        textAlign: "center",
        marginVertical: moderateScale(5),
    },
    timePickerContainer: {
        borderRadius: 19,
        paddingVertical: moderateScale(6),
        alignItems: "center",
        justifyContent: "center",
        marginBottom: moderateScale(16),
    },
    containerScrollView: {
        paddingBottom: moderateScale(40)
    },
    loaderOverlay: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: Colors.blackOverlay40,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 999,
    },
    loaderBox: {
        width: 120,
        height: 120,
        backgroundColor: Colors.white,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 10,
    },
    loaderText: {
        color: Colors.red1,
        marginTop: 10,
        fontFamily: Fonts.OutfitSemiBold,
    },
});