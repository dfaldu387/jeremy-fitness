import React, { useCallback, useState } from 'react';
import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import { AppIcons, AppText, AppView, ListFooterLoader } from '@components/shared';
import { useTheme } from '@context/ThemeContext';
import { Colors, Fonts } from '@styles';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Share,
  RefreshControl,
  Alert,
  Modal,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect, CommonActions } from '@react-navigation/native';
import { formatDateTime, getShareText } from '../../../function';
import { moderateScale } from 'react-native-size-matters';
import { useGenerateRecipe } from '@customHooks';
import { ArrowDown, ArrowUp, CalendarIcon, ShareIcon } from '@svgs/index';

export default function RecipeListCreator() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const [favoriteLoadingId, setFavoriteLoadingId] = useState<number | null>(null);
  const [deleteLoadingId, setDeleteLoadingId] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedRecipeId, setExpandedRecipeId] = useState<number | null>(null);
  const [expandedTypes, setExpandedTypes] = useState<string[]>([]);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [recipeToDelete, setRecipeToDelete] = useState<any>(null);

  const { history, loading, toggleFavorite, fetchRecipeHistory, deleteRecipe } = useGenerateRecipe();
  const limit = 10;

  useFocusEffect(
    useCallback(() => {
      loadRecipes();
    }, [])
  );

  const loadRecipes = (date?: string) => {
    fetchRecipeHistory(limit, 0, date)
      .catch(err => console.log('Fetch recipe history error:', err));
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchRecipeHistory(limit, 0, selectedDate || undefined)
      .catch(err => console.log('Refresh recipe history error:', err))
      .finally(() => setRefreshing(false));
  };

  const handleToggleFavorite = async (recipe: any) => {
    if (!recipe?.id) return;

    setFavoriteLoadingId(recipe.id);
    try {
      await toggleFavorite(recipe.id);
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

  const handleShareRecipe = async (recipe: any) => {
    try {
      const message = getShareText(recipe);
      const result = await Share.share({ message });
      if (result.action === Share.sharedAction) {
        console.log("Shared successfully");
      }
    } catch (error: any) {
      Alert.alert("Share Failed", error?.message || "Unable to share recipe.");
    }
  };

  const handleOpenMealPlanner = (recipe: any) => {
    navigation.navigate('RecipeCalendarScreen', { recipe });
  };

  const handleDeleteRecipe = (recipe: any) => {
    if (!recipe?.id) return;
    setRecipeToDelete(recipe);
    setShowDeleteModal(true);
  };

  const confirmDeleteRecipe = async () => {
    if (!recipeToDelete?.id) return;

    setDeleteLoadingId(recipeToDelete.id);
    try {
      await deleteRecipe(recipeToDelete.id);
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

  const toggleRecipeExpand = (id: number) => {
    setExpandedRecipeId(prev => (prev === id ? null : id));
  };

  const toggleTypeExpand = (type: string) => {
    setExpandedTypes(prev =>
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const allRecipes = history?.data?.recipes || [];

  const handleDateSelect = (day: any) => {
    setSelectedDate(day.dateString);
    setShowDatePicker(false);
    loadRecipes(day.dateString);
  };

  const groupRecipesByType = (recipeList: any[]) => {
    const groups: { [key: string]: any[] } = {};

    recipeList.forEach((recipe: any) => {
      const type = recipe.recipe_type
        ? recipe.recipe_type.charAt(0).toUpperCase() + recipe.recipe_type.slice(1).toLowerCase()
        : 'Other';

      if (!groups[type]) {
        groups[type] = [];
      }
      groups[type].push(recipe);
    });

    return groups;
  };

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
      const recipeDate = new Date(recipe.created_date || recipe.date);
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

  const parseRecipeData = (item: any) => {
    const ingredients = typeof item?.ingredients === 'string'
      ? JSON.parse(item.ingredients)
      : item?.ingredients || [];
    const steps = typeof item?.cooking_steps_instructions === 'string'
      ? JSON.parse(item.cooking_steps_instructions)
      : item?.cooking_steps_instructions || [];
    const nutrition = typeof item?.nutrition_facts === 'string'
      ? JSON.parse(item.nutrition_facts)
      : item?.nutrition_facts || {};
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

  const handleBackToRecipeCreator = () => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'RecipeCreatorScreen' }],
      })
    );
  };

  const renderRecipeCard = (item: any, isExpanded: boolean, isInsideExpandedType: boolean = false) => {
    const { ingredients, steps } = parseRecipeData(item);
    const formattedIngredients = formatIngredients(ingredients);

    if (!isExpanded) {
      return (
        <View key={item.id} style={[styles.recipeItemContainer,
        isInsideExpandedType && { marginHorizontal: 2 }
        ]}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => toggleRecipeExpand(item.id)}
            style={[styles.card, { backgroundColor: theme.appBackground3 }]}>
            <View style={styles.cardContentRow}>
              <View style={styles.cardLeftContent}>
                <AppText numberOfLines={1} style={[styles.dishName, { color: theme.text }]}>
                  {item.dish_name}
                </AppText>
                <AppText style={styles.dateText}>
                  {formatDateTime(item.created_date)}
                </AppText>
                <AppText numberOfLines={3} style={[styles.description, { color: theme.text1, marginTop: 2 }]}>
                  {item.description || "No description available"}
                </AppText>
              </View>

              <View style={styles.verticalIcons}>
                <TouchableOpacity onPress={() => toggleRecipeExpand(item.id)}>
                  <ArrowDown width={14} height={14} color={theme.text1} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleToggleFavorite(item)}>
                  {favoriteLoadingId === item.id ? (
                    <ActivityIndicator size="small" color={Colors.red1} />
                  ) : (
                    <AppIcons type="FontAwesome" name="heart" size={18} color={item.is_favorite ? Colors.red1 : theme.text1} />
                  )}
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleShareRecipe(item)}>
                  <ShareIcon width={18} height={18} fill={theme.text1} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleOpenMealPlanner(item)}>
                  <CalendarIcon width={20} height={20} fill={theme.text1} />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={styles.viewRecipeButton}
              onPress={() => toggleRecipeExpand(item.id)}
              activeOpacity={0.7}>
              <AppText style={styles.viewRecipeButtonText}>View Recipe</AppText>
              <ArrowDown width={12} height={12} color={Colors.red1} />
            </TouchableOpacity>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View key={item.id} style={[styles.recipeItemContainer, isInsideExpandedType && { marginHorizontal: 0 }]}>
        <View style={[styles.card, { backgroundColor: theme.appBackground3 }]}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => toggleRecipeExpand(item.id)}
            style={styles.cardHeader}>
            <AppText numberOfLines={1} style={[styles.recipeName, { color: theme.text }]}>
              {item.dish_name}
            </AppText>
            <ArrowUp width={14} height={14} color={Colors.red1} />
          </TouchableOpacity>

          <View style={styles.dateIconsRow}>
            <AppText style={styles.recipeDate}>{formatDateTime(item.created_date)}</AppText>
            <View style={styles.horizontalIcons}>
              <TouchableOpacity onPress={() => handleToggleFavorite(item)}>
                {favoriteLoadingId === item.id ? (
                  <ActivityIndicator size="small" color={Colors.red1} />
                ) : (
                  <AppIcons type="FontAwesome" name="heart" size={18} color={item.is_favorite ? Colors.red1 : theme.text1} />
                )}
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleShareRecipe(item)}>
                <ShareIcon width={18} height={18} fill={theme.text1} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleOpenMealPlanner(item)}>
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
          style={styles.deleteButton}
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

  const renderTypeSection = (type: string, typeRecipes: any[]) => {
    const dateGroups = groupRecipesByDate(typeRecipes);
    const isTypeExpanded = expandedTypes.includes(type);

    const hasExpandedRecipe = expandedRecipeId
      ? typeRecipes.some((recipe: any) => recipe.id === expandedRecipeId)
      : false;

    if (expandedRecipeId && !hasExpandedRecipe) {
      return null;
    }

    return (
      <View
        key={type}
        style={[
          styles.typeSection,

          !isTypeExpanded && !expandedRecipeId ? {
            backgroundColor: theme.appBackground2,
            borderRadius: 16,
            marginHorizontal: 10,
            paddingVertical: 10,
          } : null,

          (isTypeExpanded || expandedRecipeId) ? {
            backgroundColor: theme.appBackground2,
            borderRadius: 16,
            marginHorizontal: 5,
            paddingHorizontal: 10,
            paddingVertical: 12,
          } : null,
        ]}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => expandedRecipeId ? setExpandedRecipeId(null) : toggleTypeExpand(type)}
          style={[
            styles.typeHeader,
            (isTypeExpanded || expandedRecipeId) ? { paddingHorizontal: 0 } : null
          ]}>
          <AppText style={[styles.typeTitle, { color: theme.text }]}>{type}</AppText>
          {(isTypeExpanded || expandedRecipeId) ? (
            <ArrowUp width={14} height={14} color={Colors.red1} />
          ) : (
            <ArrowDown width={14} height={14} color={theme.text1} />
          )}
        </TouchableOpacity>

        {(isTypeExpanded || expandedRecipeId) && Object.entries(dateGroups).map(([dateLabel, dateRecipes]) => {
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
              {recipesToShow.map((recipe: any) =>
                renderRecipeCard(recipe, expandedRecipeId === recipe.id, isTypeExpanded || !!expandedRecipeId)
              )}
            </View>
          );
        })}
      </View>
    );
  };

  const renderContent = () => {
    if (loading) {
      return (
        <View style={styles.loadingContainer}>
          <ListFooterLoader size="large" />
          <AppText style={styles.footerText}>Loading recipes...</AppText>
        </View>
      );
    }

    if (allRecipes.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <AppText style={[styles.emptyText, { color: theme.text }]}>
            {selectedDate ? 'No recipes for this date' : 'No recipes found!'}
          </AppText>
          <AppText style={[styles.emptySubText, { color: theme.text1 }]}>
            {selectedDate ? 'Try selecting a different date' : 'Create your first recipe to see it here'}
          </AppText>
        </View>
      );
    }

    const typeGroups = groupRecipesByType(allRecipes);

    return (
      <>
        {Object.entries(typeGroups).map(([type, typeRecipes]) =>
          renderTypeSection(type, typeRecipes)
        )}
      </>
    );
  };

  return (
    <AppView style={[styles.container, {
      backgroundColor: theme.homeBg,
      paddingTop: insets.top,
    }]}>
      <CommonHeaderNewsContents menuIconPressScreen="NutritionDashboard" type="recipe" />
      <AppText style={styles.title}>Recipe Creator</AppText>

      <View style={styles.subHeader}>
        <AppText style={[styles.subHeaderText, { color: theme.text }]}>Recipes</AppText>
        <TouchableOpacity onPress={() => setShowDatePicker(true)}>
          <CalendarIcon width={20} height={20} fill={theme.text} />
        </TouchableOpacity>
      </View>

      <Modal
        visible={showDatePicker}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowDatePicker(false)}>
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={() => setShowDatePicker(false)}
          />
          <View style={[styles.calendarContainer, { backgroundColor: theme.appBackground3 }]}>
            <Calendar
              current={selectedDate || new Date().toISOString().split('T')[0]}
              onDayPress={handleDateSelect}
              markedDates={{
                ...(selectedDate && {
                  [selectedDate]: {
                    selected: true,
                    selectedColor: Colors.red1,
                  },
                }),
              }}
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
              You will no longer be able to view this recipe if delete.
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

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[Colors.red1]}
            tintColor={Colors.red1}
          />
        }>
        {renderContent()}

        <View style={styles.footerNote}>
          <AppText style={[styles.footerNoteText, { color: theme.text1 }]}>
            Recipes from Recipe Creator will be available to view, favorite, share, and add to calendar for 30 days after creation. After this time period they will permanently be removed from the list of created recipes.
          </AppText>
        </View>


        <View style={styles.bottomButtonContainer}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => handleBackToRecipeCreator()}>
            <AppText style={styles.backButtonText}>Back to Recipe Creator</AppText>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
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
  scrollContent: {
    paddingBottom: moderateScale(100),
  },
  typeSection: {
    marginBottom: moderateScale(20),
  },
  typeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: moderateScale(12),
    marginBottom: moderateScale(12),
  },
  typeTitle: {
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
  description: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.SyneRegular,
    includeFontPadding: false,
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
  deleteButton: {
    backgroundColor: Colors.red1,
    width: moderateScale(55),
    height: moderateScale(40),
    borderTopLeftRadius: 14,
    borderBottomLeftRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-end',
    marginTop: moderateScale(16),
    right: -10,
  },
  footerNote: {
    paddingVertical: moderateScale(20),
    paddingHorizontal: moderateScale(10),
  },
  footerNoteText: {
    fontSize: moderateScale(11),
    fontFamily: Fonts.SyneRegular,
    textAlign: 'left',
  },
  bottomButtonContainer: {
    paddingHorizontal: moderateScale(16),
    paddingBottom: moderateScale(30),
    paddingTop: moderateScale(10),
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
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: moderateScale(100),
  },
  footerText: {
    marginTop: moderateScale(8),
    color: Colors.red1,
    fontSize: moderateScale(12)
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: moderateScale(40)
  },
  emptyText: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center'
  },
  emptySubText: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.SyneRegular,
    textAlign: 'center',
    marginTop: moderateScale(8)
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
  viewRecipeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Colors.red1,
    borderRadius: moderateScale(20),
    paddingVertical: moderateScale(8),
    paddingHorizontal: moderateScale(16),
    marginTop: moderateScale(12),
    alignSelf: 'flex-start',
    gap: moderateScale(6),
  },
  viewRecipeButtonText: {
    fontFamily: Fonts.SyneMedium,
    fontSize: moderateScale(13),
    color: Colors.red1,
  },
});
