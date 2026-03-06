import React, { useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Text,
  Animated,
} from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { AppText, AppIcons } from '@components/shared';
import { moderateScale } from 'react-native-size-matters';
import { Colors, Fonts } from '@styles';
import { useTheme } from '@context/ThemeContext';
import { useNavigation } from '@react-navigation/native';
import { DeleteIcon } from '@svgs/index';
interface MealSectionProps {
  title: string;
  items: any[];
  date: string;
  onDeleteItem?: (item: any) => void;
}

export default function MealSection({ title, items, date, onDeleteItem }: MealSectionProps) {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);

  const handleAddItem = () => {
    navigation.navigate('Food');
  };

  const handleArrowPress = (item: any) => {
    if (expandedItemId === item.id) {
      if (item.rawData) {
        const rawData = item.rawData;

        const allData = {
          dish_name: rawData.dish_name || rawData.food_name,
          total_weight_grams: rawData.total_weight_grams || rawData.quantity || 0,
          water_content_ml: rawData.water_content_ml || 0,
          nutritional_info: rawData.nutritional_info || {},
          ingredients_detected: rawData.ingredients_detected || [],
          grocery_items: rawData.grocery_items || [],
        };

        const displayItem = {
          name: rawData.dish_name || rawData.food_name || item.name,
          calories: item.calories || Math.round(rawData.nutritional_info?.calories?.amount || 0),
        };

        navigation.navigate('ManualFoodEntryNutritionDetail', {
          item: displayItem,
          allData: allData,
          ingredient: null,
          totals: null,
          data: null,
        });
      }
    } else {
      setExpandedItemId(item.id);
    }
  };

  const handleItemPress = (item: any) => {
    if (item.rawData) {
      const rawData = item.rawData;

      const allData = {
        dish_name: rawData.dish_name || rawData.food_name,
        total_weight_grams: rawData.total_weight_grams || rawData.quantity || 0,
        water_content_ml: rawData.water_content_ml || 0,
        nutritional_info: rawData.nutritional_info || {},
        ingredients_detected: rawData.ingredients_detected || [],
        grocery_items: rawData.grocery_items || [],
      };

      const displayItem = {
        name: rawData.dish_name || rawData.food_name || item.name,
        calories: item.calories || Math.round(rawData.nutritional_info?.calories?.amount || 0),
      };

      setExpandedItemId(null);
      navigation.navigate('ManualFoodEntryNutritionDetail', {
        item: displayItem,
        allData: allData,
        ingredient: null,
        totals: null,
        data: null,
      });
    }
  };

  const handleIngredientPress = (item: any, ingredient: any) => {
    if (item.rawData) {
      const rawData = item.rawData;

      const allData = {
        dish_name: rawData.dish_name || rawData.food_name,
        total_weight_grams: rawData.total_weight_grams || rawData.quantity || 0,
        water_content_ml: rawData.water_content_ml || 0,
        nutritional_info: rawData.nutritional_info || {},
        ingredients_detected: rawData.ingredients_detected || [],
        grocery_items: rawData.grocery_items || [],
      };

      const displayItem = {
        name: ingredient.name || 'Ingredient',
        calories: Math.round(ingredient.calories || 0),
      };

      setExpandedItemId(null);
      navigation.navigate('ManualFoodEntryNutritionDetail', {
        item: displayItem,
        allData: allData,
        ingredient: ingredient,
        totals: null,
        data: null,
      });
    }
  };

  const totalCalories = items.reduce((sum: number, item: any) => {
    return sum + parseFloat(item.calories || '0');
  }, 0);

  const swipeableRefs = useRef<{ [key: string]: Swipeable | null }>({});

  const closeSwipeable = (itemId: string) => {
    if (swipeableRefs.current[itemId]) {
      swipeableRefs.current[itemId]?.close();
    }
  };

  const renderRightActions = (
    progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>,
    item: any
  ) => {
    const scale = dragX.interpolate({
      inputRange: [-100, 0],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    });

    return (
      <TouchableOpacity
        style={styles.deleteAction}
        onPress={() => {
          closeSwipeable(item.id);
          onDeleteItem?.(item);
        }}>
        <Animated.View style={[styles.deleteIconContainer, { transform: [{ scale }] }]}>
          <DeleteIcon width={25} height={25} color={Colors.white} />
        </Animated.View>
      </TouchableOpacity>
    );
  };

  const renderFoodItem = (item: any, index: any) => {
    const isExpanded = expandedItemId === item.id;
    const ingredients = item.rawData?.ingredients_detected || [];

    const foodItemContent = (
      <TouchableOpacity
        onPress={() => handleItemPress(item)}
        activeOpacity={0.7}
        style={[styles.foodItemRow, { backgroundColor: theme.appBackground7 }]}>
        <View style={styles.foodItemInfo}>
          <AppText style={[styles.itemText, { color: theme.text }]} numberOfLines={1}>
            {item.name}
            <AppText style={[styles.itemQtyInline, { color: theme.text1 }]}>
              {' '}({item.qty})
            </AppText>
          </AppText>
        </View>
        <View style={styles.foodItemRight}>
          <Text style={[styles.foodItemCalories, { color: theme.yellow }]}>
            {item.calories}
            <Text style={{ fontSize: 10 }}> kcals</Text>
          </Text>
          <TouchableOpacity
            onPress={() => handleArrowPress(item)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <AppIcons
              type="MaterialIcons"
              name={'keyboard-arrow-down'}
              size={24}
              color={Colors.red1}
            />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );

    return (
      <View>
        {!isExpanded && onDeleteItem ? (
          <Swipeable
            ref={(ref) => { swipeableRefs.current[item.id] = ref; }}
            renderRightActions={(progress, dragX) => renderRightActions(progress, dragX, item)}
            overshootRight={false}
            friction={2}>
            {foodItemContent}
          </Swipeable>
        ) : (
          foodItemContent
        )}

        {isExpanded && ingredients.length > 0 && (
          <View style={styles.ingredientsContainer}>
            {ingredients.map((ingredient: any, idx: number) => (
              <TouchableOpacity
                key={idx}
                activeOpacity={0.7}
                onPress={() => handleIngredientPress(item, ingredient)}
                style={[styles.foodItemRow, {
                  marginLeft: moderateScale(16),
                  backgroundColor: theme.appBackground7
                }]}>
                <View style={styles.foodItemInfo}>
                  <AppText style={[styles.itemText, { color: theme.text }]}>
                    {ingredient.name}
                    <AppText style={[styles.itemQtyInline, { color: theme.text1 }]}>
                      {' '}({ingredient.quantity})
                    </AppText>
                  </AppText>
                </View>
                <View style={styles.foodItemRight}>
                  <Text style={[styles.foodItemCalories, { color: theme.yellow }]}>
                    {Math.round(ingredient.calories || 0)}
                    <Text style={{ fontSize: 10 }}> kcals</Text>
                  </Text>
                  <AppIcons
                    type="MaterialIcons"
                    name="keyboard-arrow-down"
                    size={24}
                    color={Colors.red1}
                  />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <AppText style={styles.title}>{title}</AppText>
        <View style={styles.caloriesColumn}>
          <AppText style={styles.caloriesText}>Calories</AppText>
          <AppText style={styles.total}>{totalCalories.toFixed(1)}</AppText>
        </View>
      </View>

      {items.length > 0 ? (
        <FlatList
          data={expandedItemId ? items.filter(item => item.id === expandedItemId) : items}
          renderItem={({ item, index }) => renderFoodItem(item, index)}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
        />
      ) : (
        <View style={[styles.emptyContainer, { backgroundColor: theme.appBackground7 }]}>
          <AppText style={styles.emptyText}>
            No {title.toLowerCase()} data available for {date}.{' '}
            You need to add food items from food entry</AppText>
        </View>
      )}

      <TouchableOpacity
        style={[styles.addButton, { backgroundColor: theme.appBackground9 }]}
        onPress={handleAddItem}>
        <AppText style={[styles.addButtonText, { color: theme.text }]}>Add {title} Item</AppText>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: moderateScale(16),
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  caloriesColumn: {
    alignItems: 'flex-end',
  },
  title: {
    fontFamily: Fonts.OutfitBlack,
    fontSize: moderateScale(20),
  },
  caloriesText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(15),
    color: Colors.gray9,
  },
  total: {
    color: Colors.yellowF6D42E,
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(20),
  },
  qtyText: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(12),
    marginHorizontal: moderateScale(40),
  },
  item: {
    borderRadius: moderateScale(16),
    padding: moderateScale(10),
    marginBottom: moderateScale(8),
    justifyContent: 'center',
  },
  foodItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: moderateScale(14),
    paddingHorizontal: moderateScale(14),
    borderRadius: moderateScale(16),
    marginBottom: moderateScale(8),
  },
  foodItemInfo: {
    flex: 1,
  },
  foodItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(8),
  },
  foodItemCalories: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(13),
  },
  itemText: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(14),
    fontWeight: '700',
  },
  itemQtyInline: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(12),
  },
  foodNameColumn: {
    flex: 1,
    marginRight: moderateScale(8),
  },
  qtySubText: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(11),
    marginTop: moderateScale(2),
  },
  subText: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(12),
    color: Colors.red1,
    fontWeight: '500'
  },
  addButton: {
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: Colors.red1,
    height: moderateScale(48),
    alignItems: 'center',
    justifyContent: 'center'
  },
  addButtonText: {
    color: Colors.white,
    textAlign: 'center',
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(16),
    fontWeight: '600'
  },
  foodItemIcon: {
    width: moderateScale(40),
    height: moderateScale(40),
    resizeMode: 'cover',
    marginRight: moderateScale(8),
    borderRadius: moderateScale(8),
  },
  caloriesCount: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(13),
  },
  emptyContainer: {
    borderRadius: moderateScale(16),
    padding: moderateScale(20),
    marginBottom: moderateScale(8),
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(14),
    color: Colors.gray9,
    textAlign: 'center',
  },
  itemRowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemContentRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  caloriesContainer: {
    width: moderateScale(30),
    alignItems: 'flex-end',
  },
  ingredientsContainer: {
    marginTop: moderateScale(6),
  },
  ingredientRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(12),
    borderRadius: moderateScale(12),
    marginTop: moderateScale(6),
  },
  ingredientInfo: {
    flex: 1,
  },
  ingredientName: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(14),
  },
  ingredientQty: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(12),
  },
  ingredientCalories: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(12),
  },
  ingredientRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(8),
  },
  deleteAction: {
    backgroundColor: Colors.red1,
    justifyContent: 'center',
    alignItems: 'center',
    width: moderateScale(70),
    borderTopLeftRadius: moderateScale(16),
    borderBottomLeftRadius: moderateScale(16),
    marginBottom: moderateScale(8),
  },
  deleteIconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
