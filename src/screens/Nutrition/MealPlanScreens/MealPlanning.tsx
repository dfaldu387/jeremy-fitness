import { useTheme } from '@context/ThemeContext';
import React, { useCallback, useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Platform,
  ActivityIndicator,
  Share,
  RefreshControl,
  KeyboardAvoidingView,
  Keyboard,
  Text,
  Modal,
  Image,
} from 'react-native';
import gifs from '@gifs/index';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Fonts } from '@styles';
import { AppAlert, AppButton, AppIcons, AppLoader, AppText, AppView } from '@components/shared';
import { RouteProp, useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { moderateScale } from 'react-native-size-matters';
import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import { Calendar } from 'react-native-calendars';
import dayjs from 'dayjs';
import CalendarIcon from '@svgs/calendarModifiedIcon.svg';
import { useGroceries, useMealPlanning } from '@customHooks';
import FastImage from 'react-native-fast-image';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Grocery, ShareIcon } from '@svgs/index';

type RootStackParamList = {
  MealPlanning: { isAddDataMode?: boolean; isSummary?: boolean; aiMealPlan?: any; plannerInfo?: any };
};

export default function MealPlanning() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<RootStackParamList, 'MealPlanning'>>();
  const { isAddDataMode, isSummary, aiMealPlan, plannerInfo } = route.params || {};

  const mealPlanDate = aiMealPlan?.mealPlanner?.meta?.date || dayjs().format('YYYY-MM-DD');
  const [favLoadingId, setFavLoadingId] = useState<number | null>(null);
  const [groceryLoadingId, setGroceryLoadingId] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState(mealPlanDate);
  const [restrictions, setRestrictions] = useState<string[]>([]);
  const [restrictionText, setRestrictionText] = useState('');
  const [allergies, setAllergies] = useState<string[]>([]);
  const [allergyText, setAllergyText] = useState('');
  const [preferences, setPreferences] = useState<string[]>([]);
  const [preferenceText, setPreferenceText] = useState('');
  const [goals, setGoals] = useState<string[]>([]);
  const [goalText, setGoalText] = useState('');
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [isCalendarVisible, setIsCalendarVisible] = useState(true);
  const [expandedLabel, setExpandedLabel] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState(
    isAddDataMode || isSummary ? 1 : 0,
  );

  useEffect(() => {
    if (isAddDataMode || isSummary) {
      setSelectedTab(1);
    }
  }, [isAddDataMode, isSummary]);

  const {
    loading: isLoading,
    mealPlannerData,
    mealSchedule,
    createMealPlanner,
    generateMealPlanWithAI,
    fetchMealSchedule,
    clearMealPlanner,
    toggleMealScheduleFavorite,
    saveMealSchedule,
  } = useMealPlanning();

  const aiMealPlanData = aiMealPlan?.mealPlanner || {};

  const [showAddDataForm, setShowAddDataForm] = useState(false);
  const [mealPlanAccepted, setMealPlanAccepted] = useState(false);
  const [showMealPlanModal, setShowMealPlanModal] = useState(false);

  const handleSaveMealSchedule = async () => {
    const date = aiMealPlan?.mealPlanner?.meta?.date || dayjs().format('YYYY-MM-DD');
    const schedule = aiMealPlan?.mealPlanner?.dailyFlow?.schedule || [];

    const formattedSchedule = schedule.map((item: any) => ({
      time: item.time,
      meal: item.meal,
      example: item.example,
      recipe_id: item.recipe_id || null,
      dish_name: item.dish_name || item.example || null,
      description: item.description || null,
      servings: item.servings || null,
      prep_time_minutes: item.prep_time_minutes || null,
      cook_time_minutes: item.cook_time_minutes || null,
      total_time_minutes: item.total_time_minutes || null,
      ingredients: item.ingredients || null,
      cooking_steps_instructions: item.cooking_steps_instructions || null,
      nutrition_facts: item.nutrition_facts || null,
      groceries: item.groceries || [],
    }));

    const saveResult = await saveMealSchedule(date, formattedSchedule);

    if (saveResult) {
      await fetchMealSchedule(date);
      setMealPlanAccepted(true);
      AppAlert.show("success", "Meal plan saved successfully!");
    }
  };

  const handleMakeChanges = () => {
    setShowAddDataForm(true);
  };

  const { addGroceries } = useGroceries();

  const handleAddGroceries = async (mealScheduleId: number) => {
    try {
      setGroceryLoadingId(mealScheduleId);
      const response = await addGroceries(mealScheduleId, selectedDate);
      if (response?.already_added) {
        AppAlert.show("info", `Groceries already added for this date and this meal plan.`);
      } else if (response?.message) {
        AppAlert.show("success", response.message);
      }
    } catch (err: any) {
      AppAlert.show("error", err?.message || "Failed to add groceries");
    } finally {
      setGroceryLoadingId(null);
    }
  };

  const handleToggleFavorite = async (mealScheduleId: number) => {
    try {
      setFavLoadingId(mealScheduleId);
      const response = await toggleMealScheduleFavorite(mealScheduleId);
      if (response?.message) {
        AppAlert.show("success", response.message);
      }
      await fetchMealSchedule(selectedDate, false);
    } catch (err: any) {
      AppAlert.show("error", err?.message || "Failed to toggle favorite");
    } finally {
      setFavLoadingId(null);
    }
  };

  const handleShareMeal = async (meal: any) => {
    try {
      const ingredients = meal.ingredientsList && Array.isArray(meal.ingredientsList)
        ? meal.ingredientsList.map((i: any) => `• ${i.name || ''} - ${i.quantity || ''}`).join("\n")
        : "";

      const steps = meal.cookingSteps && Array.isArray(meal.cookingSteps)
        ? meal.cookingSteps.map((s: any) => `${s.step}. ${s.description}`).join("\n")
        : "";

      let message = `🍽 ${meal.example || 'Meal'}`;

      if (meal.section) {
        message += `\n\nMeal Type: ${meal.section}`;
      }

      if (meal.time) {
        message += `\nTime: ${meal.time}`;
      }

      if (meal.description) {
        message += `\n\n${meal.description}`;
      }

      if (meal.servings) {
        message += `\n\nServings: ${meal.servings}`;
      }

      if (meal.totalTime) {
        message += `\nTotal Time: ${meal.totalTime}`;
      }

      if (ingredients) {
        message += `\n\nIngredients:\n${ingredients}`;
      }

      if (steps) {
        message += `\n\nInstructions:\n${steps}`;
      }

      if (meal.nutritionObj) {
        message += `\n\nNutrition Facts:`;
        if (meal.nutritionObj.calories) message += `\nCalories: ${meal.nutritionObj.calories}`;
        if (meal.nutritionObj.protein_g) message += `\nProtein: ${meal.nutritionObj.protein_g}g`;
        if (meal.nutritionObj.carbohydrates_g) message += `\nCarbohydrates: ${meal.nutritionObj.carbohydrates_g}g`;
        if (meal.nutritionObj.fat_g) message += `\nFat: ${meal.nutritionObj.fat_g}g`;
        if (meal.nutritionObj.fiber_g) message += `\nFiber: ${meal.nutritionObj.fiber_g}g`;
        if (meal.nutritionObj.sugar_g) message += `\nSugar: ${meal.nutritionObj.sugar_g}g`;
        if (meal.nutritionObj.sodium_mg) message += `\nSodium: ${meal.nutritionObj.sodium_mg}mg`;
      }

      message += `\n\nShared via Sapien Eleven App`;

      const result = await Share.share({
        message,
      });

      if (result.action === Share.sharedAction) {
        console.log("Shared successfully");
      }
    } catch (error: any) {
      AppAlert.show("error", error?.message || "Unable to share meal. Please try again.");
    }
  };

  const parseTimeToMinutes = (timeStr: string): number => {
    if (!timeStr) return 9999;

    const time = timeStr.trim().toUpperCase();
    const match = time.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);

    if (!match) return 9999;

    let hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    const period = match[3];

    if (period === 'PM' && hours !== 12) {
      hours += 12;
    } else if (period === 'AM' && hours === 12) {
      hours = 0;
    }

    return hours * 60 + minutes;
  };

  const hasScheduleData = mealSchedule &&
    typeof mealSchedule === 'object' &&
    (Array.isArray(mealSchedule) ? mealSchedule.length > 0 : Object.keys(mealSchedule).length > 0);

  const getFormattedMeals = () => {
    const dataSource = mealSchedule;

    if (!dataSource || (Array.isArray(dataSource) && dataSource.length === 0)) {
      if (!hasScheduleData) return [];
    }

    let meals: any[] = [];

    if (Array.isArray(dataSource)) {
      meals = dataSource.map((item: any, idx: number) => {
        const section = item.meal_type || item.mealType || item.meal || item.type || `Meal ${idx + 1}`;
        const time = item.time || '';
        return {
          id: item.id || idx,
          section,
          time,
          timeInMinutes: parseTimeToMinutes(time),
          example: item.dish_name || item.meal_name || item.name || item.example || item.title || 'No details',
          description: item.description || '',
          servings: item.servings || '',
          prepTime: item.prep_time_minutes ? `${item.prep_time_minutes} mins` : '',
          cookTime: item.cook_time_minutes ? `${item.cook_time_minutes} mins` : '',
          totalTime: item.total_time_minutes ? `${item.total_time_minutes} mins` : '',
          groceries: item.groceries
            ?.map((g: any) => `${g.item} (${g.quantity})`)
            .join(', ') || '',
          groceriesList: item.groceries || [],
          ingredientsList: item.ingredients || [],
          cookingSteps: item.cooking_steps_instructions || [],
          nutritionObj: item.nutrition_facts || null,
          isFavorite: item.is_favorite || false,
        };
      });
    } else if (dataSource && typeof dataSource === 'object') {
      meals = Object.entries(dataSource)
        .flatMap(([mealType, mealItems]: [string, any]) => {
          if (Array.isArray(mealItems)) {
            return mealItems.map((item: any) => {
              const section = item.meal || item.meal_type || item.type || mealType;
              const time = item.time || '';
              return {
                id: item.id,
                section,
                time,
                timeInMinutes: parseTimeToMinutes(time),
                example: item.dish_name || item.meal_name || item.name || item.example || item.title || 'No details',
                description: item.description || '',
                servings: item.servings || '',
                prepTime: item.prep_time_minutes ? `${item.prep_time_minutes} mins` : '',
                cookTime: item.cook_time_minutes ? `${item.cook_time_minutes} mins` : '',
                totalTime: item.total_time_minutes ? `${item.total_time_minutes} mins` : '',
                groceries: item.groceries
                  ?.map((g: any) => `${g.item} (${g.quantity})`)
                  .join(', ') || '',
                groceriesList: item.groceries || [],
                ingredientsList: item.ingredients || [],
                cookingSteps: item.cooking_steps_instructions || [],
                nutritionObj: item.nutrition_facts || null,
                isFavorite: item.is_favorite || false,
              };
            });
          }
          return [];
        });
    }

    const sortedMeals = [...meals].sort((a, b) => a.timeInMinutes - b.timeInMinutes);
    return sortedMeals;
  };

  const formattedMeals = getFormattedMeals();

  const toggleExpandIndex = (index: number) => {
    setExpandedIndex(prev => (prev === index ? null : index));
  };

  const handleExpand = (label: string | null) => {
    setExpandedLabel(label);
  };

  const handlePrevDay = () => {
    const prev = dayjs(selectedDate).subtract(1, "day").format("YYYY-MM-DD");
    setSelectedDate(prev);
    fetchMealSchedule(prev);
  };

  const handleNextDay = () => {
    const next = dayjs(selectedDate).add(1, "day").format("YYYY-MM-DD");
    setSelectedDate(next);
    fetchMealSchedule(next);
  };

  const addItem = async (type: 'restriction' | 'allergy' | 'preference' | 'goal') => {
    let value = '';
    let currentList: string[] = [];
    let typeLabel = '';

    if (type === 'restriction') {
      value = restrictionText;
      currentList = restrictions;
      typeLabel = 'restrictions';
    }
    if (type === 'allergy') {
      value = allergyText;
      currentList = allergies;
      typeLabel = 'allergies';
    }
    if (type === 'preference') {
      value = preferenceText;
      currentList = preferences;
      typeLabel = 'preferences';
    }
    if (type === 'goal') {
      value = goalText;
      currentList = goals;
      typeLabel = 'goals';
    }

    if (!value.trim()) {
      return;
    }

    const isDuplicate = currentList.some(
      item => item.toLowerCase() === value.trim().toLowerCase()
    );

    if (isDuplicate) {
      AppAlert.show("info", `"${value.trim()}" is already added to your ${typeLabel} list.`);
      return;
    }

    const result = await createMealPlanner(type, value, selectedDate);

    if (result) {
      setRestrictions(result.food_restrictions || []);
      setAllergies(result.food_allergies || []);
      setPreferences(result.food_preferences || []);
      setGoals(result.nutrition_goals || []);
    }

    if (type === 'restriction') setRestrictionText('');
    if (type === 'allergy') setAllergyText('');
    if (type === 'preference') setPreferenceText('');
    if (type === 'goal') setGoalText('');
  };

  const generateMealPlan = async () => {
    Keyboard.dismiss();
    if (!mealPlannerData) {
      return;
    }

    setShowMealPlanModal(true);

    const date = mealPlannerData?.date;
    const id = mealPlannerData?.id;

    const result = await generateMealPlanWithAI(date, id);

    setShowMealPlanModal(false);

    if (result) {
      await clearMealPlanner(id);
      navigation.navigate("MealPlanSummary", {
        isSummary: true,
        aiMealPlan: result,
        plannerInfo: mealPlannerData,
      });
    }
  };

  const handleMakeChangesAndRecreate = async () => {
    try {
      if (mealPlannerData?.id) {
        await clearMealPlanner(mealPlannerData.id);
      }

      navigation.popToTop();
      navigation.push('MealPlanningAddData', { isAddDataMode: true });
    } catch (err: any) {
      AppAlert.show("error", err?.message || "Failed to reset meal planner");
    }
  };

  useEffect(() => {
    fetchMealSchedule(selectedDate);
  }, [selectedDate, fetchMealSchedule]);

  useFocusEffect(
    useCallback(() => {
      fetchMealSchedule(selectedDate);
    }, [fetchMealSchedule, selectedDate])
  );

  return (
    <AppView style={[styles.container, { backgroundColor: theme.appBackground1, paddingTop: insets.top }]}>
      <CommonHeaderNewsContents menuIconPressScreen="NutritionDashboard" type={'calories'} />
      <AppText style={[styles.title, { color: theme.text }]}>
        {selectedTab === 0
          ? 'Meal Planning'
          : formattedMeals.length > 0
            ? 'Meal Plan Options'
            : 'Meal Planner'}
      </AppText>

      <View
        style={[
          styles.tabContainer,
          { backgroundColor: theme.appBackground3 }]}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 0 && styles.activeTab]}
          onPress={() => {
            setSelectedTab(0);
            setIsCalendarVisible(true);
            setExpandedLabel(null);
            fetchMealSchedule(selectedDate);
          }}>
          <AppText style={[styles.tabText, { color: theme.text }]}>
            Meal Calendar
          </AppText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 1 && styles.activeTab]}
          onPress={() => {
            setSelectedTab(1);
            setExpandedIndex(null);
            fetchMealSchedule(selectedDate);
          }}>
          <AppText style={[styles.tabText, { color: theme.text }]}>
            Meal Planner
          </AppText>
        </TouchableOpacity>
      </View>

      {selectedTab === 0 ? (
        <ScrollView
          style={styles.flexOne}
          contentContainerStyle={styles.scrollContentPadding}
          showsVerticalScrollIndicator={false}>
          {isCalendarVisible && (
            <View
              style={[
                styles.calendarWrapper,
                { backgroundColor: theme.homeSubBg }]}>
              <Calendar
                current={selectedDate}
                onDayPress={(day) => {
                  setSelectedDate(day.dateString);
                  fetchMealSchedule(day.dateString);
                }}
                theme={{
                  backgroundColor: theme.appBackground2,
                  calendarBackground: theme.appBackground3,
                  dayTextColor: theme.text,
                  monthTextColor: theme.text,
                  textMonthFontFamily: Fonts.OutfitSemiBold,
                  textDayFontFamily: Fonts.OutfitRegular,
                  textDayHeaderFontFamily: Fonts.OutfitBold,
                  arrowColor: Colors.red1,
                  todayTextColor: Colors.red1,
                  selectedDayBackgroundColor: Colors.red1,
                }}
                markedDates={{
                  [selectedDate]: {
                    selected: true,
                    selectedColor: Colors.red1,
                  },
                }}
                enableSwipeMonths={true}
              />
            </View>
          )}

          <View
            style={[
              styles.mealSectionWrapper,
              { backgroundColor: theme.homeSubBg }]}>
            <View style={styles.dateHeader}>
              {(!isCalendarVisible && expandedLabel === null) ? (
                <TouchableOpacity
                  onPress={handlePrevDay}
                  hitSlop={styles.hitSlop}
                  style={styles.arrowButton}>
                  <ArrowLeft width={14} height={14} color={Colors.red1} />
                </TouchableOpacity>
              ) : (
                <View style={styles.arrowPlaceholder} />
              )}
              <AppText style={styles.dateTextCenter}>
                {dayjs(selectedDate).isSame(dayjs(), 'day')
                  ? `Today (${dayjs(selectedDate).format('MMM D, YYYY')})`
                  : dayjs(selectedDate).format('dddd (MMM D, YYYY)')}
              </AppText>
              {(!isCalendarVisible && expandedLabel === null) ? (
                <TouchableOpacity
                  onPress={handleNextDay}
                  hitSlop={styles.hitSlop}
                  style={styles.arrowButton}>
                  <ArrowRight width={14} height={14} color={Colors.red1} />
                </TouchableOpacity>
              ) : (
                <View style={styles.arrowPlaceholder} />
              )}
              {expandedLabel !== null ? (
                <TouchableOpacity
                  onPress={() => handleExpand(null)}
                  hitSlop={styles.hitSlop}
                  style={styles.arrowButton}>
                  <ArrowDown width={10} height={10} color={Colors.red1} />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  onPress={() => setIsCalendarVisible(!isCalendarVisible)}
                  hitSlop={styles.hitSlop}
                  style={styles.arrowButton}>
                  {isCalendarVisible ? (
                    <ArrowUp width={10} height={10} color={Colors.red1} />
                  ) : (
                    <ArrowDown width={10} height={10} color={Colors.red1} />
                  )}
                </TouchableOpacity>
              )}
            </View>

            {isLoading ? (
              <View style={styles.loaderContainer}>
                <ActivityIndicator size="large" color={Colors.red1} />
              </View>
            ) : formattedMeals.length > 0 ? (
              formattedMeals.map((meal) => {
                const isItemExpanded = expandedLabel === `${meal.section}-${meal.id}`;

                if (!isCalendarVisible && expandedLabel !== null && !isItemExpanded) {
                  return null;
                }

                return (
                  <View
                    key={`${meal.section}-${meal.id}`}
                    style={[styles.mealCard, !isCalendarVisible && isItemExpanded && styles.flexOne]}>
                    <View style={styles.labelRow}>
                      <AppText style={[styles.sectionLabel, { color: isItemExpanded ? Colors.white : theme.text }]}>
                        {meal.section}
                      </AppText>
                      {!isCalendarVisible && isItemExpanded && (
                        <View style={styles.iconRowGap}>
                          <TouchableOpacity onPress={() => handleToggleFavorite(meal.id)} disabled={favLoadingId === meal.id}>
                            {favLoadingId === meal.id ? (
                              <ActivityIndicator size="small" color={Colors.red1} />
                            ) : (
                              <AppIcons type="FontAwesome" name={meal.isFavorite ? "heart" : "heart-o"} size={17} color={meal.isFavorite ? Colors.red1 : theme.text1} />
                            )}
                          </TouchableOpacity>
                          <TouchableOpacity>
                            <CalendarIcon width={16} height={16} fill={Colors.red1} />
                          </TouchableOpacity>
                          <TouchableOpacity onPress={() => handleAddGroceries(meal.id)} disabled={groceryLoadingId === meal.id}>
                            {groceryLoadingId === meal.id ? (
                              <ActivityIndicator size="small" color={Colors.red1} />
                            ) : (
                              <Grocery width={22} height={22} color={Colors.red1} />
                            )}
                          </TouchableOpacity>
                          <TouchableOpacity onPress={() => handleShareMeal(meal)}>
                            <ShareIcon width={20} height={20} color={Colors.red1} />
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>

                    <View style={[styles.recipeCard, { backgroundColor: theme.appBackground3 }]}>
                      <TouchableOpacity
                        onPress={() => !isCalendarVisible && handleExpand(isItemExpanded ? null : `${meal.section}-${meal.id}`)}
                        activeOpacity={isCalendarVisible ? 1 : 0.7}
                        style={[styles.recipeTitleRow, !isItemExpanded && { alignItems: 'center' }]}>
                        <View style={styles.flexOne}>
                          {!isCalendarVisible && isItemExpanded && (
                            <AppText style={[styles.recipeLabel, { color: theme.text1 }]}>Recipe:</AppText>
                          )}
                          <AppText style={[styles.recipeName, { color: theme.text }, isCalendarVisible && styles.recipeNameNormal]}>
                            {meal.example}
                          </AppText>
                          {!isCalendarVisible && isItemExpanded && (
                            <AppText style={[styles.recipeDescription, { color: theme.text1 }]}>Description</AppText>
                          )}
                        </View>
                        {!isCalendarVisible && (
                          isItemExpanded ? (
                            <ArrowUp width={14} height={14} color={Colors.red1} />
                          ) : (
                            <View style={styles.alignItemsCenter}>
                              <ArrowDown width={14} height={14} color={Colors.red1} />
                              <TouchableOpacity style={styles.groceryButtonMargin} onPress={() => handleAddGroceries(meal.id)} disabled={groceryLoadingId === meal.id}>
                                {groceryLoadingId === meal.id ? (
                                  <ActivityIndicator size="small" color={Colors.red1} />
                                ) : (
                                  <Grocery width={22} height={22} color={Colors.red1} />
                                )}
                              </TouchableOpacity>
                            </View>
                          )
                        )}
                      </TouchableOpacity>

                      {isItemExpanded && (
                        <ScrollView
                          style={styles.flexOne}
                          contentContainerStyle={styles.expandedContentPadding}
                          showsVerticalScrollIndicator={false}>

                          {meal.description && (
                            <View style={styles.detailSection}>
                              <AppText style={[styles.detailText, { color: theme.text1 }]}>
                                {meal.description}
                              </AppText>
                            </View>
                          )}

                          {meal.ingredientsList && meal.ingredientsList.length > 0 && (
                            <View style={styles.detailSection}>
                              <AppText style={[styles.detailSectionTitle, { color: theme.text }]}>Ingredients</AppText>
                              {meal.ingredientsList.map((ing: any, idx: number) => (
                                <View key={idx} style={styles.listItem}>
                                  <AppText style={[styles.listItemNumber, { color: theme.text1 }]}>{idx + 1}.</AppText>
                                  <AppText style={[styles.listItemText, { color: theme.text1 }]}>
                                    {ing.name} - {ing.quantity}
                                  </AppText>
                                </View>
                              ))}
                            </View>
                          )}

                          {meal.cookingSteps && meal.cookingSteps.length > 0 && (
                            <View style={styles.detailSection}>
                              <AppText style={[styles.detailSectionTitle, { color: theme.text }]}>Instructions</AppText>
                              {meal.cookingSteps.map((step: any, idx: number) => (
                                <View key={idx} style={styles.listItem}>
                                  <AppText style={[styles.listItemNumber, { color: theme.text1 }]}>{step.step}.</AppText>
                                  <AppText style={[styles.listItemText, { color: theme.text1 }]}>
                                    {step.description}
                                  </AppText>
                                </View>
                              ))}
                            </View>
                          )}

                          {meal.nutritionObj && (
                            <View style={styles.detailSection}>
                              <AppText style={[styles.detailSectionTitle, { color: theme.text }]}>Nutrient Facts</AppText>
                              {meal.nutritionObj.calories !== undefined && (
                                <View style={styles.listItem}>
                                  <AppText style={[styles.listItemNumber, { color: theme.text1 }]}>•</AppText>
                                  <AppText style={[styles.listItemText, { color: theme.text1 }]}>
                                    Calories: {meal.nutritionObj.calories}
                                  </AppText>
                                </View>
                              )}
                              {meal.nutritionObj.protein_g !== undefined && (
                                <View style={styles.listItem}>
                                  <AppText style={[styles.listItemNumber, { color: theme.text1 }]}>•</AppText>
                                  <AppText style={[styles.listItemText, { color: theme.text1 }]}>
                                    Protein: {meal.nutritionObj.protein_g}g
                                  </AppText>
                                </View>
                              )}
                              {meal.nutritionObj.carbohydrates_g !== undefined && (
                                <View style={styles.listItem}>
                                  <AppText style={[styles.listItemNumber, { color: theme.text1 }]}>•</AppText>
                                  <AppText style={[styles.listItemText, { color: theme.text1 }]}>
                                    Carbohydrates: {meal.nutritionObj.carbohydrates_g}g
                                  </AppText>
                                </View>
                              )}
                              {meal.nutritionObj.fat_g !== undefined && (
                                <View style={styles.listItem}>
                                  <AppText style={[styles.listItemNumber, { color: theme.text1 }]}>•</AppText>
                                  <AppText style={[styles.listItemText, { color: theme.text1 }]}>
                                    Fat: {meal.nutritionObj.fat_g}g
                                  </AppText>
                                </View>
                              )}
                              {meal.nutritionObj.fiber_g !== undefined && (
                                <View style={styles.listItem}>
                                  <AppText style={[styles.listItemNumber, { color: theme.text1 }]}>•</AppText>
                                  <AppText style={[styles.listItemText, { color: theme.text1 }]}>
                                    Fiber: {meal.nutritionObj.fiber_g}g
                                  </AppText>
                                </View>
                              )}
                              {meal.nutritionObj.sugar_g !== undefined && (
                                <View style={styles.listItem}>
                                  <AppText style={[styles.listItemNumber, { color: theme.text1 }]}>•</AppText>
                                  <AppText style={[styles.listItemText, { color: theme.text1 }]}>
                                    Sugar: {meal.nutritionObj.sugar_g}g
                                  </AppText>
                                </View>
                              )}
                              {meal.nutritionObj.sodium_mg !== undefined && (
                                <View style={styles.listItem}>
                                  <AppText style={[styles.listItemNumber, { color: theme.text1 }]}>•</AppText>
                                  <AppText style={[styles.listItemText, { color: theme.text1 }]}>
                                    Sodium: {meal.nutritionObj.sodium_mg}mg
                                  </AppText>
                                </View>
                              )}
                            </View>
                          )}

                        </ScrollView>
                      )}
                    </View>
                  </View>
                );
              })
            ) : (
              <View style={styles.emptyCalendarContainer}>
                <AppText style={[styles.emptyCalendarTitle, { color: theme.text }]}>
                  No meals scheduled for this date
                </AppText>
                <AppText style={[styles.emptyCalendarSubtitle, { color: theme.text }]}>
                  {isSummary
                    ? 'Your meal plan is ready! Accept it in the Meal Planner tab to add meals to your calendar.'
                    : 'Create a personalized meal plan to see your meals here'}
                </AppText>
                {/* <AppButton
                  title={isSummary ? "Go to Meal Planner" : "Create Meal Plan"}
                  onPress={() => {
                    if (isSummary) {
                      setSelectedTab(1);
                    } else {
                      setSelectedTab(1);
                      navigation.navigate('MealPlanningAddData', {
                        isAddDataMode: true,
                      });
                    }
                  }}
                  bgColor={Colors.red1}
                  style={styles.emptyCalendarButton}
                /> */}
              </View>
            )}
          </View>
        </ScrollView>
      ) :
        isSummary && aiMealPlanData && !mealPlanAccepted && !showAddDataForm ? (
          <ScrollView contentContainerStyle={styles.aiMealPlanContent}>
            <View style={styles.aiMealPlanContainer}>
              <AppText style={[styles.aiMealPlanHeading, { color: theme.text }]}>
                {aiMealPlanData.goalSection?.title}
              </AppText>
              <AppText style={[styles.aiMealPlanParagraph, { color: theme.text1 }]}>
                {aiMealPlanData.goalSection?.description}
              </AppText>

              <AppText style={[styles.aiMealPlanHeading, { color: theme.text }]}>
                {aiMealPlanData.dailyCalories?.title}
              </AppText>
              <AppText style={[styles.aiMealPlanParagraph, { color: theme.text1 }]}>
                <Text style={[styles.aiMealPlanBold, { color: theme.text }]}>Target:</Text> {aiMealPlanData.dailyCalories?.target} Calories Per Day
              </AppText>
              {Object.entries(aiMealPlanData.dailyCalories?.breakdown || {}).map(([key, value]) => (
                <View style={styles.bulletItem} key={key}>
                  <Text style={[styles.bullet, { color: theme.text }]}>{'\u2022'}</Text>
                  <AppText style={[styles.bulletText, { color: theme.text1 }]}>
                    <Text style={[styles.aiMealPlanBold, { color: theme.text }]}>{key}: </Text>
                    {String(value)}
                    {key === 'carbs' ? aiMealPlanData.dailyCalories?.note : ''}
                  </AppText>
                </View>
              ))}

              <AppText style={[styles.aiMealPlanHeading, { color: theme.text }]}>
                {aiMealPlanData.fitnessSection?.title}
              </AppText>
              <AppText style={[styles.aiMealPlanParagraph, { color: theme.text1 }]}>
                {aiMealPlanData.fitnessSection?.recommended}
              </AppText>
              <AppText style={[styles.aiMealPlanSubHeading, { color: theme.text }]}>Weekly Fitness Plan</AppText>
              {aiMealPlanData.fitnessSection?.weeklyFitnessPlan?.map((item: any, index: number) => {
                let line = "";
                if (typeof item === "object" && item !== null) {
                  const day = item.day || "";
                  const workout = item.workout || "";
                  const intensity = item.intensity ? ` (${item.intensity})` : "";
                  line = `${day}: ${workout}${intensity}`;
                } else {
                  line = item;
                }
                return (
                  <View style={styles.bulletItem} key={index}>
                    <Text style={[styles.bullet, { color: theme.text }]}>{'\u2022'}</Text>
                    <AppText style={[styles.bulletText, { color: theme.text1 }]}>{line}</AppText>
                  </View>
                );
              })}

              <AppText style={[styles.aiMealPlanHeading, { color: theme.text }]}>
                {aiMealPlanData.mealPlanOverview?.title}
              </AppText>
              <AppText style={[styles.aiMealPlanSubHeading, { color: theme.text }]}>This Plan Emphasizes:</AppText>
              {aiMealPlanData.mealPlanOverview?.emphasizes?.map((point: string, i: number) => (
                <AppText key={i} style={[styles.greenPoint, { color: theme.text1 }]}>{point}</AppText>
              ))}
              <AppText style={[styles.aiMealPlanSubHeadingWithMargin, { color: theme.text }]}>Avoids:</AppText>
              {aiMealPlanData.mealPlanOverview?.avoids?.map((point: string, i: number) => (
                <AppText key={i} style={[styles.redPoint, { color: theme.text1 }]}>{point}</AppText>
              ))}

              <AppText style={[styles.aiMealPlanHeading, { color: theme.text }]}>
                {aiMealPlanData?.dailyFlow?.title}
              </AppText>
              <View style={styles.tableRow}>
                <AppText style={[styles.tableHeaderText, styles.tableHeaderTime, { color: theme.text1 }]}>Time</AppText>
                <AppText style={[styles.tableHeaderText, styles.tableHeaderMeal, { color: theme.text1 }]}>Meal</AppText>
                <AppText style={[styles.tableHeaderText, styles.tableHeaderExample, { color: theme.text1 }]}>Example</AppText>
              </View>
              <View style={styles.rowDivider} />
              {aiMealPlanData.dailyFlow?.schedule?.map((row: any, idx: number) => (
                <View key={idx}>
                  <View style={styles.tableRow}>
                    <AppText style={[styles.tableCellText, styles.tableCellTime, { color: theme.text1 }]}>{row.time}</AppText>
                    <AppText style={[styles.tableCellText, styles.tableCellMeal, { color: theme.text1 }]}>{row.meal}</AppText>
                    <AppText style={[styles.tableCellText, styles.tableCellExample, { color: theme.text1 }]}>{row.example}</AppText>
                  </View>
                  <View style={styles.rowDivider} />
                </View>
              ))}

              <AppButton
                title="Accept and get started!"
                onPress={handleSaveMealSchedule}
                bgColor={Colors.red1}
                style={styles.acceptMealPlanButton}
              />
              <AppButton
                title="Make changes and recreate"
                onPress={handleMakeChanges}
                bgColor={Colors.disabledGray}
              />
              <AppText style={[styles.bottomText, { color: theme.level5 }]}>
                you will be able to make changes later if desired.
              </AppText>
            </View>
          </ScrollView>
        ) : (!isAddDataMode && !showAddDataForm) ? (
          (formattedMeals.length > 0 || mealPlanAccepted) ? (
            <ScrollView
              style={styles.flexOne}
              contentContainerStyle={[styles.mealOptionsContent, expandedIndex !== null && styles.flexGrowOne]}
              refreshControl={
                <RefreshControl
                  refreshing={isLoading}
                  onRefresh={() => fetchMealSchedule(selectedDate)}
                  tintColor={Colors.red1}
                  colors={[Colors.red1]}
                />
              }>
              {expandedIndex === null && (
                <View style={[styles.mealOptionsDateHeader, { backgroundColor: theme.homeSubBg }]}>
                  <TouchableOpacity
                    onPress={handlePrevDay}
                    hitSlop={styles.hitSlop}
                    style={styles.arrowButton}>
                    <ArrowLeft width={14} height={14} color={Colors.red1} />
                  </TouchableOpacity>
                  <AppText style={[styles.dateTextCenter, { color: theme.text }]}>
                    {dayjs(selectedDate).isSame(dayjs(), 'day')
                      ? `Today (${dayjs(selectedDate).format('MMM D, YYYY')})`
                      : dayjs(selectedDate).format('dddd (MMM D, YYYY)')}
                  </AppText>
                  <TouchableOpacity
                    onPress={handleNextDay}
                    hitSlop={styles.hitSlop}
                    style={styles.arrowButton}>
                    <ArrowRight width={14} height={14} color={Colors.red1} />
                  </TouchableOpacity>
                </View>
              )}
              {expandedIndex === null && (
                <AppText style={[styles.mealOptionsTitle, { color: theme.text }]}>
                  Meal Options
                </AppText>
              )}
              {formattedMeals.map((item, index) => {
                const isExpanded = expandedIndex === index;
                if (expandedIndex !== null && !isExpanded) {
                  return null;
                }
                return (
                  <View
                    key={`${item.section}-${item.id}`}
                    style={[styles.mealOptionItem, isExpanded && styles.flexOne]}>
                    <AppText style={[styles.mealOptionLabel, { color: isExpanded ? Colors.red1 : theme.text }]}>
                      {item.section}
                    </AppText>
                    <View
                      style={[styles.mealOptionCard, { backgroundColor: theme.appBackground3 }, isExpanded && styles.flexOne]}>
                      <TouchableOpacity
                        onPress={() => toggleExpandIndex(index)}
                        style={styles.mealOptionTouchable}>
                        <View style={styles.mealOptionContent}>
                          <AppText
                            numberOfLines={isExpanded ? undefined : 2}
                            style={[styles.mealOptionText, { color: theme.text1 }, isExpanded ? styles.mealOptionTextExpanded : styles.mealOptionTextCollapsed]}>
                            {item.example}
                          </AppText>
                          {isExpanded && item.groceries ? (
                            <View style={styles.expandedDetailSection}>
                              <AppText style={[styles.expandedDetailTitle, { color: theme.text }]}>
                                Groceries
                              </AppText>
                              <AppText style={[styles.expandedDetailText, { color: theme.text1 }]}>
                                {item.groceries}
                              </AppText>
                            </View>
                          ) : null}
                          {isExpanded && item.time ? (
                            <View style={styles.expandedDetailSection}>
                              <AppText style={[styles.expandedDetailTitle, { color: theme.text }]}>
                                Time
                              </AppText>
                              <AppText style={[styles.expandedDetailTimeText, { color: theme.text1 }]}>
                                {item.time}
                              </AppText>
                            </View>
                          ) : null}
                        </View>
                        {isExpanded ? (
                          <ArrowUp width={16} height={16} color={Colors.red1} />
                        ) : (
                          <ArrowDown width={16} height={16} color={Colors.red1} />
                        )}
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })}
              <AppButton
                title="Go To Recipes"
                onPress={() => navigation.navigate('Recipe')}
                bgColor={Colors.red1}
                style={styles.marginTop10}
              />
              {/* <AppButton
                title="Make changes and recreate"
                onPress={handleMakeChangesAndRecreate}
                bgColor={Colors.disabledGray}
                style={styles.marginTop10}
              /> */}
            </ScrollView>
          ) : (
            <ScrollView
              style={styles.flexOne}
              contentContainerStyle={styles.createWrapperContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="always">
              <View style={styles.createTextContainer}>
                <AppText style={[styles.createMealText, { color: theme.text }]}>
                  Create Meal Plan Tailored To Your Lifestyle and Goals.
                </AppText>
                <AppText style={[styles.createMealText, { color: theme.text }]}>
                  Simply Add Your Goals, Food Preferences, Any Allergies, And Food Restrictions.
                </AppText>
                <AppText style={[styles.createMealText, { color: theme.text }]}>
                  HAi Will Take Care Of The Rest.
                </AppText>

                <TouchableOpacity
                  style={styles.createBtnTouchable}
                  onPress={() =>
                    navigation.navigate('MealPlanningAddData', {
                      isAddDataMode: true,
                    })
                  }
                  activeOpacity={0.7}>
                  <AppText style={styles.createBtnText}>Create my personalized meal plan!</AppText>
                </TouchableOpacity>
              </View>
            </ScrollView>
          )
        ) : (
          <KeyboardAvoidingView
            style={styles.flexOne}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}>
            <ScrollView
              style={styles.flexOne}
              contentContainerStyle={styles.addDataScrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}>
              <View
                style={[
                  styles.sectionBox,
                  { backgroundColor: theme.appBackground5 }
                ]}>
                <View style={styles.rowSpaceBetween}>
                  <AppText style={[styles.sectionTitle, { color: theme.text }]}>
                    Food Restrictions
                  </AppText>
                  <AppText style={styles.requiredText}>*Required</AppText>
                </View>
                <View style={styles.inputRow}>
                  <TextInput
                    placeholder="Add Restriction"
                    placeholderTextColor={Colors.placeholderGray}
                    value={restrictionText}
                    onChangeText={setRestrictionText}
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.appBackground3,
                        color: theme.text,
                      },
                    ]}
                  />
                  <TouchableOpacity
                    style={[styles.addBtn, { backgroundColor: restrictionText.trim() ? Colors.red1 : Colors.disabledGray }]}
                    onPress={() => addItem('restriction')}
                    disabled={!restrictionText.trim()}>
                    <AppText style={styles.addBtnText}>Add</AppText>
                  </TouchableOpacity>
                </View>

                {restrictions.length > 0 && (
                  <View
                    style={[
                      styles.expandedView,
                      { backgroundColor: theme.appBackground3 },
                    ]}>
                    <AppText style={[styles.itemText, { color: theme.text }]}>
                      {restrictions.join(', ')}
                    </AppText>
                  </View>
                )}
              </View>

              <View style={[styles.sectionBox, { backgroundColor: theme.appBackground5 }]}>
                <View style={styles.rowSpaceBetween}>
                  <AppText style={[styles.sectionTitle, { color: theme.text }]}>
                    Food Allergies
                  </AppText>
                  <AppText style={styles.requiredText}>*Required</AppText>
                </View>
                <View style={styles.inputRow}>
                  <TextInput
                    placeholder="Add Allergies"
                    placeholderTextColor={Colors.placeholderGray}
                    value={allergyText}
                    onChangeText={setAllergyText}
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.appBackground3,
                        color: theme.text,
                      },
                    ]}
                  />
                  <TouchableOpacity
                    style={[styles.addBtn, { backgroundColor: allergyText.trim() ? Colors.red1 : Colors.disabledGray }]}
                    onPress={() => addItem('allergy')}
                    disabled={!allergyText.trim()}>
                    <AppText style={styles.addBtnText}>Add</AppText>
                  </TouchableOpacity>
                </View>

                {allergies.length > 0 && (
                  <View
                    style={[
                      styles.expandedView,
                      { backgroundColor: theme.appBackground3 }
                    ]}>
                    <AppText style={[styles.itemText, { color: theme.text }]}>
                      {allergies.join(', ')}
                    </AppText>
                  </View>
                )}
              </View>

              <View
                style={[
                  styles.sectionBox,
                  { backgroundColor: theme.appBackground5 }
                ]}>
                <View style={styles.rowSpaceBetween}>
                  <AppText style={[styles.sectionTitle, { color: theme.text }]}>
                    Food Preferences
                  </AppText>
                  <AppText style={styles.requiredText}>*Required</AppText>
                </View>
                <View style={styles.inputRow}>
                  <TextInput
                    placeholder="Add Preferences"
                    placeholderTextColor={Colors.placeholderGray}
                    value={preferenceText}
                    onChangeText={setPreferenceText}
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.appBackground3,
                        color: theme.text,
                      },
                    ]}
                  />
                  <TouchableOpacity
                    style={[styles.addBtn, { backgroundColor: preferenceText.trim() ? Colors.red1 : Colors.disabledGray }]}
                    onPress={() => addItem('preference')}
                    disabled={!preferenceText.trim()}>
                    <AppText style={styles.addBtnText}>Add</AppText>
                  </TouchableOpacity>
                </View>

                {preferences.length > 0 && (
                  <View
                    style={[
                      styles.expandedView,
                      { backgroundColor: theme.appBackground3 }
                    ]}>
                    <AppText style={[styles.itemText, { color: theme.text }]}>
                      {preferences.join(', ')}
                    </AppText>
                  </View>
                )}
              </View>

              <View
                style={[
                  styles.sectionBox,
                  { backgroundColor: theme.appBackground5 }]}>
                <View style={styles.rowSpaceBetween}>
                  <AppText style={[styles.sectionTitle, { color: theme.text }]}>
                    Wellness goals
                  </AppText>
                  <AppText style={styles.requiredText}>*Required</AppText>
                </View>
                <View style={styles.inputRow}>
                  <TextInput
                    placeholder="Add Goals"
                    placeholderTextColor={Colors.placeholderGray}
                    value={goalText}
                    onChangeText={setGoalText}
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.appBackground3,
                        color: theme.text,
                      },
                    ]}
                  />
                  <TouchableOpacity
                    style={[styles.addBtn, { backgroundColor: goalText.trim() ? Colors.red1 : Colors.disabledGray }]}
                    onPress={() => addItem('goal')}
                    disabled={!goalText.trim()}>
                    <AppText style={styles.addBtnText}>Add</AppText>
                  </TouchableOpacity>
                </View>

                {goals.length > 0 && (
                  <View
                    style={[
                      styles.expandedView,
                      { backgroundColor: theme.appBackground3 }]}>
                    <AppText style={[styles.itemText, { color: theme.text }]}>
                      {goals.join(', ')}
                    </AppText>
                  </View>
                )}
              </View>
              <View style={styles.createBtnWrapper}>
                <AppButton
                  title={"Create my personalized meal plan!"}
                  onPress={generateMealPlan}
                  disabled={isLoading || restrictions.length === 0 || allergies.length === 0 || preferences.length === 0 || goals.length === 0}
                  bgColor={restrictions.length > 0 && allergies.length > 0 && preferences.length > 0 && goals.length > 0 ? Colors.red1 : Colors.disabledGray}
                  style={styles.createBtn}
                />
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        )}

      <Modal
        visible={showMealPlanModal}
        transparent
        animationType="fade"
        onRequestClose={() => { }}>
        <View style={styles.modalOverlay}>
          <View style={[styles.mealPlanModalContent, { backgroundColor: theme.appBackground2 }]}>
            <FastImage
              source={gifs.Loading}
              style={styles.loadingGif}
              resizeMode={FastImage.resizeMode.contain}
            />
            <View style={styles.mealPlanTextBox}>
              <AppText style={[styles.mealPlanModalText, { color: theme.text }]}>
                Creating your meal plan..{'\n'}This may take up to 2 minutes
              </AppText>
            </View>
          </View>
        </View>
      </Modal>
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
    textAlign: 'center',
    marginTop: moderateScale(4),
  },
  calendarWrapper: {
    borderRadius: moderateScale(16),
    marginHorizontal: moderateScale(16),
    marginTop: moderateScale(8),
    padding: moderateScale(8),
  },
  mealSectionWrapper: {
    borderRadius: 16,
    margin: moderateScale(16),
    padding: moderateScale(12),
  },
  dateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: moderateScale(16),
  },
  dateText: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(14),
    color: Colors.white,
  },
  mealCard: {
    borderRadius: 12,
    paddingVertical: moderateScale(6),
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionLabel: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(14),
    color: Colors.red1,
  },
  iconRow: {
    flexDirection: 'row',
    gap: moderateScale(8),
    alignItems: 'center',
  },
  mealNameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.inputBgGray,
    borderRadius: 8,
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(10),
  },
  mealName: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(13),
  },
  expandedBox: {
    backgroundColor: Colors.inputBgGray,
    borderRadius: 10,
    padding: moderateScale(10),
    marginTop: moderateScale(8),
  },
  subTitle: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(12),
    color: Colors.white,
    marginTop: moderateScale(6),
  },
  text: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(11),
    color: Colors.white,
    opacity: 0.9,
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: moderateScale(12),
    borderRadius: moderateScale(12),
    alignSelf: 'center',
    marginTop: moderateScale(10),
    marginHorizontal: moderateScale(12),
    padding: moderateScale(5),
  },
  tab: {
    flex: 1,
    paddingVertical: moderateScale(12),
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: Colors.red1,
  },
  tabText: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitBold,
  },
  createWrapper: {
    padding: moderateScale(16),
    alignItems: 'center',
    justifyContent: 'space-between',
    flex: 1,
  },
  createWrapperContent: {
    padding: moderateScale(16),
    paddingBottom: moderateScale(120),
    alignItems: 'center',
  },
  createMealText: {
    textAlign: 'center',
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(20),
    marginVertical: 4,
  },
  createBtn: {
    width: '100%',
    alignSelf: 'center',
    marginVertical: moderateScale(30),
  },
  createBtnTouchable: {
    width: '100%',
    alignSelf: 'center',
    marginVertical: moderateScale(30),
    paddingVertical: moderateScale(16),
    paddingHorizontal: moderateScale(16),
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.red1,
  },
  createBtnText: {
    color: Colors.white,
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitBold,
    textAlign: 'center',
  },
  sectionBox: {
    marginBottom: moderateScale(8),
    borderRadius: 12,
    padding: moderateScale(16),
  },
  sectionTitle: {
    fontFamily: Fonts.SyneSemiBold,
    fontSize: moderateScale(16),
    marginBottom: 8,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(8),
  },
  input: {
    flex: 1,
    // borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(8),
  },
  addBtn: {
    backgroundColor: Colors.red1,
    marginLeft: moderateScale(8),
    borderRadius: 8,
    paddingHorizontal: moderateScale(14),
    paddingVertical: moderateScale(8),
  },
  addBtnText: {
    color: Colors.white,
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(12),
  },
  expandToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: moderateScale(6),
  },
  expandText: {
    color: Colors.red1,
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(12),
  },
  expandedView: {
    marginTop: moderateScale(8),
    borderRadius: moderateScale(12),
    padding: moderateScale(12),
  },
  itemText: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(12),
  },
  horizontalSpace: {
    paddingHorizontal: moderateScale(16),
  },
  listContainer: {
    flexGrow: 1,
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
  detailCard: {
    borderRadius: moderateScale(12),
    overflow: 'hidden',
    paddingBottom: moderateScale(8),
  },
  detailCardTitle: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(14),
    paddingHorizontal: moderateScale(10),
    paddingTop: moderateScale(35),
  },
  detailCardContent: {
    paddingHorizontal: moderateScale(14),
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: moderateScale(6),
  },
  detailLabel: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(12),
  },
  detailValue: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(12),
  },
  detailText: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(12),
    lineHeight: moderateScale(20),
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: moderateScale(4),
  },
  bulletPoint: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(14),
    marginRight: moderateScale(8),
  },
  ingredientNumber: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(12),
    marginRight: moderateScale(8),
    minWidth: moderateScale(20),
  },
  listItemText: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(11),
    flex: 1,
    lineHeight: moderateScale(20),
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: moderateScale(8),
  },
  stepNumber: {
    width: moderateScale(24),
    height: moderateScale(24),
    borderRadius: moderateScale(12),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: moderateScale(10),
  },
  stepNumberText: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(12),
  },
  stepText: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(12),
    flex: 1,
    lineHeight: moderateScale(20),
  },
  nutritionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: moderateScale(-4),
  },
  nutritionItem: {
    width: '30%',
    marginHorizontal: '1.5%',
    marginBottom: moderateScale(10),
    borderRadius: moderateScale(8),
    padding: moderateScale(10),
    alignItems: 'center',
  },
  nutritionValue: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(14),
    marginBottom: moderateScale(2),
  },
  nutritionLabel: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(10),
  },
  recipeCard: {
    borderRadius: moderateScale(12),
    padding: moderateScale(12),
    marginTop: moderateScale(8),
  },
  recipeTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  recipeLabel: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(11),
    marginBottom: moderateScale(2),
  },
  recipeName: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(14),
    marginBottom: moderateScale(4),
  },
  recipeNameNormal: {
    fontFamily: Fonts.OutfitRegular,
  },
  recipeDescription: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(11),
    opacity: 0.7,
  },
  detailSection: {
    marginTop: moderateScale(16),
  },
  detailSectionTitle: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(13),
    marginBottom: moderateScale(8),
  },
  listItemNumber: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(11),
    marginRight: moderateScale(8),
    minWidth: moderateScale(16),
  },
  flexOne: {
    flex: 1,
  },
  flexGrowOne: {
    flexGrow: 1,
  },
  scrollContentPadding: {
    paddingBottom: 120,
  },
  arrowButton: {
    padding: 10,
  },
  arrowPlaceholder: {
    width: 34,
  },
  dateTextCenter: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(14),
    color: Colors.white,
    textAlign: 'center',
    flex: 1,
  },
  hitSlop: {
    top: 10,
    bottom: 10,
    left: 10,
    right: 10,
  },
  loaderContainer: {
    padding: 20,
    alignItems: 'center',
  },
  iconRowGap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(12),
  },
  expandedContentPadding: {
    paddingBottom: 20,
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: Fonts.SyneRegular,
  },
  emptyCalendarContainer: {
    flex: 1,
    padding: moderateScale(20),
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: moderateScale(200),
  },
  emptyCalendarTitle: {
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(16),
    textAlign: 'center',
    marginBottom: moderateScale(8),
  },
  emptyCalendarSubtitle: {
    fontFamily: Fonts.SyneRegular,
    fontSize: moderateScale(14),
    textAlign: 'center',
    opacity: 0.7,
    marginBottom: moderateScale(20),
  },
  emptyCalendarButton: {
    minWidth: moderateScale(180),
  },
  summaryScrollContent: {
    flexGrow: 1,
  },
  summaryContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: moderateScale(24),
    gap: 10,
  },
  summaryTitle: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
  },
  summaryText: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginBottom: 6,
  },
  fullWidthButton: {
    width: '100%',
  },
  mealOptionsContent: {
    padding: moderateScale(16),
    paddingBottom: 100,
  },
  mealOptionsTitle: {
    fontFamily: Fonts.SyneSemiBold,
    fontSize: moderateScale(16),
    marginBottom: moderateScale(12),
  },
  mealOptionsDateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(8),
    borderRadius: moderateScale(12),
    marginBottom: moderateScale(16),
  },
  mealOptionItem: {
    marginBottom: 16,
  },
  mealOptionLabel: {
    fontSize: 14,
    fontFamily: Fonts.OutfitSemiBold,
    marginBottom: 6,
    marginLeft: 2,
  },
  mealOptionCard: {
    borderRadius: 16,
    padding: 12,
  },
  mealOptionTouchable: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  mealOptionContent: {
    flex: 1,
    paddingRight: 8,
  },
  mealOptionText: {
    fontFamily: Fonts.SyneBold,
  },
  expandedDetailSection: {
    marginTop: 16,
  },
  expandedDetailTitle: {
    fontSize: 14,
    fontFamily: Fonts.OutfitBold,
    marginBottom: 8,
  },
  expandedDetailText: {
    fontSize: 13,
    fontFamily: Fonts.SyneRegular,
    lineHeight: 20,
  },
  expandedDetailTimeText: {
    fontSize: 13,
    fontFamily: Fonts.SyneRegular,
  },
  marginTop10: {
    marginTop: 10,
  },
  createTextContainer: {
    width: '100%',
    gap: 20,
    marginTop: moderateScale(20),
    paddingHorizontal: moderateScale(16),
  },
  addDataScrollContent: {
    padding: moderateScale(16),
    paddingBottom: 80,
  },
  alignItemsCenter: {
    alignItems: 'center',
  },
  groceryButtonMargin: {
    marginTop: moderateScale(8),
  },
  summaryTitleMb20: {
    marginBottom: 20,
  },
  summaryTitleMb12: {
    marginBottom: 12,
  },
  summaryTextMb24: {
    marginBottom: 24,
  },
  rowSpaceBetween: {
    justifyContent: 'space-between',
    flexDirection: 'row',
  },
  requiredText: {
    color: Colors.red1,
  },
  createBtnWrapper: {
    paddingBottom: moderateScale(40),
    alignItems: 'center',
  },
  mealOptionTextExpanded: {
    fontSize: 14,
  },
  mealOptionTextCollapsed: {
    fontSize: 12,
  },
  aiMealPlanContent: {
    padding: moderateScale(16),
    paddingBottom: 100,
  },
  aiMealPlanContainer: {
    gap: 10,
  },
  aiMealPlanHeading: {
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(16),
    marginTop: 24,
    marginBottom: 6,
    marginLeft: 10,
  },
  aiMealPlanSubHeading: {
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(13),
    marginTop: 12,
    marginLeft: 20,
  },
  aiMealPlanSubHeadingWithMargin: {
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(13),
    marginTop: 16,
    marginLeft: 20,
  },
  aiMealPlanParagraph: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.SyneRegular,
    marginLeft: 20,
    marginRight: 16,
    lineHeight: 20,
  },
  aiMealPlanBold: {
    fontFamily: Fonts.SyneBold,
  },
  bulletItem: {
    flexDirection: 'row',
    marginLeft: 20,
    marginBottom: 6,
  },
  bullet: {
    fontSize: moderateScale(12),
    marginRight: 6,
  },
  bulletText: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.SyneRegular,
    flex: 1,
    lineHeight: 20,
  },
  greenPoint: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.SyneRegular,
    marginLeft: 20,
    marginBottom: 4,
    lineHeight: 18,
  },
  redPoint: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.SyneRegular,
    marginLeft: 20,
    marginBottom: 4,
    lineHeight: 18,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  tableHeaderText: {
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(12),
  },
  tableCellText: {
    fontFamily: Fonts.SyneRegular,
    fontSize: moderateScale(12),
  },
  rowDivider: {
    height: 1,
    backgroundColor: Colors.inputBgGray,
    marginHorizontal: 10,
  },
  tableHeaderTime: {
    flex: 1.2,
  },
  tableHeaderMeal: {
    flex: 1,
  },
  tableHeaderExample: {
    flex: 2.2,
  },
  tableCellTime: {
    flex: 1.2,
  },
  tableCellMeal: {
    flex: 1,
  },
  tableCellExample: {
    flex: 2.2,
  },
  acceptMealPlanButton: {
    marginTop: 24,
  },
  bottomText: {
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.black18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mealPlanModalContent: {
    width: '80%',
    borderRadius: moderateScale(16),
    padding: moderateScale(24),
    alignItems: 'center',
  },
  mealPlanTextBox: {
    width: '100%',
    paddingVertical: moderateScale(16),
    paddingHorizontal: moderateScale(20),
    borderRadius: moderateScale(12),
    alignItems: 'center',
  },
  mealPlanModalText: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(14),
    textAlign: 'center',
    lineHeight: moderateScale(22),
  },
  loadingGif: {
    width: moderateScale(60),
    height: moderateScale(60),
    justifyContent: 'center',
  },
});
