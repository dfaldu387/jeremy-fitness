import { View, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Fonts, screenHeight } from '@styles';
import { AppLoader, AppText, AppView, DeleteConfirmationModal } from '@components/shared';
import { moderateScale } from 'react-native-size-matters';
import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import { useEffect, useState } from 'react';
import { CaloriesProgressBar } from '../components';
import { MealSection } from '../MealPlanScreens';
import { FOOD_IMAGE_PATH } from '../../../../config';
import { useFoodEntry, useGetDailyFoodSummary } from '@customHooks';
import { ArrowLeft, ArrowRight } from '@svgs/index';

export default function FoodLog() {
  const insets = useSafeAreaInsets();
  const { loading, foodSummary, getDailyFoodSummary } = useGetDailyFoodSummary();
  const { loading: deleteLoading, deleteFoodEntry } = useFoodEntry();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<any>(null);

  const formatDateForApi = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const formatDateForDisplay = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: '2-digit',
    });
  };

  const handlePreviousDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() - 1);
    setSelectedDate(newDate);
  };

  const handleNextDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + 1);
    setSelectedDate(newDate);
  };

  useEffect(() => {
    getDailyFoodSummary(formatDateForApi(selectedDate));
  }, [selectedDate]);

  const onRefresh = () => {
    getDailyFoodSummary(formatDateForApi(selectedDate));
  };

  const handleDeleteItem = (item: any) => {
    setItemToDelete(item);
    setDeleteModalVisible(true);
  };

  const handleConfirmDelete = async () => {
    if (itemToDelete?.rawData?.id) {
      const response = await deleteFoodEntry(itemToDelete.rawData.id);
      if (response?.status) {
        setDeleteModalVisible(false);
        setItemToDelete(null);
        getDailyFoodSummary(formatDateForApi(selectedDate));
      } else {
        Alert.alert('Error', 'Failed to delete food item. Please try again.');
      }
    }
  };

  const handleCloseDeleteModal = () => {
    setDeleteModalVisible(false);
    setItemToDelete(null);
  };

  const formatFoodTime = (time?: string) => {

    if (!time) return '';
    const [hours, minutes] = time.split(':');
    const date = new Date();
    date.setHours(Number(hours));
    date.setMinutes(Number(minutes));
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const transformFoodItems = (items: any[] = []) => {

    return items.map(item => ({
      id: String(item.id),
      name: item.dish_name || item.food_name,
      qty: `${item.total_weight_grams || item.quantity || 0}g`,
      calories: String(item.calories || 0),
      time: formatFoodTime(item.food_time),
      image: item.food_image ? { uri: FOOD_IMAGE_PATH + item.food_image } : null,
      rawData: item,
    }));
  };

  const breakdown = foodSummary?.breakdown;
  const totalCalories = foodSummary?.total_calories || 0;

  const breakfastItems = transformFoodItems(breakdown?.breakfast?.items);
  const lunchItems = transformFoodItems(breakdown?.lunch?.items);
  const dinnerItems = transformFoodItems(breakdown?.dinner?.items);
  const snacksItems = transformFoodItems(breakdown?.snack?.items);

  return (
    <AppView style={[styles.container, {
      paddingTop: insets.top,
      paddingBottom: screenHeight * 0.12
    }]}>
      <CommonHeaderNewsContents type={'calories'} menuIconPressScreen='NutritionDashboard' />
      <View style={styles.dateRow}>
        <TouchableOpacity onPress={handlePreviousDay}>
          <ArrowLeft fill={Colors.red1} width={24} height={24} />
        </TouchableOpacity>
        <AppText style={styles.title}>{formatDateForDisplay(selectedDate)}</AppText>
        <TouchableOpacity onPress={handleNextDay}>
          <ArrowRight fill={Colors.red1} width={24} height={24} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: moderateScale(60)
        }}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={onRefresh}
            tintColor={Colors.red1}
            colors={[Colors.red1]}
          />
        }>
        <CaloriesProgressBar
          totalCalories={totalCalories}
          protein={0}
          carbs={0}
          fat={0}
          saturatedFat={0}
          fiber={0}
          sugar={0}
          waterIntake={0}
          cholesterol={0}
        />
        <MealSection title="Breakfast" items={breakfastItems} date={formatDateForDisplay(selectedDate)} onDeleteItem={handleDeleteItem} />
        <MealSection title="Lunch" items={lunchItems} date={formatDateForDisplay(selectedDate)} onDeleteItem={handleDeleteItem} />
        <MealSection title="Dinner" items={dinnerItems} date={formatDateForDisplay(selectedDate)} onDeleteItem={handleDeleteItem} />
        <MealSection title="Snacks" items={snacksItems} date={formatDateForDisplay(selectedDate)} onDeleteItem={handleDeleteItem} />
      </ScrollView>
      <AppLoader visible={loading || deleteLoading} />
      <DeleteConfirmationModal
        visible={deleteModalVisible}
        onClose={handleCloseDeleteModal}
        onConfirm={handleConfirmDelete}
        loading={deleteLoading}
      />
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  title: {
    fontSize: moderateScale(18),
    textAlign: 'center',
    marginVertical: moderateScale(10),
    fontFamily: Fonts.SyneBold,
    fontWeight: '700',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: moderateScale(12),
    borderRadius: moderateScale(8),
    marginHorizontal: moderateScale(16),
    marginBottom: moderateScale(12),
  },
  cardText: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitBold,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: moderateScale(12),
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
