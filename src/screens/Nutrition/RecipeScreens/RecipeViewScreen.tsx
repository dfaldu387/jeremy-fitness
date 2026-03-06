import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Modal,
  RefreshControl,
  Alert,
  Animated,
  PanResponder,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { AppIcons, AppText, AppView } from '@components/shared';
import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Fonts, Colors } from '@styles';
import { useTheme } from '@context/ThemeContext';
import { moderateScale } from 'react-native-size-matters';
import { useNavigation, useRoute, CommonActions } from '@react-navigation/native';
import { getShareText, onShare } from '../../../function';
import { useGenerateRecipe } from '@customHooks';
import { ArrowDown, ArrowUp, CalendarIcon, ShareIcon } from '@svgs/index';

export default function RecipeViewScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const [expandedMealType, setExpandedMealType] = useState<string | null>(null);
  const [expandedRecipeId, setExpandedRecipeId] = useState<number | null>(null);
  const [mealPlanRecipes, setMealPlanRecipes] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [recipeToDelete, setRecipeToDelete] = useState<any>(null);
  const [deleteLoadingId, setDeleteLoadingId] = useState<number | null>(null);

  const { getRecipesFromMealPlan, toggleFavorite, deleteMealPlanRecipe } = useGenerateRecipe();
  const [favoriteLoadingId, setFavoriteLoadingId] = useState<number | null>(null);
  const swipeAnimations = useRef<{ [key: number]: Animated.Value }>({}).current;
  const panResponders = useRef<{ [key: number]: any }>({}).current;

  const loadRecipesByDate = async (date?: Date) => {
    const dateString = date ? date.toISOString().split("T")[0] : undefined;

    setIsLoading(true);
    try {
      const response = await getRecipesFromMealPlan(dateString, 1, 50);
      if (response?.status && response?.data?.meal_plans) {
        setMealPlanRecipes(response);
      } else {
        console.log("Condition failed - status:", response?.status, "meal_plans:", response?.data?.meal_plans);
      }
    } catch (err) {
      console.log("Error fetching meal plan recipes:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (route.params?.date) {
      const initialDate = new Date(route.params.date);
      setSelectedDate(initialDate);
      loadRecipesByDate(initialDate);
    } else {
      loadRecipesByDate();
    }
  }, [navigation]);

  const capitalizeFirstLetter = (str: string) => {
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();
    const hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const formattedHours = hours % 12 || 12;

    return `${month}/${day}/${year} @ ${formattedHours}:${minutes} ${ampm}`;
  };

  const toggleMealType = (mealType: string) => {
    setExpandedMealType(prev => (prev === mealType ? null : mealType));
  };

  const toggleRecipeExpand = (id: number) => {
    setExpandedRecipeId(prev => (prev === id ? null : id));
  };

  const handleToggleFavorite = async (recipe: any) => {
    if (!recipe?.id) return;

    setFavoriteLoadingId(recipe.id);
    try {
      await toggleFavorite(recipe.id);
      const updatedMealPlans = mealPlanRecipes?.data?.meal_plans?.map((mp: any) => {
        if (mp.recipe?.id === recipe.id) {
          return {
            ...mp,
            recipe: { ...mp.recipe, is_favorite: !mp.recipe.is_favorite }
          };
        }
        return mp;
      });
      setMealPlanRecipes({
        ...mealPlanRecipes,
        data: { ...mealPlanRecipes?.data, meal_plans: updatedMealPlans },
      });

      const newStatus = !recipe.is_favorite;
      Alert.alert(
        'Success',
        newStatus ? 'Recipe added to favorites!' : 'Recipe removed from favorites!'
      );
    } catch (err) {
      Alert.alert('Error', 'Failed to update favorite status');
    } finally {
      setFavoriteLoadingId(null);
    }
  };

  const handleShare = async (recipe: any) => {
    if (!recipe || !recipe.dish_name) {
      return;
    }

    try {
      const shareText = getShareText(recipe);
      await onShare({
        title: recipe.dish_name,
        details: shareText,
      });
    } catch (error) {
      console.log('Error sharing recipe:', error);
    }
  };

  const handleOpenMealPlanner = (recipe: any) => {
    navigation.navigate('RecipeCalendarScreen', { recipe });
  };

  const handleDeleteRecipe = (item: any) => {
    if (!item?.id) return;
    setRecipeToDelete(item);
    setShowDeleteModal(true);
  };

  const confirmDeleteRecipe = async () => {
    if (!recipeToDelete?.id) return;

    setDeleteLoadingId(recipeToDelete.id);
    try {
      const dateString = selectedDate ? selectedDate.toISOString().split("T")[0] : new Date().toISOString().split("T")[0];
      await deleteMealPlanRecipe(recipeToDelete.id, dateString);
      setExpandedRecipeId(null);
      setShowDeleteModal(false);
      setRecipeToDelete(null);
      Alert.alert('Success', 'Recipe deleted successfully!', [
        {
          text: 'OK',
          onPress: () => {
            navigation.dispatch(
              CommonActions.reset({
                index: 0,
                routes: [{ name: 'RecipeCreatorScreen' }],
              })
            );
          },
        },
      ]);
    } catch (err) {
      Alert.alert('Error', 'Failed to delete recipe');
    } finally {
      setDeleteLoadingId(null);
    }
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setRecipeToDelete(null);
  };

  const getSwipeAnimation = (id: number) => {
    if (!swipeAnimations[id]) {
      swipeAnimations[id] = new Animated.Value(0);
    }
    return swipeAnimations[id];
  };

  const resetSwipe = (id: number) => {
    Animated.spring(getSwipeAnimation(id), {
      toValue: 0,
      useNativeDriver: true,
    }).start();
  };

  const getPanResponder = (item: any) => {
    if (!panResponders[item.id]) {
      const swipeAnim = getSwipeAnimation(item.id);
      panResponders[item.id] = PanResponder.create({
        onMoveShouldSetPanResponder: (_, gestureState) => {
          return Math.abs(gestureState.dx) > 10 && Math.abs(gestureState.dy) < 10;
        },
        onPanResponderMove: (_, gestureState) => {
          if (gestureState.dx < 0) {
            swipeAnim.setValue(Math.max(gestureState.dx, -80));
          }
        },
        onPanResponderRelease: (_, gestureState) => {
          if (gestureState.dx < -50) {
            Animated.spring(swipeAnim, {
              toValue: -80,
              useNativeDriver: true,
            }).start();
          } else {
            resetSwipe(item.id);
          }
        },
      });
    }
    return panResponders[item.id];
  };

  const handleBackToRecipeCreator = () => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'RecipeCreatorScreen' }],
      })
    );
  };

  const handleDateSelect = (day: any) => {
    const selectedDate = new Date(day.dateString);
    setSelectedDate(selectedDate);
    loadRecipesByDate(selectedDate);
    setShowDatePicker(false);
  };

  const openDatePicker = () => {
    setShowDatePicker(true);
  };

  const closeDatePicker = () => {
    setShowDatePicker(false);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadRecipesByDate(selectedDate || undefined);
    setRefreshing(false);
  };

  const mealPlansData = mealPlanRecipes?.data?.meal_plans || [];

  // Auto-expand the first meal type when data is loaded
  useEffect(() => {
    const plans = mealPlanRecipes?.data?.meal_plans || [];
    if (plans.length > 0) {
      const firstMealType = capitalizeFirstLetter(plans[0]?.meal_type || '');
      if (firstMealType) {
        setExpandedMealType(firstMealType);
      }
    }
  }, [mealPlanRecipes]);

  const transformedRecipeData = mealPlansData.map((mealPlan: any) => ({
    id: mealPlan.id,
    mealType: capitalizeFirstLetter(mealPlan.meal_type),
    title: mealPlan.recipe?.dish_name || 'Unknown Recipe',
    date: formatDate(mealPlan.created_date),
    description: mealPlan.recipe?.description || '',
    recipe: mealPlan.recipe,
    is_favorite: mealPlan.recipe?.is_favorite,
    is_completed: mealPlan.is_completed,
  }));

  const groupedData = transformedRecipeData.reduce((acc: any, item: any) => {
    if (!acc[item.mealType]) acc[item.mealType] = [];
    acc[item.mealType].push(item);
    return acc;
  }, {} as Record<string, typeof transformedRecipeData>);

  const groupRecipesByDate = (recipeList: any[]) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const getDateLabel = (recipeDate: Date) => {
      const diffTime = today.getTime() - recipeDate.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 0) return 'Today';
      if (diffDays === 1) return 'Yesterday';
      if (diffDays === 2) return '2 Days Ago';
      if (diffDays === 3) return '3 Days Ago';
      if (diffDays === 4) return '4 Days Ago';
      if (diffDays === 5) return '5 Days Ago';
      if (diffDays === 6) return '6 Days Ago';
      if (diffDays <= 13) return 'Last Week';
      if (diffDays <= 20) return '2 Weeks Ago';
      if (diffDays <= 27) return '3 Weeks Ago';
      return 'Older';
    };

    const groups: { [key: string]: any[] } = {};
    const orderedLabels = [
      'Today', 'Yesterday', '2 Days Ago', '3 Days Ago', '4 Days Ago',
      '5 Days Ago', '6 Days Ago', 'Last Week', '2 Weeks Ago', '3 Weeks Ago', 'Older'
    ];

    orderedLabels.forEach(label => {
      groups[label] = [];
    });

    recipeList.forEach((recipe: any) => {
      const dateStr = recipe.date?.split(' ')[0] || '';
      const [month, day, year] = dateStr.split('/');
      const recipeDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      recipeDate.setHours(0, 0, 0, 0);
      const label = getDateLabel(recipeDate);
      groups[label].push(recipe);
    });

    const orderedGroups: { [key: string]: any[] } = {};
    orderedLabels.forEach(label => {
      if (groups[label] && groups[label].length > 0) {
        orderedGroups[label] = groups[label];
      }
    });

    return orderedGroups;
  };

  const parseRecipeData = (recipe: any) => {
    const ingredients = typeof recipe?.ingredients === 'string'
      ? JSON.parse(recipe.ingredients)
      : recipe?.ingredients || [];
    const steps = typeof recipe?.cooking_steps_instructions === 'string'
      ? JSON.parse(recipe.cooking_steps_instructions)
      : recipe?.cooking_steps_instructions || [];
    const nutrition = typeof recipe?.nutrition_facts === 'string'
      ? JSON.parse(recipe.nutrition_facts)
      : recipe?.nutrition_facts || {};
    return { ingredients, steps, nutrition };
  };

  const formatIngredients = (ingredients: any[]) => {
    if (!ingredients || ingredients.length === 0) return null;

    const list = ingredients.map(item => `${item.quantity} ${item.name}`);
    const mid = Math.ceil(list.length / 2);

    return {
      left: list.slice(0, mid),
      right: list.slice(mid),
    };
  };

  const renderRecipeItem = (item: any, isInsideMealType: boolean = false) => {
    const isExpanded = expandedRecipeId === item.id;
    const recipe = item.recipe;
    const { ingredients, steps } = parseRecipeData(recipe);
    const formattedIngredients = formatIngredients(ingredients);

    if (!isExpanded) {
      const panResponder = getPanResponder(item);
      const swipeAnim = getSwipeAnimation(item.id);

      return (
        <View key={item.id} style={[styles.recipeItemContainer, isInsideMealType && styles.recipeItemContainerInsideMealType]}>
          <View style={styles.swipeContainer}>
            <TouchableOpacity
              style={styles.swipeDeleteButton}
              onPress={() => {
                resetSwipe(item.id);
                handleDeleteRecipe(item);
              }}>
              <AppIcons type="FontAwesome" name="trash" size={22} color={Colors.white} />
            </TouchableOpacity>

            <Animated.View
              style={[styles.swipeAnimatedView, { transform: [{ translateX: swipeAnim }] }]}
              {...panResponder.panHandlers}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {
                  resetSwipe(item.id);
                  toggleRecipeExpand(item.id);
                }}
                style={[styles.card, { backgroundColor: theme.appBackground3 }]}>
                <View style={styles.cardContentRow}>
                  <View style={styles.cardLeftContent}>
                    <AppText numberOfLines={1} style={[styles.dishName, { color: theme.text }]}>
                      {item.title}
                    </AppText>
                    <AppText style={styles.dateText}>
                      {item.date}
                    </AppText>
                    <AppText numberOfLines={3} style={[styles.descriptionWithMargin, { color: theme.text1 }]}>
                      {item.description || "No description available"}
                    </AppText>
                  </View>

                  <View style={styles.verticalIcons}>
                    <TouchableOpacity onPress={() => toggleRecipeExpand(item.id)}>
                      <ArrowDown width={14} height={14} color={theme.text1} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleToggleFavorite(recipe)}>
                      {favoriteLoadingId === recipe?.id ? (
                        <ActivityIndicator size="small" color={Colors.red1} />
                      ) : (
                        <AppIcons type="FontAwesome" name="heart" size={18} color={recipe?.is_favorite ? Colors.red1 : theme.text1} />
                      )}
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleShare(recipe)}>
                      <ShareIcon width={18} height={18} fill={theme.text1} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleOpenMealPlanner(recipe)}>
                      <CalendarIcon width={20} height={20} fill={theme.text1} />
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </View>
      );
    }

    return (
      <View key={item.id} style={[styles.recipeItemContainer, isInsideMealType && styles.recipeItemContainerExpandedInsideMealType]}>
        <View style={[styles.card, { backgroundColor: theme.appBackground3 }]}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => toggleRecipeExpand(item.id)}
            style={styles.cardHeader}>
            <AppText numberOfLines={1} style={[styles.recipeName, { color: theme.text }]}>
              {item.title}
            </AppText>
            <ArrowUp width={14} height={14} color={Colors.red1} />
          </TouchableOpacity>

          <View style={styles.dateIconsRow}>
            <AppText style={styles.recipeDate}>{item.date}</AppText>
            <View style={styles.horizontalIcons}>
              <TouchableOpacity onPress={() => handleToggleFavorite(recipe)}>
                {favoriteLoadingId === recipe?.id ? (
                  <ActivityIndicator size="small" color={Colors.red1} />
                ) : (
                  <AppIcons type="FontAwesome" name="heart" size={18} color={recipe?.is_favorite ? Colors.red1 : theme.text1} />
                )}
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleShare(recipe)}>
                <ShareIcon width={18} height={18} fill={theme.text1} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleOpenMealPlanner(recipe)}>
                <CalendarIcon width={20} height={20} fill={theme.text1} />
              </TouchableOpacity>
            </View>
          </View>

          <AppText style={[styles.description, { color: theme.text1 }]}>
            {item.description || "No description available"}
          </AppText>

          {formattedIngredients && (
            <View style={styles.ingredientsSection}>
              <AppText style={[styles.sectionHeader, { color: theme.text }]}>
                Ingredients
              </AppText>
              <View style={styles.ingredientsRow}>
                <View style={styles.ingredientColumn}>
                  {formattedIngredients.left.map((ing, index) => (
                    <AppText
                      key={index}
                      style={[styles.ingredientText, { color: theme.text1 }]}>
                      • {ing}
                    </AppText>
                  ))}
                </View>
                <View style={styles.ingredientColumn}>
                  {formattedIngredients.right.map((ing, index) => (
                    <AppText
                      key={index}
                      style={[styles.ingredientText, { color: theme.text1 }]}>
                      • {ing}
                    </AppText>
                  ))}
                </View>
              </View>
            </View>
          )}

          {steps.length > 0 && (
            <View style={styles.cookingSection}>
              <AppText style={[styles.sectionHeader, { color: theme.text }]}>
                Cooking Instructions
              </AppText>
              {steps.map((step: any, index: number) => (
                <AppText
                  key={index}
                  style={[styles.stepText, { color: theme.text1 }]}>
                  {index + 1}. {step.description}
                </AppText>
              ))}
            </View>
          )}
        </View>
        <TouchableOpacity
          style={styles.expandedDeleteButton}
          onPress={() => handleDeleteRecipe(item)}>
          {deleteLoadingId === item.id ? (
            <ActivityIndicator size="small" color={Colors.white} />
          ) : (
            <AppIcons type="FontAwesome" name="trash" size={22} color={Colors.white} />
          )}
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <AppView style={[styles.container, { paddingTop: insets.top }]}>
      <CommonHeaderNewsContents menuIconPressScreen='NutritionDashboard' type='recipe' />
      <AppText style={styles.title}>Recipe Creator</AppText>
      <View style={styles.subHeader}>
        <AppText style={styles.subHeaderText}>Recipes</AppText>
        <TouchableOpacity onPress={openDatePicker}>
          <CalendarIcon height={16} width={16} fill={theme.text} />
        </TouchableOpacity>
      </View>

      <Modal
        visible={showDatePicker}
        transparent={true}
        animationType="fade"
        onRequestClose={closeDatePicker}>
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={closeDatePicker}
          />
          <View style={styles.calendarContainer}>
            <Calendar
              current={selectedDate ? selectedDate.toISOString().split('T')[0] : new Date().toISOString().split('T')[0]}
              onDayPress={handleDateSelect}
              markedDates={selectedDate ? {
                [selectedDate.toISOString().split('T')[0]]: {
                  selected: true,
                  selectedColor: Colors.red1,
                },
              } : {}}
              theme={{
                backgroundColor: theme.appBackground3,
                calendarBackground: theme.appBackground3,
                textSectionTitleColor: theme.text,
                selectedDayBackgroundColor: Colors.red1,
                selectedDayTextColor: Colors.white,
                todayTextColor: Colors.red1,
                dayTextColor: theme.text,
                textDisabledColor: theme.text1,
                monthTextColor: theme.text,
                arrowColor: Colors.red1,
              }}
            />
          </View>
        </View>
      </Modal>

      <Modal
        visible={showDeleteModal}
        transparent={true}
        animationType="fade"
        onRequestClose={closeDeleteModal}>
        <View style={styles.deleteModalOverlay}>
          <View style={[styles.deleteModalContainer, { backgroundColor: theme.appBackground3 }]}>
            <View style={styles.deleteModalHeader}>
              <TouchableOpacity style={[styles.deleteModalBackButton, { backgroundColor: theme.appBackground4 }]} onPress={closeDeleteModal}>
                <AppIcons type="Ionicons" name="chevron-back" size={24} color={Colors.red1} />
              </TouchableOpacity>
              <AppText style={[styles.deleteModalTitle, { color: theme.text }]}>
                Delete Recipe?
              </AppText>
              <View style={styles.deleteModalPlaceholder} />
            </View>

            <AppText style={[styles.deleteModalMessage, { color: theme.text1 }]}>
              This recipe will be removed from meal plan {recipeToDelete?.mealType || 'meal'} on {selectedDate ? selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </AppText>

            <TouchableOpacity
              style={styles.confirmDeleteButton}
              onPress={confirmDeleteRecipe}
              disabled={deleteLoadingId !== null}>
              {deleteLoadingId !== null ? (
                <ActivityIndicator size="small" color={Colors.white} />
              ) : (
                <AppText style={styles.confirmDeleteButtonText}>Confirm Delete</AppText>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.red1} />
          <AppText style={[styles.loadingText, { color: theme.text1 }]}>
            Loading recipes...
          </AppText>
        </View>
      ) : Object.keys(groupedData).length === 0 ? (
        <View style={styles.noDataContainer}>
          <AppText style={[styles.noDataText, { color: theme.text }]}>
            No recipes available
          </AppText>
          <AppText style={[styles.noDataSubText, { color: theme.text1 }]}>
            Try selecting a different date or add recipes to your meal plan
          </AppText>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.red1} colors={[Colors.red1]} />
          }>
          {Object.entries(groupedData).map(([mealType, recipes]: any) => {
            const isMealExpanded = expandedMealType === mealType;
            const dateGroups = groupRecipesByDate(recipes);

            const hasExpandedRecipe = expandedRecipeId
              ? recipes.some((item: any) => item.id === expandedRecipeId)
              : false;

            if (expandedRecipeId && !hasExpandedRecipe) {
              return null;
            }

            return (
              <View
                key={mealType}
                style={[
                  styles.mealTypeCard,
                  { backgroundColor: theme.appBackground2 },
                  (isMealExpanded || expandedRecipeId) ? {
                    paddingHorizontal: 10,
                    paddingVertical: 12,
                  } : {
                    paddingVertical: 10,
                  },
                ]}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => expandedRecipeId ? setExpandedRecipeId(null) : toggleMealType(mealType)}
                  style={[
                    styles.mealTypeHeader,
                    (isMealExpanded || expandedRecipeId) ? { paddingHorizontal: 0 } : null
                  ]}>
                  <AppText style={[styles.mealTypeText, { color: theme.text }]}>
                    {mealType}
                  </AppText>
                  {(isMealExpanded || expandedRecipeId) ? (
                    <ArrowUp width={14} height={14} color={Colors.red1} />
                  ) : (
                    <ArrowDown width={14} height={14} color={theme.text1} />
                  )}
                </TouchableOpacity>

                {(isMealExpanded || expandedRecipeId) && Object.entries(dateGroups).map(([dateLabel, dateRecipes]: any) => {
                  if (dateRecipes.length === 0) return null;

                  const recipesToShow = expandedRecipeId
                    ? dateRecipes.filter((recipe: any) => recipe.id === expandedRecipeId)
                    : dateRecipes;

                  if (recipesToShow.length === 0) return null;

                  return (
                    <View key={dateLabel} style={styles.dateGroup}>
                      {!expandedRecipeId && (
                        <AppText style={[styles.dateLabel, { color: theme.text }]}>{dateLabel}</AppText>
                      )}
                      {recipesToShow.map((item: any) =>
                        renderRecipeItem(item, isMealExpanded || !!expandedRecipeId)
                      )}
                    </View>
                  );
                })}
              </View>
            );
          })}

          <View style={styles.backButtonContainer}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={handleBackToRecipeCreator}>
              <AppText style={styles.backButtonText}>Back to Recipe Creator</AppText>
            </TouchableOpacity>
          </View>


        </ScrollView>
      )}
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: {
    fontFamily: Fonts.DrukWideBold,
    fontSize: moderateScale(18),
    textAlign: 'center',
    marginTop: moderateScale(10),
    marginBottom: moderateScale(15),
  },
  subHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: moderateScale(16),
    marginBottom: moderateScale(10),
  },
  subHeaderText: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.SyneBold,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: moderateScale(100),
  },
  loadingText: {
    marginTop: moderateScale(8),
    color: Colors.red1,
    fontSize: moderateScale(12),
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.black18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  calendarContainer: {
    width: '90%',
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  scrollContent: {
    paddingBottom: moderateScale(100),
  },
  mealTypeCard: {
    marginBottom: moderateScale(20),
    borderRadius: 16,
    marginHorizontal: 10,
  },
  mealTypeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: moderateScale(12),
    marginBottom: moderateScale(12),
  },
  mealTypeText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.SyneBold,
  },
  dateGroup: {
    marginBottom: moderateScale(16),
  },
  dateLabel: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.SyneMedium,
    marginBottom: moderateScale(10),
    marginLeft: moderateScale(16),
  },
  recipeItemContainer: {
    marginBottom: moderateScale(12),
    marginHorizontal: moderateScale(16),
  },
  card: {
    borderRadius: 16,
    paddingHorizontal: moderateScale(12),
    paddingTop: moderateScale(12),
    paddingBottom: moderateScale(10),
  },
  cardContentRow: {
    flexDirection: 'row',
  },
  cardLeftContent: {
    flex: 1,
    paddingRight: moderateScale(12),
    gap: 0,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: moderateScale(4),
  },
  recipeName: {
    fontSize: moderateScale(15),
    fontFamily: Fonts.SyneBold,
    flex: 1,
    marginRight: moderateScale(8),
    marginBottom: 0,
    paddingBottom: 0,
  },
  verticalIcons: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 10,
  },
  dateIconsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: moderateScale(8),
  },
  horizontalIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  recipeDate: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.SyneMedium,
    color: Colors.red1,
    marginTop: 0,
    paddingTop: 0,
  },
  dishName: {
    fontSize: moderateScale(15),
    fontFamily: Fonts.SyneBold,
    includeFontPadding: false,
  },
  dateText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.SyneMedium,
    color: Colors.red1,
    includeFontPadding: false,
    marginVertical: moderateScale(5),
  },
  description: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.SyneRegular,
    includeFontPadding: false,
  },
  noDataContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: moderateScale(40),
  },
  noDataText: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
  },
  noDataSubText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.SyneRegular,
    textAlign: 'center',
    marginTop: moderateScale(8),
  },
  ingredientsSection: {
    marginTop: moderateScale(18),
  },
  sectionHeader: {
    fontSize: moderateScale(15),
    fontFamily: Fonts.SyneBold,
    marginBottom: moderateScale(8),
  },
  ingredientsRow: {
    flexDirection: 'row',
    marginTop: moderateScale(6),
  },
  ingredientColumn: {
    flex: 1,
    paddingRight: moderateScale(8),
  },
  ingredientText: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.SyneRegular,
    marginBottom: moderateScale(6),
  },
  cookingSection: {
    marginTop: moderateScale(18),
  },
  stepText: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.SyneRegular,
    marginBottom: moderateScale(8),
  },
  expandedDeleteButton: {
    backgroundColor: Colors.red1,
    width: moderateScale(55),
    height: moderateScale(40),
    borderTopLeftRadius: 14,
    borderBottomLeftRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-end',
    marginTop: moderateScale(16),
    right: -12,
  },
  deleteModalOverlay: {
    flex: 1,
    backgroundColor: Colors.black18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteModalContainer: {
    width: '90%',
    borderRadius: 16,
    padding: moderateScale(20),
    alignItems: 'center',
  },
  deleteModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: moderateScale(15),
  },
  deleteModalBackButton: {
    padding: moderateScale(10),
    borderRadius: 10,
  },
  deleteModalPlaceholder: {
    width: moderateScale(44),
  },
  deleteModalTitle: {
    fontSize: moderateScale(20),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    flex: 1,
  },
  deleteModalMessage: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.SyneRegular,
    textAlign: 'center',
    marginBottom: moderateScale(25),
    paddingHorizontal: moderateScale(10),
  },
  confirmDeleteButton: {
    backgroundColor: Colors.red1,
    paddingVertical: moderateScale(20),
    paddingHorizontal: moderateScale(40),
    borderRadius: 15,
    width: '100%',
    alignItems: 'center',
  },
  confirmDeleteButtonText: {
    color: Colors.white,
    fontSize: moderateScale(16),
    fontFamily: Fonts.SyneBold,
  },
  backButtonContainer: {
    paddingHorizontal: moderateScale(12),
    marginBottom: moderateScale(15),
  },
  backButton: {
    backgroundColor: Colors.red1,
    paddingVertical: moderateScale(14),
    borderRadius: 25,
    alignItems: 'center',
  },
  backButtonText: {
    color: Colors.white,
    fontSize: moderateScale(16),
    fontFamily: Fonts.SyneBold,
  },
  swipeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    borderRadius: 16,
  },
  swipeDeleteButton: {
    position: 'absolute',
    right: 0,
    backgroundColor: Colors.red1,
    width: 80,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderTopRightRadius: 16,
    borderBottomRightRadius: 16,
  },
  swipeAnimatedView: {
    width: '100%',
  },
  recipeItemContainerInsideMealType: {
    marginHorizontal: 0,
  },
  recipeItemContainerExpandedInsideMealType: {
    marginHorizontal: 0,
  },
  descriptionWithMargin: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.SyneRegular,
    includeFontPadding: false,
    marginTop: moderateScale(4),
  },
});
