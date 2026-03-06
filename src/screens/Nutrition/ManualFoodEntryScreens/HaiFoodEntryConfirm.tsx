import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import { AppText, AppView, AppIcons, AppLoader } from '@components/shared';
import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useState } from 'react';
import {
    StyleSheet,
    View,
    TouchableOpacity,
    Modal,
} from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { moderateScale } from 'react-native-size-matters';
import { Colors, Fonts, screenHeight } from '@styles';
import DatePicker from 'react-native-date-picker';
import { useFoodEntry } from '@customHooks';

const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

const HaiFoodEntryConfirm = () => {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();
    const { foodData } = route.params || {};
    const [selectedMealType, setSelectedMealType] = useState<string>('');
    const [selectedTime, setSelectedTime] = useState<Date>(new Date());
    const [showTimePicker, setShowTimePicker] = useState(false);

    const { addFoodEntry, loading } = useFoodEntry();

    const handleBackPress = () => navigation.goBack();

    const formatTimeForApi = (date: Date) => {
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        return `${hours}:${minutes}`;
    };

    const processFoodEntry = async () => {
        const result = await addFoodEntry({
            food_name: foodData?.dish_name,
            food_type: selectedMealType.toLowerCase(),
            food_time: formatTimeForApi(selectedTime),
            total_weight_grams: foodData?.total_weight_grams,
            water_content_ml: foodData?.water_content_ml,
            food_entry_source: 'Ai',
            ai_details: JSON.stringify(foodData || {}),
            food_image: foodData?.image || foodData?.saved_image_path,
        });

        if (result?.status === true) {
            navigation.navigate('AddedManualFoodWithNutritionData', {
                data: foodData,
                selectedFood: foodData,
                analysis: foodData,
                food_time: formatTimeForApi(selectedTime),
                food_type: selectedMealType.toLowerCase(),
                fromText: true,
                food_image: foodData?.image || foodData?.saved_image_path,
            });
        }
    };

    const handleConfirm = () => {
        if (!selectedMealType) return;

        processFoodEntry();
    };

    const formatTime = (date: Date) => {
        return date
            .toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
                hour12: true,
            })
            .toUpperCase();
    };

    return (
        <AppView
            style={[
                styles.container,
                {
                    backgroundColor: theme.homeBg,
                    paddingTop: insets.top,
                    paddingBottom: screenHeight * 0.10,
                },
            ]}>
            <CommonHeaderNewsContents
                menuIconPressScreen="NutritionDashboard"
                type={'calories'}
                onBackPress={handleBackPress}
            />


            <View style={{
                paddingHorizontal: moderateScale(20)
            }}>

                <View style={styles.titleSection}>
                    <AppText style={[styles.title, { color: theme.text }]}>
                        HAi Food Entry
                    </AppText>
                    <AppText style={[styles.description, { color: theme.text }]}>
                        Forgot to take a picture of your meal? Don't fret, HAi can easily log
                        your previous or current food(s) or meal(s) for you. Simply type or
                        speak what you had and HAi will calculate the nutrient content.
                    </AppText>
                </View>

                <View style={styles.headerSection}>
                    <AppText style={[styles.headerLabel, { color: theme.text }]}>
                        Log food/meal
                    </AppText>
                    <AppText style={[styles.foodName, { color: theme.text }]}>
                        {foodData?.dish_name}
                    </AppText>
                </View>

                <View style={styles.mealContainer}>
                    {MEAL_TYPES.map((meal, index) => (
                        <TouchableOpacity
                            key={index}
                            style={[
                                styles.mealButton,
                                {
                                    backgroundColor:
                                        selectedMealType === meal ? Colors.red1 : theme.level3,
                                },
                            ]}
                            onPress={() => setSelectedMealType(meal)}>
                            <AppText style={[styles.mealText, { color: Colors.white }]}>
                                {meal}
                            </AppText>
                        </TouchableOpacity>
                    ))}
                </View>

                <View style={styles.timeSection}>
                    <AppText style={[styles.timeTitle, { color: theme.text }]}>
                        Confirm Time
                    </AppText>

                    <TouchableOpacity
                        style={[styles.timeSelector, { backgroundColor: theme.textInputBg }]}
                        onPress={() => setShowTimePicker(true)}>
                        <View style={styles.timeSelectorLeft}>
                            <AppIcons
                                type="MaterialCommunityIcons"
                                name="clock-outline"
                                size={moderateScale(20)}
                                color={Colors.red1}
                            />
                            <AppText style={[styles.timePlaceholder, { color: theme.text }]}>
                                {formatTime(selectedTime)}
                            </AppText>
                        </View>
                        {selectedMealType && (
                            <AppIcons
                                type="MaterialIcons"
                                name='keyboard-arrow-up'
                                size={moderateScale(20)}
                                color={Colors.red1}
                            />
                        )}
                    </TouchableOpacity>
                </View>

                <TouchableOpacity
                    style={[
                        styles.confirmButton,
                        {
                            backgroundColor: selectedMealType && !loading
                                ? Colors.red1
                                : Colors.redDisable,
                        },
                    ]}
                    onPress={handleConfirm}
                    disabled={!selectedMealType || loading}>
                    <AppText style={styles.confirmButtonText}>
                        {'Confirm'}
                    </AppText>
                </TouchableOpacity>
            </View>

            <AppLoader visible={loading} />

            <Modal
                visible={showTimePicker}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setShowTimePicker(false)}>
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: theme.appBackground4 }]}>
                        <AppText style={[styles.modalTitle, { color: theme.text }]}>
                            Select Time
                        </AppText>
                        <DatePicker
                            mode="time"
                            date={selectedTime}
                            style={styles.datePicker}
                            onDateChange={setSelectedTime}
                            theme="dark"
                        />
                        <View style={styles.modalButtonRow}>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.cancelButton]}
                                onPress={() => setShowTimePicker(false)}>
                                <AppText style={[styles.modalButtonText, { color: Colors.white }]}>
                                    Cancel
                                </AppText>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.confirmModalButton]}
                                onPress={() => setShowTimePicker(false)}>
                                <AppText style={[styles.modalButtonText, { color: Colors.white }]}>
                                    Confirm
                                </AppText>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </AppView>
    );
};

