import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Image,
  ActivityIndicator,
  RefreshControl,
  Modal,
  Text,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { AppIcons, AppText, AppView, AppLoader } from '@components/shared';
import { Colors, Fonts } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import CustomGraphCommon from '@components/custom/CustomGraphCommon';
import images from '@images/index';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { FOOD_IMAGE_PATH } from '../../../../config';
import { AppAlert } from '@components/shared';
import { onShare, getShareText } from '../../../function';

import { useDeleteGroceries, useGenerateRecipe, useGetFoodEntriesByDate, useGetMealCalendar, useGetNutritionDashboard } from '@customHooks';
import { CalendarIcon, CamaraNutritionDahboard, DeleteIcon, TickImage } from '@svgs/index';

export default function NutritionDashboard() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [tooltipOpacity] = useState(new Animated.Value(0));
  const [chartData, setChartData] = useState({
    labels: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    datasets: [
      {
        data: [0, 0, 0, 0, 0, 0, 0],
        color: () => Colors.yellowF6D42E,
        strokeWidth: 3,
      },
    ],
  });

  const { loading, foodEntriesData, getFoodEntriesByDate } = useGetFoodEntriesByDate();
  const {
    loading: dashboardLoading,
    nutritionDashboardData,
    getNutritionDashboard,
    setNutritionDashboardData
  } = useGetNutritionDashboard();
  const { toggleFavorite } = useGenerateRecipe();
  const { deleteGroceries, loading: deleteLoading } = useDeleteGroceries();
  const {
    loading: mealCalendarLoading,
    mealCalendarData,
    getMealCalendar,
  } = useGetMealCalendar();
  const [refreshing, setRefreshing] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [groceryToDelete, setGroceryToDelete] = useState<number | null>(null);
  const [checkedGroceries, setCheckedGroceries] = useState<number[]>([]);

  const toggleGroceryCheck = (groceryId: number) => {
    setCheckedGroceries(prev =>
      prev.includes(groceryId)
        ? prev.filter(id => id !== groceryId)
        : [...prev, groceryId]
    );
  };

  const isGroceryChecked = (item: any) => {
    return item.status === 'completed' || checkedGroceries.includes(item.id);
  };

  const getDateRange = () => {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - 11);

    const formatDate = (date: Date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    return {
      startDate: formatDate(startDate),
      endDate: formatDate(endDate),
    };
  };

  const fetchFoodEntries = async () => {
    const { startDate, endDate } = getDateRange();
    const data = await getFoodEntriesByDate(startDate, endDate);
    if (data) {
      processChartData(data.daily_breakdown);
    }
  };

  const fetchNutritionDashboard = async () => {
    await getNutritionDashboard();
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([fetchFoodEntries(), fetchNutritionDashboard()]);
    setRefreshing(false);
  }, []);

  const processChartData = (dailyBreakdown: any[]) => {
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    const labels: string[] = [];
    const caloriesData: number[] = [];

    const caloriesMap: { [key: string]: number } = {};
    dailyBreakdown?.forEach((day: any) => {
      if (day.date) {
        const calories = parseFloat(day.daily_totals?.nutrients?.calories?.amount) || 0;
        caloriesMap[day.date] = Math.round(calories);
      }
    });

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const dayLabel = dayNames[date.getDay()];

      labels.push(dayLabel);
      caloriesData.push(caloriesMap[dateStr] || 0);
    }

    const hasData = caloriesData.some(cal => cal > 0);

    setChartData({
      labels,
      datasets: [
        {
          data: hasData ? caloriesData : [0, 0, 0, 0, 0, 0, 0],
          color: () => Colors.yellowF6D42E,
          strokeWidth: 3,
        },
      ],
    });
  };

  useFocusEffect(
    useCallback(() => {
      fetchFoodEntries();
      fetchNutritionDashboard();
    }, [])
  );

  const processDashboardChartData = () => {
    if (!nutritionDashboardData?.calories?.data) return;

    const caloriesData = nutritionDashboardData.calories.data;
    const labels = caloriesData.map(item => item.day);
    const values = caloriesData.map(item => Math.round(Number(item.calories) || 0));

    const hasData = values.some(cal => cal > 0);

    setChartData({
      labels,
      datasets: [
        {
          data: hasData ? values : [0, 0, 0, 0, 0, 0, 0],
          color: () => Colors.yellowF6D42E,
          strokeWidth: 3,
        },
      ],
    });
  };

  useEffect(() => {
    if (nutritionDashboardData?.calories?.data) {
      processDashboardChartData();
    }
  }, [nutritionDashboardData]);

  const getDashboardTotalCalories = () => {
    if (!nutritionDashboardData?.calories?.data) return 0;
    const today = nutritionDashboardData.date_range?.today;
    const todayData = nutritionDashboardData.calories.data.find(item => item.date === today);
    return todayData?.calories || 0;
  };

  const getHighCaloriePick = () => {
    if (!nutritionDashboardData?.calories?.data) return null;
    const caloriesData = nutritionDashboardData.calories.data;
    if (caloriesData.length === 0) return null;

    const highestDay = caloriesData.reduce((max, current) =>
      current.calories > max.calories ? current : max
      , caloriesData[0]);

    if (highestDay.calories === 0) return null;

    return {
      day: highestDay.day,
      date: highestDay.formatted_date,
      calories: highestDay.calories,
    };
  };

  const getDashboardMacros = () => {
    const macros = nutritionDashboardData?.macronutrients?.data;
    if (!macros) {
      return {
        carbs: { percentage: 0, daily_avg: 0, change_percent: 0 },
        fat: { percentage: 0, daily_avg: 0, change_percent: 0 },
        protein: { percentage: 0, daily_avg: 0, change_percent: 0 },
      };
    }
    return {
      carbs: macros.carbs,
      fat: macros.fat,
      protein: macros.protein,
    };
  };

  const getDashboardNutrients = () => {
    const nutrients = nutritionDashboardData?.nutrientDetails?.data;
    if (!nutrients) return [];

    return [
      { name: 'Sugars', value: `${nutrients.sugars?.total_amount || 0}g`, percent: '', hasProgress: false, progressPercent: 0 },
      { name: 'Protein', value: `${nutrients.protein_g?.total_amount?.toFixed(2) || 0}g`, percent: '', hasProgress: true, progressPercent: Math.min(nutrients.protein_g?.avg_daily_value_percent || 0, 100) },
      { name: 'Vitamin D', value: `${nutrients.vitamin_d?.total_amount || 0}g`, percent: `${nutrients.vitamin_d?.avg_daily_value_percent?.toFixed(0) || 0}%`, hasProgress: false, progressPercent: 0 },
      { name: 'Calcium', value: `${nutrients.calcium?.total_amount || 0}mg`, percent: `${nutrients.calcium?.avg_daily_value_percent?.toFixed(0) || 0}%`, hasProgress: false, progressPercent: 0 },
      { name: 'Iron', value: `${nutrients.iron?.total_amount?.toFixed(2) || 0}mg`, percent: `${nutrients.iron?.avg_daily_value_percent?.toFixed(0) || 0}%`, hasProgress: false, progressPercent: 0 },
      { name: 'Potassium', value: `${nutrients.potassium?.total_amount || 0}mg`, percent: `${nutrients.potassium?.avg_daily_value_percent?.toFixed(0) || 0}%`, hasProgress: false, progressPercent: 0 },
      { name: 'Vitamin A', value: `${nutrients.vitamin_a?.total_amount || 0}mcg`, percent: `${nutrients.vitamin_a?.avg_daily_value_percent?.toFixed(0) || 0}%`, hasProgress: false, progressPercent: 0 },
      { name: 'Vitamin C', value: `${nutrients.vitamin_c?.total_amount?.toFixed(1) || 0}mg`, percent: `${nutrients.vitamin_c?.avg_daily_value_percent?.toFixed(0) || 0}%`, hasProgress: false, progressPercent: 0 },
    ];
  };

  const getDashboardRecipes = () => {
    return nutritionDashboardData?.recipeBook?.data || [];
  };

  const formatDateToString = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getDashboardMealPlan = (forDate: Date) => {
    const calendarData = mealCalendarData?.data || nutritionDashboardData?.mealCalendar?.data;
    if (!calendarData || !Array.isArray(calendarData)) return [];

    const selectedDateStr = formatDateToString(forDate);

    const selectedDay = calendarData.find((day: any) => day.date === selectedDateStr);

    if (!selectedDay || !selectedDay.meals) return [];

    const mealOrder = ['breakfast', 'snack', 'lunch', 'dinner'];
    const mealPlan: { type: string; items: string[] }[] = [];

    mealOrder.forEach(mealType => {
      const meals = selectedDay.meals[mealType];
      if (meals && meals.length > 0) {
        const displayType = mealType.charAt(0).toUpperCase() + mealType.slice(1);
        mealPlan.push({
          type: displayType === 'Snack' && mealPlan.some(m => m.type === 'Snack') ? 'Afternoon Snack' : displayType,
          items: meals.map((meal: any) => meal.dish_name),
        });
      }
    });

    return mealPlan;
  };

  const getDashboardGroceries = () => {
    return nutritionDashboardData?.groceriesList?.data || [];
  };

  const getGroceryDateRange = () => {
    if (!nutritionDashboardData?.date_range) return '';
    const start = new Date(nutritionDashboardData.date_range.start_date);
    const end = new Date(nutritionDashboardData.date_range.end_date);
    const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
    return `${start.toLocaleDateString('en-US', options)} - ${end.toLocaleDateString('en-US', { day: 'numeric' })}`;
  };

  const getGroupedGroceries = () => {
    const groceries = nutritionDashboardData?.groceriesList?.data || [];
    const grouped: { [key: string]: any[] } = {};

    groceries.forEach((item: any) => {
      const mealName = item.meal_name || 'Other';
      if (!grouped[mealName]) {
        grouped[mealName] = [];
      }
      grouped[mealName].push(item);
    });

    return grouped;
  };

  const handleToggleFavorite = async (recipeId: number) => {
    try {
      const response = await toggleFavorite(recipeId);
      if (response?.status === true && nutritionDashboardData) {
        const updatedRecipes = nutritionDashboardData.recipeBook.data.map((recipe: any) =>
          recipe.id === recipeId ? { ...recipe, is_favorite: !recipe.is_favorite } : recipe
        );
        setNutritionDashboardData({
          ...nutritionDashboardData,
          recipeBook: {
            ...nutritionDashboardData.recipeBook,
            data: updatedRecipes
          }
        });
      }
    } catch (error) {
      console.log('Error toggling favorite:', error);
    }
  };

  const handleShareRecipe = async (recipe: any) => {
    const shareText = getShareText(recipe);
    await onShare({
      title: recipe.dish_name || 'Recipe',
      details: shareText,
    });
  };

  const handleAddToCalendar = (recipe: any) => {
    navigation.navigate('Recipe', {
      screen: 'RecipeCalendarScreen',
      params: { recipe }
    });
  };

  const handleDeleteGrocery = (groceryId: number) => {
    setGroceryToDelete(groceryId);
    setShowDeleteModal(true);
  };

  const handleConfirmDeleteGrocery = async () => {
    if (!groceryToDelete) return;

    try {
      const response = await deleteGroceries([groceryToDelete]);

      if (response?.message) {
        AppAlert.show('success', response.message);
      }

      if (nutritionDashboardData) {
        const updatedGroceries = nutritionDashboardData.groceriesList.data.filter(
          (item: any) => item.id !== groceryToDelete
        );
        setNutritionDashboardData({
          ...nutritionDashboardData,
          groceriesList: {
            ...nutritionDashboardData.groceriesList,
            data: updatedGroceries,
            total: updatedGroceries.length
          }
        });
      }

      setShowDeleteModal(false);
      setGroceryToDelete(null);
    } catch (err: any) {
      AppAlert.show('error', err?.message || 'Failed to delete grocery');
      setShowDeleteModal(false);
      setGroceryToDelete(null);
    }
  };

  const getLatestDayBreakdown = () => {
    if (!foodEntriesData?.daily_breakdown?.length) return null;
    const sorted = [...foodEntriesData.daily_breakdown].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    return sorted[0];
  };

  const getMacronutrients = () => {
    const latestDay = getLatestDayBreakdown();
    const nutrients = latestDay?.daily_totals?.nutrients;

    if (!nutrients) {
      return { fat: 0, carbs: 0, protein: 0, fatChange: '0%', carbsChange: '0%', proteinChange: '0%' };
    }

    const fatGrams = parseFloat(String(nutrients.total_fat?.amount)) || 0;
    const carbsGrams = parseFloat(String(nutrients.total_carbohydrates?.amount)) || 0;
    const proteinGrams = parseFloat(String(nutrients.protein_g?.amount)) || 0;

    const fatCalories = fatGrams * 9;
    const carbsCalories = carbsGrams * 4;
    const proteinCalories = proteinGrams * 4;
    const totalMacroCalories = fatCalories + carbsCalories + proteinCalories;

    const fatPercent = totalMacroCalories > 0 ? Math.round((fatCalories / totalMacroCalories) * 100) : 0;
    const carbsPercent = totalMacroCalories > 0 ? Math.round((carbsCalories / totalMacroCalories) * 100) : 0;
    const proteinPercent = totalMacroCalories > 0 ? Math.round((proteinCalories / totalMacroCalories) * 100) : 0;

    const fatDV = parseFloat(String(nutrients.total_fat?.daily_value_percent)) || 0;
    const carbsDV = parseFloat(String(nutrients.total_carbohydrates?.daily_value_percent)) || 0;
    const proteinDV = parseFloat(String(nutrients.protein_g?.daily_value_percent)) || 0;

    return {
      fat: fatPercent,
      carbs: carbsPercent,
      protein: proteinPercent,
      fatChange: `${fatDV > 0 ? '+' : ''}${fatDV.toFixed(1)}%`,
      carbsChange: `${carbsDV > 0 ? '+' : ''}${carbsDV.toFixed(1)}%`,
      proteinChange: `${proteinDV > 0 ? '+' : ''}${proteinDV.toFixed(1)}%`,
    };
  };

  const macros = getMacronutrients();

  const getWeeklyMacros = () => {
    const weeklyAvg = foodEntriesData?.weekly_average?.nutrients;

    if (!weeklyAvg) {
      return { fat: 0, carbs: 0, protein: 0, fatGrams: 0, carbsGrams: 0, proteinGrams: 0 };
    }

    const fatGrams = parseFloat(String(weeklyAvg.total_fat?.average_amount)) || 0;
    const carbsGrams = parseFloat(String(weeklyAvg.total_carbohydrates?.average_amount)) || 0;
    const proteinGrams = parseFloat(String(weeklyAvg.protein_g?.average_amount)) || 0;

    const fatCalories = fatGrams * 9;
    const carbsCalories = carbsGrams * 4;
    const proteinCalories = proteinGrams * 4;
    const totalMacroCalories = fatCalories + carbsCalories + proteinCalories;

    return {
      fat: totalMacroCalories > 0 ? Math.round((fatCalories / totalMacroCalories) * 100) : 0,
      carbs: totalMacroCalories > 0 ? Math.round((carbsCalories / totalMacroCalories) * 100) : 0,
      protein: totalMacroCalories > 0 ? Math.round((proteinCalories / totalMacroCalories) * 100) : 0,
      fatGrams,
      carbsGrams,
      proteinGrams,
    };
  };

  const weeklyMacros = getWeeklyMacros();

  const getAllNutrients = () => {
    const latestDay = getLatestDayBreakdown();
    const nutrients = latestDay?.daily_totals?.nutrients;

    if (!nutrients) {
      return [];
    }

    const proteinAmount = parseFloat(String(nutrients.protein_g?.amount || 0));
    const proteinDV = parseFloat(String(nutrients.protein_g?.daily_value_percent || 0));

    return [
      { name: 'Sugars', value: `${parseFloat(String(nutrients.sugars?.amount || 0)).toFixed(0)}g`, percent: '', hasProgress: false, progressPercent: 0 },
      { name: 'Protein', value: `${proteinAmount.toFixed(2)}g`, percent: '', hasProgress: true, progressPercent: Math.min(proteinDV, 100) },
      { name: 'Vitamin D', value: '-', percent: '', hasProgress: false, progressPercent: 0 },
      { name: 'Calcium', value: `${parseFloat(String(nutrients.calcium?.amount || 0)).toFixed(0)}mg`, percent: `${parseFloat(String(nutrients.calcium?.daily_value_percent || 0)).toFixed(0)}%`, hasProgress: false, progressPercent: 0 },
      { name: 'Iron', value: `${parseFloat(String(nutrients.iron?.amount || 0)).toFixed(2)}mg`, percent: `${parseFloat(String(nutrients.iron?.daily_value_percent || 0)).toFixed(0)}%`, hasProgress: false, progressPercent: 0 },
      { name: 'Potassium', value: `${parseFloat(String(nutrients.potassium?.amount || 0)).toFixed(0)}mg`, percent: `${parseFloat(String(nutrients.potassium?.daily_value_percent || 0)).toFixed(0)}%`, hasProgress: false, progressPercent: 0 },
      { name: 'Vitamin A', value: `${parseFloat(String(nutrients.vitamin_a?.amount || 0)).toFixed(0)}mcg`, percent: `${parseFloat(String(nutrients.vitamin_a?.daily_value_percent || 0)).toFixed(0)}%`, hasProgress: false, progressPercent: 0 },
      { name: 'Vitamin C', value: `${parseFloat(String(nutrients.vitamin_c?.amount || 0)).toFixed(1)}mg`, percent: `${parseFloat(String(nutrients.vitamin_c?.daily_value_percent || 0)).toFixed(0)}%`, hasProgress: false, progressPercent: 0 },
    ];
  };

  const [selectedCalendarDate, setSelectedCalendarDate] = useState(new Date());
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();
    return { daysInMonth, startingDay };
  };

  const getCalendarDays = () => {
    const { daysInMonth, startingDay } = getDaysInMonth(currentMonth);
    const days: (number | null)[] = [];

    const prevMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 0);
    const prevMonthDays = prevMonth.getDate();
    for (let i = startingDay - 1; i >= 0; i--) {
      days.push(prevMonthDays - i);
    }

    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }

    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      days.push(i);
    }

    return days;
  };

  const formatMonthYear = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  const goToPreviousMonth = async () => {
    const newMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1);
    setCurrentMonth(newMonth);
    await getMealCalendar(newMonth.getMonth() + 1, newMonth.getFullYear());
  };

  const goToNextMonth = async () => {
    const newMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1);
    setCurrentMonth(newMonth);
    await getMealCalendar(newMonth.getMonth() + 1, newMonth.getFullYear());
  };

  const isCurrentMonthDay = (dayIndex: number, day: number) => {
    const { startingDay, daysInMonth } = getDaysInMonth(currentMonth);
    return dayIndex >= startingDay && dayIndex < startingDay + daysInMonth;
  };

  const isSelectedDate = (day: number, dayIndex: number) => {
    if (!isCurrentMonthDay(dayIndex, day)) return false;
    const { startingDay } = getDaysInMonth(currentMonth);
    const actualDay = dayIndex - startingDay + 1;
    return (
      actualDay === selectedCalendarDate.getDate() &&
      currentMonth.getMonth() === selectedCalendarDate.getMonth() &&
      currentMonth.getFullYear() === selectedCalendarDate.getFullYear()
    );
  };

  const getFormattedSelectedDate = () => {
    return selectedCalendarDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  };

  const allNutrients = nutritionDashboardData ? getDashboardNutrients() : getAllNutrients();
  const dashboardMacros = getDashboardMacros();
  const dashboardRecipes = getDashboardRecipes();
  const dashboardMealPlan = getDashboardMealPlan(selectedCalendarDate);
  const dashboardGroceries = getDashboardGroceries();

  const getXAxisLabels = () => {
    if (nutritionDashboardData?.calories?.data) {
      return nutritionDashboardData.calories.data.map((item: any) => ({
        day: item.day,
        date: item.formatted_date,
      }));
    }

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    const labels: { day: string; date: string }[] = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateLabel = `${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}`;
      labels.push({
        day: dayNames[date.getDay()],
        date: dateLabel,
      });
    }

    return labels;
  };

  const handleChartDataPointClick = (data: any) => {
  };

  function getContrastColor(hexColor: string) {
    const color = hexColor.replace('#', '');
    const r = parseInt(color.substr(0, 2), 16);
    const g = parseInt(color.substr(2, 2), 16);
    const b = parseInt(color.substr(4, 2), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5 ? Colors.black : Colors.white;
  }

  const chartConfig = {
    backgroundGradientFrom: theme.homeSubBg,
    backgroundGradientTo: theme.homeSubBg,
    backgroundGradientFromOpacity: 0,
    backgroundGradientToOpacity: 0,
    color: () => 'transparent',
    labelColor: () => theme.text,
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

  const handleDataPointClick = data => {
    setSelectedIndex(data.index);

    Animated.timing(tooltipOpacity, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setTimeout(() => {
        Animated.timing(tooltipOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start();
      }, 1500);
    });
  };

  const renderFoodItem = ({ item }: { item: any }) => {
    const getWeight = () => {
      if (item.total_weight_grams) return `${item.total_weight_grams}g`;
      if (item.weight_grams) return `${item.weight_grams}g`;
      if (item.quantity) return `${item.quantity}g`;
      if (item.serving_size) return `${item.serving_size}`;
      if (item.amount) return `${item.amount}g`;
      if (item.portion_size) return `${item.portion_size}g`;
      if (item.grams) return `${item.grams}g`;
      return '-';
    };

    const getImageSource = () => {
      if (item.food_image) {
        return { uri: FOOD_IMAGE_PATH + item.food_image };
      }
      return images.foodImage;
    };

    return (
      <View style={[styles.foodLogCard, { backgroundColor: theme.homeSubBg }]}>
        <Image
          source={getImageSource()}
          style={styles.foodItemIcon}
          defaultSource={images.foodImage}
        />
        <AppText style={[styles.foodLogTitle, { color: theme.text }]}>
          {item.food_name || item.name || 'Food Item'}
        </AppText>
        <AppText style={[styles.foodLogWeight, { color: theme.text1 }]}>
          {getWeight()}
        </AppText>
        <AppText style={[styles.foodLogCalories, { color: Colors.yellowF6D42E }]}>
          {item.calories ? parseFloat(item.calories).toFixed(0) : '0'}
        </AppText>
      </View>
    );
  };

  const MacroItem = ({ label, value, change, indicatorColor }) => (
    <View style={styles.macroItemRow}>
      <View style={styles.macroLeftSection}>
        <View style={styles.macroLabelRow}>
          <View
            style={[styles.colorIndicator, { backgroundColor: indicatorColor }]}
          />
          <AppText style={[styles.macroLabel, { color: theme.text1 }]}>
            {label}
          </AppText>
        </View>
        <AppText style={styles.macroValue}>{value}</AppText>
      </View>
      <AppText style={[styles.macroChange, { color: theme.green }]}>
        {change}
      </AppText>
    </View>
  );

  const StatItem = ({ title }) => (
    <View style={styles.statItem}>
      <View style={styles.leftGroup}>
        <View style={styles.redBar} />
        <AppText style={styles.statTitle} numberOfLines={1}>
          {title}
        </AppText>
      </View>
      <AppText style={styles.statValue}>lbs</AppText>
    </View>
  );

  if ((loading || dashboardLoading) && !refreshing && !foodEntriesData && !nutritionDashboardData) {
    return (
      <AppView
        style={[styles.container, { backgroundColor: theme.homeBg, paddingTop: insets.top }]}>
        <CommonHeaderNewsContents
          menuIconPressScreen="NutritionDashboard"
          type={'news'}
        />
        <AppText style={styles.title}>Nutrition Dashboard</AppText>
        <View style={styles.fullScreenLoader}>
          <ActivityIndicator size="large" color={Colors.red1} />
        </View>
      </AppView>
    );
  }

  return (
    <AppView
      style={[styles.container, { backgroundColor: theme.homeBg, paddingTop: insets.top }]}>
      <CommonHeaderNewsContents
        menuIconPressScreen="NutritionDashboard"
        type={'news'}
      />
      <AppText style={styles.title}>Nutrition Dashboard</AppText>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 120 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.red1}
            colors={[Colors.red1]}
          />
        }>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.editButton}>
            <AppText style={styles.editText}>Edit</AppText>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() =>
            navigation.navigate('CaloriesNutritionDashboard', {
              foodEntriesData,
              chartData,
            })}
          style={styles.caloriesCardContainer}>
          <CustomGraphCommon
            title="Calories"
            value={String(getHighCaloriePick()?.calories || 0)}
            unit="kcal"
            change="↑ 1%"
            kcal=""
            chartData={chartData}
            chartConfig={chartConfig}
            lineColor={Colors.yellowF6D42E}
            theme={theme}
            onDataPointClick={handleChartDataPointClick}
            xAxisLabels={getXAxisLabels()}
          />
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => navigation.navigate('MacronutrientsNutritionDashboard')}>
          <View style={[styles.macroCard, { backgroundColor: theme.homeSubBg }]}>
            <View style={styles.macroContent}>
              <View style={styles.macroCircleContainer}>
                <View style={[styles.macroCircle, { backgroundColor: theme.homeSubBg }]}>
                  <View style={styles.macroTextWrapper}>
                    <AppText style={[styles.macroTitleInside, { color: theme.text }]}>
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
                  <AppText style={[styles.macroListGrams, { color: theme.text }]}>{nutritionDashboardData ? dashboardMacros.carbs.daily_avg.toFixed(1) : weeklyMacros.carbsGrams.toFixed(1)}g</AppText>
                  <AppText style={[styles.macroListPercent, { color: theme.text }]}>{nutritionDashboardData ? dashboardMacros.carbs.percentage : weeklyMacros.carbs}%</AppText>
                  <AppText style={[styles.macroListValue, { color: Colors.yellowF6D42E }]}>{nutritionDashboardData ? (dashboardMacros.carbs.daily_avg * 4).toFixed(1) : (weeklyMacros.carbsGrams * 4).toFixed(1)}</AppText>
                  <AppText style={[styles.macroListChange, { color: dashboardMacros.carbs.change_percent >= 0 ? Colors.tertiary9 : Colors.red1 }]}>{nutritionDashboardData ? `${dashboardMacros.carbs.change_percent > 0 ? '+' : ''}${dashboardMacros.carbs.change_percent}%` : macros.carbsChange}</AppText>
                </View>
                <View style={styles.macroListItem}>
                  <View style={[styles.macroListDot, { backgroundColor: Colors.blue028BD0 }]} />
                  <AppText style={[styles.macroListName, { color: theme.text1 }]}>Fat</AppText>
                  <AppText style={[styles.macroListGrams, { color: theme.text }]}>{nutritionDashboardData ? dashboardMacros.fat.daily_avg.toFixed(2) : weeklyMacros.fatGrams.toFixed(2)}g</AppText>
                  <AppText style={[styles.macroListPercent, { color: theme.text }]}>{nutritionDashboardData ? dashboardMacros.fat.percentage : weeklyMacros.fat}%</AppText>
                  <AppText style={[styles.macroListValue, { color: Colors.yellowF6D42E }]}>{nutritionDashboardData ? (dashboardMacros.fat.daily_avg * 9).toFixed(1) : (weeklyMacros.fatGrams * 9).toFixed(1)}</AppText>
                  <AppText style={[styles.macroListChange, { color: dashboardMacros.fat.change_percent >= 0 ? Colors.tertiary9 : Colors.red1 }]}>{nutritionDashboardData ? `${dashboardMacros.fat.change_percent > 0 ? '+' : ''}${dashboardMacros.fat.change_percent}%` : macros.fatChange}</AppText>
                </View>
                <View style={styles.macroListItem}>
                  <View style={[styles.macroListDot, { backgroundColor: Colors.blueCD07FF }]} />
                  <AppText style={[styles.macroListName, { color: theme.text1 }]}>Protein</AppText>
                  <AppText style={[styles.macroListGrams, { color: theme.text }]}>{nutritionDashboardData ? dashboardMacros.protein.daily_avg.toFixed(1) : weeklyMacros.proteinGrams.toFixed(1)}g</AppText>
                  <AppText style={[styles.macroListPercent, { color: theme.text }]}>{nutritionDashboardData ? dashboardMacros.protein.percentage : weeklyMacros.protein}%</AppText>
                  <AppText style={[styles.macroListValue, { color: Colors.yellowF6D42E }]}>{nutritionDashboardData ? (dashboardMacros.protein.daily_avg * 4).toFixed(1) : (weeklyMacros.proteinGrams * 4).toFixed(1)}</AppText>
                  <AppText style={[styles.macroListChange, { color: dashboardMacros.protein.change_percent >= 0 ? Colors.tertiary9 : Colors.red1 }]}>{nutritionDashboardData ? `${dashboardMacros.protein.change_percent > 0 ? '+' : ''}${dashboardMacros.protein.change_percent}%` : macros.proteinChange}</AppText>
                </View>
              </View>
            </View>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.navigate('AllNutrientsNutritionDashboard')}
          style={[styles.allNutrientsCard, { backgroundColor: theme.homeSubBg }]}>
          <AppText style={[styles.allNutrientsTitle, { color: theme.text }]}>
            All Nutrients
          </AppText>
          {allNutrients.map((nutrient, index) => (
            <View key={index} style={[styles.nutrientRow, index === allNutrients.length - 1 && { borderBottomWidth: 0 }]}>
              <View style={styles.nutrientMainSection}>
                <View style={styles.nutrientLeftSection}>
                  <AppText style={[styles.nutrientName, { color: theme.text1 }]}>{nutrient.name}</AppText>
                  <AppText style={[styles.nutrientValue, { color: theme.text }]}>{nutrient.value}</AppText>
                </View>
                <AppText style={[styles.nutrientPercent, { color: theme.text1 }]}>
                  {nutrient.percent || ''}
                </AppText>
              </View>
              {nutrient.hasProgress && (<View style={styles.nutrientProgressBg} />)}
            </View>
          ))}
        </TouchableOpacity>

        <View style={styles.recipeBookSection}>
          <View style={styles.recipeBookContent}>
            <TouchableOpacity
              style={styles.cameraIconContainer}
              activeOpacity={0.7}
              onPress={() => navigation.navigate('Food')}>
              <View style={[styles.cameraIconInner, { backgroundColor: theme.homeSubBg }]}>
                <View style={styles.cameraIconBorder}>
                  <CamaraNutritionDahboard height={50} width={50} />
                </View>
              </View>
            </TouchableOpacity>
            <View style={[styles.recipeCardsContainer, { backgroundColor: theme.homeSubBg }]}>
              <TouchableOpacity
                style={styles.recipeBookTitleRow}
                activeOpacity={0.7}
                onPress={() => navigation.navigate('Recipe')}>
                <AppText style={[styles.dinnerLabel, { color: theme.text1 }]}>
                  Dinner
                </AppText>
                <AppText style={[styles.recipeBookTitle, { color: theme.text }]}>
                  Recipe Book
                </AppText>
              </TouchableOpacity>
              <ScrollView
                style={styles.recipeCardsList}
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled>
                {dashboardRecipes?.length > 0 ? (
                  dashboardRecipes.map((recipe: any) => {
                    const recipeDate = recipe.created_date
                      ? `${new Date(recipe.created_date).toLocaleDateString('en-US', {
                        month: '2-digit',
                        day: '2-digit',
                        year: 'numeric',
                      })} @ ${new Date(recipe.created_date).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}`
                      : recipe.dateTime;
                    return (
                      <View key={recipe.id} style={styles.recipeCard}>
                        <View style={styles.recipeCardContent}>
                          <AppText
                            style={[styles.recipeCardTitle, { color: theme.text }]}
                            numberOfLines={1}>
                            {recipe.dish_name}
                          </AppText>

                          <AppText style={[styles.recipeCardDate, { color: Colors.red1 }]}>
                            {recipeDate}
                          </AppText>

                          <AppText
                            style={[styles.recipeCardDescription, { color: theme.text1 }]}
                            numberOfLines={2}>
                            {recipe.description}
                          </AppText>
                        </View>

                        <View style={styles.recipeCardActions}>
                          <TouchableOpacity
                            style={styles.recipeActionBtn}
                            onPress={() => handleToggleFavorite(recipe.id)}>
                            <AppIcons
                              type="Ionicons"
                              name={recipe.is_favorite ? 'heart-sharp' : 'heart-outline'}
                              size={12}
                              color={Colors.red1}
                            />
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={styles.recipeActionBtn}
                            onPress={() => handleShareRecipe(recipe)}>
                            <AppIcons
                              type="MaterialIcons"
                              name="share"
                              size={12}
                              color={Colors.gray5}
                            />
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={styles.recipeActionBtn}
                            onPress={() => handleAddToCalendar(recipe)}>
                            <CalendarIcon height={12} width={12} fill={Colors.gray} />
                          </TouchableOpacity>
                        </View>
                      </View>
                    );
                  })
                ) : (
                  <View style={styles.noRecipesContainer}>
                    <AppIcons
                      type="MaterialCommunityIcons"
                      name="book-open-outline"
                      size={24}
                      color={Colors.gray9}
                    />
                    <AppText style={[styles.noRecipesText, { color: theme.text1 }]}>
                      No recipes created from last 7 days
                    </AppText>
                  </View>
                )}
              </ScrollView>
            </View>
          </View>
        </View>

        <View style={[styles.calendarMealSection, { backgroundColor: theme.homeSubBg }]}>
          <View style={styles.calendarCard}>
            <View style={styles.calendarCardInner}>
              <View style={styles.calendarHeader}>
                <CalendarIcon height={14} width={14} fill={Colors.red1} />
                <TouchableOpacity onPress={goToPreviousMonth}>
                  <AppText style={styles.calendarArrow}>←</AppText>
                </TouchableOpacity>
                <AppText style={[styles.calendarMonthYear, { color: theme.text }]}>
                  {formatMonthYear(currentMonth)}
                </AppText>
                <TouchableOpacity onPress={goToNextMonth}>
                  <AppText style={styles.calendarArrow}>→</AppText>
                </TouchableOpacity>
              </View>
              <View style={styles.calendarWeekDays}>
                {['Su', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, index) => (
                  <AppText key={index} style={[styles.calendarWeekDay, { color: theme.text1 }]}>
                    {day}
                  </AppText>
                ))}
              </View>
              <View style={styles.calendarDaysGrid}>
                {getCalendarDays().map((day, index) => {
                  const isCurrentMonth = isCurrentMonthDay(index, day as number);
                  const isSelected = isSelectedDate(day as number, index);
                  return (
                    <TouchableOpacity
                      key={index}
                      activeOpacity={0.6}
                      hitSlop={{ top: 5, bottom: 5, left: 2, right: 2 }}
                      style={[
                        styles.calendarDay,
                        isSelected && styles.calendarDaySelected,
                      ]}
                      onPress={() => {
                        const { startingDay, daysInMonth } = getDaysInMonth(currentMonth);
                        let newDate: Date;

                        if (index < startingDay) {
                          newDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, day as number);
                        } else if (index >= startingDay + daysInMonth) {
                          newDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, day as number);
                        } else {
                          const actualDay = index - startingDay + 1;
                          newDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), actualDay);
                        }

                        setSelectedCalendarDate(newDate);
                      }}>
                      <AppText
                        style={[
                          styles.calendarDayText,
                          { color: isCurrentMonth ? theme.text : theme.text1 },
                          !isCurrentMonth && styles.calendarDayOtherMonth,
                          isSelected && styles.calendarDayTextSelected,
                        ]}>
                        {day}
                      </AppText>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </View>

          <View style={styles.mealCalendarCard}>
            <View style={styles.mealCalendarCardInner}>
              <TouchableOpacity
                style={styles.mealCalendarHeader}
                activeOpacity={0.7}
                onPress={() => navigation.navigate('MealPlanningStack')}>
                <AppText style={[styles.mealCalendarTitle, { color: theme.text }]}>
                  Meal Calendar{' '}
                  <AppText style={[styles.mealCalendarDate, { color: theme.text }]}>
                    ({getFormattedSelectedDate()})
                  </AppText>
                </AppText>
              </TouchableOpacity>
              <View style={styles.mealCalendarListContainer}>
                <ScrollView nestedScrollEnabled showsVerticalScrollIndicator={false}>
                  {dashboardMealPlan?.length > 0 ? (
                    dashboardMealPlan.map((meal, index) => (
                      <View key={index} style={styles.mealCalendarItem}>
                        <AppText style={[styles.mealCalendarType, { color: theme.text }]}>
                          {meal.type}
                        </AppText>

                        {meal.items.map((item, itemIndex) => (
                          <View
                            key={itemIndex}
                            style={[
                              styles.mealCalendarFoodItem,
                              { backgroundColor: theme.level5 },
                            ]}>
                            <AppText
                              style={[styles.mealCalendarFoodText, { color: theme.text }]}
                              numberOfLines={1}>
                              {item}
                            </AppText>
                          </View>
                        ))}
                      </View>
                    ))
                  ) : (
                    <View style={styles.noMealsContainer}>
                      <AppText style={[styles.noMealsText, { color: theme.text1 }]}>
                        No meals for this date
                      </AppText>
                    </View>
                  )}
                </ScrollView>
              </View>
            </View>
          </View>
        </View>

        <View style={[styles.groceryListSection, { backgroundColor: theme.homeSubBg }]}>
          <TouchableOpacity
            style={styles.groceryListHeader}
            activeOpacity={0.7}
            onPress={() => navigation.navigate('Grocery')}>
            <AppText style={[styles.groceryListTitle, { color: theme.text }]}>
              Grocery List
            </AppText>
            <AppText style={[styles.groceryListDateRange, { color: theme.text }]}>
              {nutritionDashboardData && getGroceryDateRange()}
            </AppText>
          </TouchableOpacity>
          <View style={styles.groceryListContent}>
            {dashboardGroceries.length > 0 ? (
              Object.entries(getGroupedGroceries()).map(([mealName, items], groupIndex) => (
                <View key={groupIndex} style={styles.groceryRecipeColumn}>
                  <AppText style={[styles.groceryRecipeName, { color: theme.text1 }]} numberOfLines={1}>
                    Recipe: {mealName}
                  </AppText>
                  {(items as any[]).map((item: any) => (
                    <View key={item.id} style={[styles.groceryItemRow, { backgroundColor: theme.level4 }]}>
                      <View style={styles.groceryItemIconContainer}>
                        <AppIcons
                          type="MaterialCommunityIcons"
                          name="egg"
                          size={10}
                          color={Colors.white}
                        />
                      </View>
                      <AppText style={[styles.groceryItemName, { color: theme.text }]} numberOfLines={1}>
                        {item.item}
                      </AppText>
                      <AppText style={[styles.groceryItemQuantity, { color: Colors.red1 }]}>
                        qt:{item.quantity}
                      </AppText>
                      <TouchableOpacity
                        style={styles.groceryCheckContainer}
                        onPress={() => toggleGroceryCheck(item.id)}>
                        {isGroceryChecked(item) && (
                          <View style={styles.tickIconWrapper}>
                            <TickImage height={22} width={22} />
                          </View>
                        )}
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.groceryDeleteBtn}
                        onPress={() => handleDeleteGrocery(item.id)}>
                        <DeleteIcon width={18} height={18} color={Colors.gray} />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              ))
            ) : (
              <View style={styles.noGroceriesContainer}>
                <AppIcons
                  type="MaterialCommunityIcons"
                  name="cart-outline"
                  size={30}
                  color={Colors.gray9}
                />
                <AppText style={[styles.noGroceriesText, { color: theme.text1 }]}>
                  No groceries found
                </AppText>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={showDeleteModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDeleteModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContainer, { backgroundColor: theme.appBackground6 }]}>
            <AppText style={[styles.modalTitle, { color: theme.text }]}>
              Confirm Item Deletion
            </AppText>
            <View style={styles.modalButtonRow}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: theme.level5 }]}
                onPress={() => {
                  setShowDeleteModal(false);
                  setGroceryToDelete(null);
                }}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.confirmBtn]}
                onPress={handleConfirmDeleteGrocery}
                disabled={deleteLoading}>
                <Text style={styles.confirmText}>
                  {deleteLoading ? 'Deleting...' : 'Confirm'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <AppLoader visible={mealCalendarLoading} />
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: moderateScale(16),
    marginBottom: moderateScale(10),
  },
  generateImageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.red1,
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(8),
    borderRadius: moderateScale(20),
    gap: moderateScale(6),
  },
  generateImageText: {
    color: Colors.white,
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(13),
  },
  title: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.DrukWideBold,
    textAlign: 'center',
    marginTop: moderateScale(20),
    marginBottom: moderateScale(20),
  },
  editText: {
    color: Colors.red1,
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitSemiBold,
  },
  card: {
    marginHorizontal: moderateScale(16),
    borderRadius: moderateScale(19),
    padding: moderateScale(12),
    marginBottom: moderateScale(14),
  },
  cardTitle: {
    color: Colors.white,
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(16),
  },
  weekText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(14),
    paddingRight: moderateScale(4),
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chartWrapper: {
    position: 'relative',
    alignItems: 'center',
    marginTop: moderateScale(6),
    overflow: 'hidden',
  },
  chart: {
    borderRadius: moderateScale(8),
    alignSelf: 'center',
  },
  weightRow: {
    flexDirection: 'row',
    marginHorizontal: moderateScale(16),
    marginBottom: moderateScale(14),
  },
  weightCardLeft: {
    flex: 1,
    backgroundColor: Colors.red1,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: moderateScale(20),
    marginRight: moderateScale(8),
    height: moderateScale(150),
    maxWidth: '25%',
  },
  weightCardRight: {
    flex: 1.5,
    borderRadius: moderateScale(14),
    padding: moderateScale(10),
    justifyContent: 'center',
  },
  weightValue: {
    color: Colors.white,
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(18),
    marginTop: moderateScale(4),
  },
  weightLabel: {
    color: Colors.white,
    fontFamily: Fonts.OutfitMedium,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: moderateScale(20),
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  redBar: {
    height: moderateScale(15),
    width: moderateScale(6),
    borderRadius: 4,
    backgroundColor: Colors.red1,
    marginRight: moderateScale(8),
  },
  statTitle: {
    color: Colors.white,
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(14),
    fontWeight: '600',
    flexShrink: 1,
  },
  statValue: {
    color: Colors.white,
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(14),
    marginLeft: moderateScale(10),
    textAlign: 'right',
    width: moderateScale(40),
  },
  foodTitle: {
    color: Colors.white,
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(20),
    fontWeight: '600',
    textAlign: 'left',
    paddingLeft: moderateScale(20),
  },
  foodCal: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(15),
    fontWeight: '600',
  },
  macroCard: {
    borderRadius: moderateScale(19),
    paddingVertical: moderateScale(20),
    paddingHorizontal: moderateScale(12),
    marginHorizontal: moderateScale(16),
    marginBottom: moderateScale(14),
  },
  macroContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  macroCircleContainer: {
    width: moderateScale(100),
    alignItems: 'center',
    justifyContent: 'center',
  },
  macroCircle: {
    width: moderateScale(90),
    height: moderateScale(90),
    borderRadius: moderateScale(45),
    borderWidth: 5,
    borderColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  macroTextWrapper: {
    position: 'absolute',
    zIndex: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  macroTitleInside: {
    color: Colors.white,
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
  macroStatsRight: {
    flex: 1,
    marginLeft: moderateScale(10),
    justifyContent: 'center',
  },
  macroItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: moderateScale(6),
  },
  macroLabel: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(13),
  },
  macroValue: {
    color: Colors.white,
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(20),
    marginVertical: moderateScale(2),
    paddingLeft: moderateScale(14),
  },
  macroChange: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(13),
    top: moderateScale(10),
  },
  foodCardWrapper: {
    marginTop: moderateScale(12),
    gap: moderateScale(10),
    paddingHorizontal: moderateScale(16),
    paddingBottom: moderateScale(120),
  },
  foodLogCard: {
    width: '100%',
    backgroundColor: Colors.whiteOverlay10,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(12),
    alignSelf: 'center',
  },
  foodItemIcon: {
    width: moderateScale(40),
    height: moderateScale(40),
    resizeMode: 'cover',
    marginRight: moderateScale(8),
    borderRadius: moderateScale(8),
  },
  foodLogTitle: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(14),
    letterSpacing: -0.28,
    flex: 1,
  },
  foodLogWeight: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(12),
    letterSpacing: -0.24,
    width: moderateScale(50),
    textAlign: 'right',
  },
  foodLogCalories: {
    color: Colors.yellowF6D42E,
    fontFamily: 'Manrope-Bold',
    fontSize: moderateScale(13),
    letterSpacing: -0.26,
    width: moderateScale(40),
    textAlign: 'right',
  },
  weekView: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fontInt: {
    color: Colors.yellowF6D42E,
    fontSize: moderateScale(20),
    marginBottom: 10,
    fontFamily: Fonts.OutfitBold,
  },
  colorIndicator: {
    width: moderateScale(6),
    height: moderateScale(15),
    borderRadius: moderateScale(6),
    marginRight: moderateScale(8),
  },
  macroLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(4),
  },
  macroItemColumn: {
    marginVertical: moderateScale(8),
  },
  dayBadge: {
    position: 'absolute',
    top: moderateScale(12),
    right: moderateScale(12),
    backgroundColor: Colors.transparent,
    paddingHorizontal: moderateScale(8),
    paddingVertical: moderateScale(4),
    borderRadius: moderateScale(6),
    zIndex: 10,
  },
  dayText: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(14),
  },
  macroChangeTop: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(13),
    marginVertical: moderateScale(2),
  },
  dayBadgeContainer: {
    position: 'absolute',
    top: moderateScale(28),
    right: moderateScale(16),
    alignItems: 'flex-end',
    zIndex: 10,
  },
  macroLeftSection: {
    flex: 1,
  },
  loadingContainer: {
    padding: moderateScale(40),
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: {
    padding: moderateScale(30),
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(14),
    textAlign: 'center',
  },
  fullScreenLoader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  foodLogSection: {
    marginHorizontal: moderateScale(16),
    marginBottom: moderateScale(16),
  },
  foodLogHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: moderateScale(12),
  },
  foodLogMainTitle: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(20),
    paddingHorizontal: moderateScale(16),
  },
  foodLogMealType: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(18),
    marginTop: moderateScale(2),
  },
  caloriesContainer: {
    alignItems: 'flex-end',
  },
  caloriesLabel: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(14),
  },
  caloriesValue: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(20),
    color: Colors.yellowF6D42E,
  },
  foodItemsContainer: {
    gap: moderateScale(10),
  },
  tooltipContainer: {
    position: 'absolute',
    top: 80,
    transform: [{ translateX: -30 }],
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  tooltipText: {
    color: Colors.black,
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(12),
  },
  weightScaleIcon: {
    marginBottom: 20,
  },
  scrollContentContainer: {
    paddingBottom: 120,
  },
  caloriesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: moderateScale(8),
  },
  caloriesLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  caloriesIndicator: {
    width: moderateScale(4),
    height: moderateScale(18),
    backgroundColor: Colors.yellowF6D42E,
    borderRadius: moderateScale(2),
    marginRight: moderateScale(8),
  },
  caloriesHeaderLabel: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(20),
  },
  caloriesRightContainer: {
    alignItems: 'flex-end',
  },
  caloriesValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  caloriesMainValue: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(24),
    color: Colors.yellowF6D42E,
  },
  caloriesUnit: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(12),
    color: Colors.yellowF6D42E,
    marginLeft: moderateScale(2),
  },
  caloriesPercentChange: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(11),
    color: Colors.tertiary9,
    marginTop: moderateScale(2),
  },
  highCaloriePickContainer: {
    backgroundColor: Colors.redDisable,
    borderRadius: moderateScale(8),
    paddingHorizontal: moderateScale(10),
    paddingVertical: moderateScale(6),
    alignItems: 'center',
  },
  highCaloriePickLabel: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(10),
    marginBottom: moderateScale(2),
  },
  highCaloriePickValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  allNutrientsCard: {
    marginHorizontal: moderateScale(16),
    borderRadius: moderateScale(19),
    paddingHorizontal: moderateScale(10),
    paddingVertical: moderateScale(8),
    marginBottom: moderateScale(14),
  },
  allNutrientsTitle: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(18),
  },
  nutrientRow: {
    flexDirection: 'column',
    paddingVertical: moderateScale(3),
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.gray17,
  },
  nutrientLeftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  nutrientName: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(13),
    marginRight: moderateScale(6),
  },
  nutrientValue: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(13),
  },
  nutrientPercent: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(13),
    minWidth: moderateScale(40),
    textAlign: 'right',
  },
  macroListContainer: {
    flex: 1,
    marginLeft: moderateScale(10),
    paddingRight: '2%',
    justifyContent: 'center',
  },
  macroListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: moderateScale(6),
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
  macroListValue: {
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
  nutrientMainSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flex: 1,
  },
  nutrientProgressBg: {
    height: moderateScale(10),
    backgroundColor: Colors.gray8,
    borderRadius: moderateScale(2),
    overflow: 'hidden',
    width: '100%',
    marginTop: moderateScale(6),
  },
  nutrientProgressFill: {
    height: '100%',
    backgroundColor: Colors.red1,
    borderRadius: moderateScale(2),
  },
  recipeBookSection: {
    marginHorizontal: moderateScale(16),
    marginBottom: moderateScale(14),
  },
  recipeBookContent: {
    flexDirection: 'row',
    height: moderateScale(175),
  },
  cameraIconContainer: {
    width: '50%',
    paddingRight: moderateScale(4),
  },
  cameraIconInner: {
    width: '100%',
    height: '100%',
    borderRadius: moderateScale(12),
    justifyContent: 'center',
    alignItems: 'center',
    padding: moderateScale(15),
  },
  cameraIconBorder: {
    width: '80%',
    height: '80%',
    borderRadius: moderateScale(13),
    borderWidth: 2,
    borderColor: Colors.gray21,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recipeCardsContainer: {
    width: '50%',
    borderRadius: moderateScale(12),
    padding: moderateScale(10),
    paddingLeft: moderateScale(8),
  },
  recipeCardsList: {
    flex: 1,
  },
  recipeBookTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: moderateScale(6),
  },
  recipeBookTitle: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(12),
  },
  dinnerLabel: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(10),
  },
  recipeCard: {
    flexDirection: 'row',
    marginBottom: moderateScale(2),
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.gray17,
    paddingBottom: moderateScale(1),
  },
  recipeCardContent: {
    flex: 1,
  },
  recipeCardActions: {
    justifyContent: 'flex-start',
    alignItems: 'center',
    gap: moderateScale(4),
    paddingLeft: moderateScale(4),
  },
  recipeCardTitle: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(9),
  },
  recipeActionBtn: {
    padding: moderateScale(2),
  },
  recipeCardDate: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(7),
    marginTop: moderateScale(1),
  },
  recipeCardDescription: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(7),
    lineHeight: moderateScale(10),
    marginTop: moderateScale(1),
    opacity: 0.7,
  },
  recipeCardImage: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(6),
    marginRight: moderateScale(8),
  },
  calendarMealSection: {
    flexDirection: 'row',
    marginHorizontal: moderateScale(16),
    marginBottom: moderateScale(0),
    borderRadius: moderateScale(19),
    padding: moderateScale(6),
  },
  calendarCard: {
    width: '50%',
    paddingRight: moderateScale(4),
  },
  calendarCardInner: {
    height: moderateScale(175),
    overflow: 'hidden',
    justifyContent: 'center',
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: moderateScale(4),
  },
  calendarArrow: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(10),
    paddingHorizontal: moderateScale(3),
    color: Colors.red1,
  },
  calendarMonthYear: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(8),
    flex: 1,
    textAlign: 'center',
  },
  calendarWeekDays: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: moderateScale(2),
  },
  calendarWeekDay: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(7),
    width: moderateScale(18),
    textAlign: 'center',
  },
  calendarDaysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calendarDay: {
    width: '14.28%',
    height: moderateScale(22),
    justifyContent: 'center',
    alignItems: 'center',
  },
  calendarDaySelected: {
    borderWidth: 1,
    borderColor: Colors.red1,
    borderRadius: moderateScale(10),
  },
  calendarDayText: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(7),
  },
  calendarDayOtherMonth: {
    opacity: 0.3,
  },
  calendarDayTextSelected: {
    color: Colors.red1,
  },
  mealCalendarCard: {
    width: '50%',
    paddingLeft: moderateScale(4),
  },
  mealCalendarCardInner: {
    height: moderateScale(175),
    overflow: 'hidden',
  },
  mealCalendarHeader: {
    marginBottom: moderateScale(3),
  },
  mealCalendarTitle: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(9),
    textAlign: 'center'
  },
  mealCalendarDate: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(7),
  },
  mealCalendarListContainer: {
    flex: 1,
    overflow: 'hidden',
  },
  mealCalendarItem: {
    marginBottom: moderateScale(5),
  },
  mealCalendarType: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(8),
    marginBottom: moderateScale(2),
  },
  mealCalendarFoodItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: moderateScale(3),
    paddingHorizontal: moderateScale(4),
    paddingVertical: moderateScale(2),
    borderRadius: moderateScale(3),
  },
  mealCalendarFoodText: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(7),
    flex: 1,
  },
  groceryListSection: {
    marginHorizontal: moderateScale(16),
    marginTop: moderateScale(16),
    marginBottom: moderateScale(14),
    borderRadius: moderateScale(19),
    padding: moderateScale(10),
  },
  groceryListHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(5),
  },
  groceryListTitle: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(14),
    marginRight: moderateScale(8),
  },
  groceryListDateRange: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(12),
  },
  groceryListContent: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  groceryRecipeColumn: {
    width: '50%',
    paddingHorizontal: moderateScale(4),
  },
  groceryRecipeName: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(9),
    marginBottom: moderateScale(6),
  },
  groceryItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: moderateScale(9),
    paddingHorizontal: moderateScale(4),
    paddingVertical: moderateScale(4),
    marginBottom: moderateScale(4),
  },
  groceryItemIconContainer: {
    padding: moderateScale(6),
    borderRadius: moderateScale(4),
    backgroundColor: Colors.redDisable,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: moderateScale(8),
  },
  groceryItemName: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(11),
    flex: 1,
  },
  groceryItemQuantity: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(9),
    marginRight: moderateScale(6),
  },
  groceryCheckContainer: {
    width: moderateScale(20),
    height: moderateScale(20),
    borderRadius: moderateScale(10),
    borderWidth: 1,
    borderColor: Colors.gray,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.gray6,
    overflow: 'visible',
  },
  tickIconWrapper: {
    position: 'absolute',
    right: moderateScale(-3),
    top: moderateScale(-3),
  },
  groceryDeleteBtn: {
    padding: moderateScale(4),
    marginLeft: moderateScale(2),
  },
  editButton: {
    alignSelf: 'flex-end'
  },
  caloriesCardContainer: {
    marginHorizontal: moderateScale(16),
  },
  noMealsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: moderateScale(20),
  },
  noMealsText: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(10),
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '85%',
    borderRadius: 12,
    paddingVertical: moderateScale(20),
    paddingHorizontal: moderateScale(16),
  },
  modalTitle: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(18),
    textAlign: 'center',
    marginBottom: moderateScale(30),
    marginTop: moderateScale(20),
  },
  modalButtonRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: moderateScale(10),
    marginBottom: moderateScale(20),
    gap: moderateScale(20),
  },
  modalBtn: {
    flex: 1,
    paddingVertical: moderateScale(12),
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBtn: {
    backgroundColor: Colors.red1,
  },
  cancelText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(14),
    color: Colors.white,
  },
  confirmText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(14),
    color: Colors.white,
  },
  noRecipesContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: moderateScale(20),
  },
  noRecipesText: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(10),
    textAlign: 'center',
    marginTop: moderateScale(8),
  },
  noGroceriesContainer: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: moderateScale(20),
  },
  noGroceriesText: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(12),
    textAlign: 'center',
    marginTop: moderateScale(8),
  },
});