export default HaiFoodEntryConfirm;

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    contentArea: {
        flex: 1,
        paddingHorizontal: moderateScale(20),
        marginTop: moderateScale(20),
    },
    titleSection: {
        alignItems: 'center',
        marginTop: moderateScale(15),
    },
    title: {
        fontFamily: Fonts.DrukWideBold,
        fontSize: moderateScale(18),
        textAlign: 'center',
        marginTop: moderateScale(8),
    },
    description: {
        fontFamily: Fonts.OutfitRegular,
        fontSize: moderateScale(12),
        textAlign: 'center',
        marginTop: moderateScale(10),
        lineHeight: moderateScale(18),
        opacity: 0.8,
    },
    scrollContent: {
        flexGrow: 1,
    },
    headerSection: {
        marginBottom: moderateScale(24),
    },
    headerLabel: {
        fontFamily: Fonts.OutfitSemiBold,
        fontSize: moderateScale(16),
        textAlign: 'center',
        marginBottom: moderateScale(7),
        marginTop: moderateScale(18)
    },
    foodName: {
        fontFamily: Fonts.OutfitRegular,
        fontSize: moderateScale(20),
        textAlign: 'left',
    },
    mealContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: moderateScale(24),
    },
    mealButton: {
        width: '48%',
        paddingVertical: moderateScale(18),
        borderRadius: moderateScale(8),
        alignItems: 'center',
        marginBottom: moderateScale(12),
    },
    mealText: {
        fontFamily: Fonts.OutfitSemiBold,
        fontSize: moderateScale(16),
    },
    timeSection: {
        marginBottom: moderateScale(24),
    },
    timeTitle: {
        fontFamily: Fonts.SyneBold,
        fontSize: moderateScale(18),
        marginBottom: moderateScale(12),
    },
    timeSelector: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: moderateScale(14),
        paddingHorizontal: moderateScale(15),
        borderRadius: moderateScale(10),
    },
    timeSelectorLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: moderateScale(10),
    },
    timePlaceholder: {
        fontFamily: Fonts.OutfitRegular,
        fontSize: moderateScale(14),
    },
    confirmButton: {
        paddingVertical: moderateScale(16),
        borderRadius: moderateScale(10),
        alignItems: 'center',
    },
    confirmButtonText: {
        fontFamily: Fonts.OutfitSemiBold,
        fontSize: moderateScale(16),
        color: Colors.white,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        width: '85%',
        borderRadius: moderateScale(16),
        padding: moderateScale(20),
        alignItems: 'center',
    },
    modalTitle: {
        fontFamily: Fonts.OutfitSemiBold,
        fontSize: moderateScale(18),
        marginBottom: moderateScale(16),
    },
    datePicker: {
        alignSelf: 'center',
    },
    modalButtonRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        marginTop: moderateScale(20),
    },
    modalButton: {
        flex: 1,
        paddingVertical: moderateScale(14),
        borderRadius: moderateScale(8),
        alignItems: 'center',
    },
    cancelButton: {
        backgroundColor: Colors.gray5,
        marginRight: moderateScale(10),
    },
    confirmModalButton: {
        backgroundColor: Colors.red1,
        marginLeft: moderateScale(10),
    },
    modalButtonText: {
        fontFamily: Fonts.OutfitSemiBold,
        fontSize: moderateScale(14),
    },
});
