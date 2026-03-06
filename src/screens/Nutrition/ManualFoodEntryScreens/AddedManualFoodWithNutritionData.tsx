import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import dayjs from 'dayjs';
import { useTheme } from '@context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { moderateScale } from 'react-native-size-matters';
import { Colors, Fonts, screenHeight } from '@styles';
import { AppButton, AppView, AppImageLoader } from '@components/shared';
import { CommonHeaderNewsContents } from '@components/custom';
import { FOOD_IMAGE_PATH } from '../../../../config';
import { ArrowUp } from '@svgs/index';

export default function AddedManualFoodWithNutritionData() {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();

  const {
    data,
    food_time,
    fromText,
    food_type,
    time,
    selectedFood,
    food_image,
  } = route.params || {};

  let capitalizedFoodType =
    food_type &&
    food_type.charAt(0).toUpperCase() + food_type.slice(1).toLowerCase();

  const foodInfo = useMemo(() => {
    if (data?.dish_name) return data;
    if (data?.data?.dish_name) return data.data;
    if (selectedFood?.dish_name) return selectedFood;
    return {};
  }, [data, selectedFood]);

  const formattedDate = useMemo(() => {
    const dateFromApi = data?.entries?.[0]?.date || data?.data?.entries?.[0]?.date;

    if (dateFromApi) {
      return dayjs(dateFromApi).format('dddd, MMM D, YYYY');
    }

    if (time) {
      const parsedTime = dayjs(time);
      if (parsedTime.isValid()) {
        return parsedTime.format('dddd, MMM D, YYYY');
      }
    }

    return dayjs().format('dddd, MMM D, YYYY');
  }, [data, time]);

  const formattedTime = useMemo(() => {
    if (food_time) {
      if (/^\d{2}:\d{2}(:\d{2})?$/.test(food_time)) {
        const [hours, minutes] = food_time.split(':').map(Number);
        const timeDate = dayjs().hour(hours).minute(minutes);
        return timeDate.format('h:mma').toLowerCase();
      }
      const parsedFoodTime = dayjs(food_time);
      if (parsedFoodTime.isValid()) {
        return parsedFoodTime.format('h:mma').toLowerCase();
      }
    }

    const dateFromApi = data?.entries?.[0]?.date || data?.data?.entries?.[0]?.date;
    if (dateFromApi) {
      return dayjs(dateFromApi).format('h:mma').toLowerCase();
    }

    if (time) {
      const parsedTime = dayjs(time);
      if (parsedTime.isValid()) {
        return parsedTime.format('h:mma').toLowerCase();
      }
    }

    return dayjs().format('h:mma').toLowerCase();
  }, [data, time, food_time]);

  const ingredients = Array.isArray(foodInfo?.ingredients_detected)
    ? foodInfo.ingredients_detected
    : [];

  const totalCalories = Math.round(ingredients.reduce(
    (sum, item) => sum + (item.calories || 0),
    0,
  ));

  const totalCarbs = Math.round(ingredients.reduce(
    (sum, item) => sum + (item.carbohydrates_g || 0),
    0,
  ));

  const totalFat = Math.round(ingredients.reduce(
    (sum, item) => sum + (item.fat_g || 0),
    0,
  ));

  const totalProtein = Math.round(ingredients.reduce(
    (sum, item) => sum + (item.protein_g || 0),
    0,
  ));

  const foodData = [
    {
      name: foodInfo?.dish_name || 'Dish',
      qty: `(${Math.round(foodInfo?.total_weight_grams || 0)}g)`,
      calories: totalCalories,
    },
    ...ingredients.map(item => ({
      name: item?.name ?? 'Unknown',
      qty: `(${item?.quantity ?? ''})`,
      calories: Math.round(item?.calories ?? 0),
      ingredientData: item,
    })),
  ];

  const foodDataItems = ingredients.map(item => ({
    name: item?.name ?? 'Unknown',
    qty: item?.quantity ?? '',
  }));

  const safeGet = (obj, path, fallback = 0) => {
    return (
      path.split('.').reduce((acc, key) => {
        return acc && acc[key] !== undefined ? acc[key] : undefined;
      }, obj) ?? fallback
    );
  };

  const macroData = [
    {
      id: '1',
      name: 'Carbs',
      grams: `${totalCarbs}g`,
      percent: `${Math.round(safeGet(
        foodInfo,
        'nutritional_info.total_carbohydrates.daily_value_percent',
        0,
      ))}%`,
      kcal: Math.round(totalCarbs * 4),
      color: Colors.yellowFF7700,
    },
    {
      id: '2',
      name: 'Fat',
      grams: `${totalFat}g`,
      percent: `${Math.round(safeGet(
        foodInfo,
        'nutritional_info.total_fat.daily_value_percent',
        0,
      ))}%`,
      kcal: Math.round(totalFat * 9),
      color: Colors.blue028BD0,
    },
    {
      id: '3',
      name: 'Protein',
      grams: `${totalProtein}g`,
      percent: `${Math.round(safeGet(
        foodInfo,
        'nutritional_info.protein_g.daily_value_percent',
        0,
      ))}%`,
      kcal: Math.round(totalProtein * 4),
      color: Colors.blueCD07FF,
    },
  ];

  const onPressDone = async () => {
    navigation.reset({
      index: 0,
      routes: [
        { name: 'FoodLog' },
      ],
    });
  };

  const onPressCard = (item: any) => {
    navigation.navigate('ManualFoodEntryNutritionDetail', {
      ingredient: item.ingredientData ?? null,
      totals: {
        totalCalories,
        totalCarbs,
        totalFat,
        totalProtein,
        macroData,
      },
      allData: foodInfo,
      foodType: food_type,
      foodTime: food_time,
      food_image: fromText ? '' : food_image,
      fromText: fromText,
      data,
      item,
    });
  };

  return (
    <AppView
      style={[
        styles.container,
        {
          backgroundColor: theme.homeBg,
          paddingTop: insets.top,
          paddingBottom: screenHeight * 0.03,
        }]}>
      <CommonHeaderNewsContents
        menuIconPressScreen='NutritionDashboard'
        type={'calories'}
      />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={true}
        bounces={true}>
        <View style={[styles.header, { marginTop: insets.top }]}>
          <Text style={[styles.mealTitle, { color: theme.text }]}>
            {capitalizedFoodType}
          </Text>
          <Text style={[styles.mealSubtitle, { color: theme.text }]}>
            {formattedDate} | {formattedTime}
          </Text>
          <Text style={[styles.mealSubtitle, { color: theme.text1 }]}>
            {selectedFood?.dish_name || foodInfo?.dish_name || ''}
          </Text>
        </View>

        <View style={styles.foodImageRow}>
          <View style={[styles.foodImageContainer, food_image && {
            borderColor: theme.listBg
          }]}>
            <AppImageLoader
              source={{
                uri: FOOD_IMAGE_PATH + food_image
              }}
              style={styles.foodImage}
              borderRadius={moderateScale(12)}
              resizeMode="cover"
            />
          </View>
          <View style={[styles.foodTableCardImage, { backgroundColor: theme.appBackground4 }]}>
            <View style={styles.tableHeaderRowImage}>
              <Text
                style={[
                  styles.tableColumnTitleImage,
                  { color: Colors.gray9 }]}>
                Food
              </Text>
              <Text style={[styles.tableColumnTitleImage, { color: Colors.gray9 }]}>
                Qty
              </Text>
            </View>
            <FlatList
              data={foodDataItems}
              keyExtractor={(item, index) => `food-${index}`}
              renderItem={({ item }) => (
                <View style={styles.foodRowImage}>
                  <Text style={[styles.foodNameTableImage, { color: theme.text }]}>
                    {item.name}
                  </Text>
                  <Text style={[styles.foodNameTableImage, { color: theme.text }]}>
                    {item.qty}
                  </Text>
                </View>
              )}
            />
          </View>
        </View>

        <View style={[styles.macroCard, { backgroundColor: theme.appBackground4 }]}>
          <View style={styles.macroContentRow}>
            <View style={styles.circleSection}>
              <View
                style={[styles.outerCircleContainer, { backgroundColor: theme.appBackground2 }]}>
                <View
                  style={[
                    styles.segmentArc,
                    {
                      borderTopColor: Colors.blueCD07FF,
                      borderRightColor: Colors.blueCD07FF,
                      transform: [{ rotate: '80deg' }]
                    }]}
                />
                <View
                  style={[
                    styles.segmentArc,
                    {
                      borderBottomColor: Colors.yellowFF7700,
                      borderRightColor: Colors.yellowFF7700,
                      transform: [{ rotate: '100deg' }],
                    }]} />
                <View
                  style={[
                    styles.segmentArc,
                    {
                      borderBottomColor: Colors.blue028BD0,
                      borderLeftColor: Colors.blue028BD0,
                      transform: [{ rotate: '100deg' }],
                    }]} />
                <View
                  style={[
                    styles.innerCircle,
                    { backgroundColor: theme.appBackground2 }]}>
                  <Text style={[styles.circleText, { color: theme.text }]}>
                    Macronutrients
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.infoSection}>
              <View style={styles.caloriesHeaderRow}>
                <Text style={[styles.caloriesText, { color: theme.text1 }]}>
                  Calories
                </Text>
                <Text
                  style={[
                    styles.caloriesNumber,
                    { color: Colors.yellowF6D42E }]}>
                  {totalCalories}
                </Text>
              </View>

              <FlatList
                data={macroData}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.flatlistMacroContent}
                renderItem={({ item }) => (
                  <View style={styles.macroItemRow}>
                    <View style={styles.macroItemLeft}>
                      <View
                        style={[
                          styles.colorIndicator,
                          { backgroundColor: item.color }]} />
                      <Text style={[styles.macroName, { color: theme.text1 }]}>
                        {item.name}
                      </Text>
                      <Text style={[styles.macroGramsText, { color: theme.text1 }]}>
                        {item.grams}
                      </Text>
                    </View>
                    <View style={styles.macroItemRight}>
                      <Text style={[styles.macroPercentText, { color: theme.text }]}>
                        {item.percent}
                      </Text>
                      <Text style={[styles.macroKcalText, { color: Colors.yellowF6D42E }]}>
                        {item.kcal}
                      </Text>
                    </View>
                  </View>
                )}
              />
            </View>
          </View>
        </View>

        <View style={styles.foodDataList}>
          {foodData.map((item, index) => (
            <TouchableOpacity
              key={`item-${index}`}
              onPress={() => onPressCard(item)}
              style={[
                styles.card,
                { backgroundColor: theme.listBg },
                index === 0 && {
                  marginLeft: moderateScale(0),
                },
              ]}>
              <View style={styles.left}>
                <Text style={[styles.foodName, { color: theme.text }]}>
                  {`${item.name}  `}
                  <Text style={[styles.qty, { color: theme.homeTitle }]}>
                    {item.qty}
                  </Text>
                </Text>
              </View>

              <View style={styles.right}>
                <Text style={styles.caloriesValue}>
                  {item.calories}
                  <Text style={styles.kcalText}> kcals</Text>
                </Text>
                <ArrowUp width={12} height={12} color={Colors.red1} />
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <View style={styles.buttonSpace}>
        <AppButton
          title="Done"
          onPress={onPressDone}
          bgColor={Colors.red1}
          textColor={Colors.white}
          style={styles.doneButton}
        />
      </View>
    </AppView >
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
    paddingHorizontal: moderateScale(10),
    paddingBottom: moderateScale(30)
  },
  header: {
    alignItems: 'center',
    marginBottom: moderateScale(25),
  },
  mealTitle: {
    fontSize: moderateScale(20),
    marginBottom: moderateScale(4),
    fontFamily: Fonts.SyneBold,
  },
  mealSubtitle: {
    fontSize: moderateScale(20),
    marginBottom: moderateScale(2),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center'
  },
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(16),
    borderRadius: moderateScale(12),
    marginVertical: moderateScale(3),
    marginHorizontal: moderateScale(8),
  },
  left: {
    flex: 1,
  },
  foodName: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitSemiBold,
  },
  qty: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(12),
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(10),
  },
  caloriesValue: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(13),
    minWidth: moderateScale(55),
    textAlign: 'center',
    color: Colors.yellowF6D42E,
  },
  kcalText: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(8),
    color: Colors.yellowF6D42E,
  },
  macroCard: {
    borderRadius: moderateScale(16),
    padding: moderateScale(14),
    alignItems: 'center',
    shadowColor: Colors.black,
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  macroContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    width: '100%',
  },
  circleSection: {
    width: moderateScale(110),
    height: moderateScale(110),
    justifyContent: 'center',
    alignItems: 'center',
  },
  outerCircleContainer: {
    width: moderateScale(110),
    height: moderateScale(110),
    borderRadius: moderateScale(55),
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  segmentArc: {
    position: 'absolute',
    width: moderateScale(110),
    height: moderateScale(110),
    borderRadius: moderateScale(55),
    borderWidth: moderateScale(9),
    borderColor: 'transparent',
  },
  innerCircle: {
    width: moderateScale(70),
    height: moderateScale(70),
    borderRadius: moderateScale(35),
    justifyContent: 'center',
    alignItems: 'center',
  },
  circleText: {
    fontSize: moderateScale(10),
    fontFamily: Fonts.OutfitBold,
    textAlign: 'center',
  },
  infoSection: {
    flex: 1,
    paddingLeft: moderateScale(12),
    justifyContent: 'center',
  },
  caloriesHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: moderateScale(6),
  },
  caloriesText: {
    fontSize: moderateScale(15),
    fontFamily: Fonts.OutfitSemiBold,
  },
  caloriesNumber: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.OutfitBold,
  },
  macroItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: moderateScale(3),
  },
  macroItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorIndicator: {
    width: moderateScale(6),
    height: moderateScale(14),
    borderRadius: moderateScale(4),
    marginRight: moderateScale(6),
    marginBottom: moderateScale(5),
  },
  macroName: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitMedium,
    width: moderateScale(55),
  },
  macroGramsText: {
    fontSize: moderateScale(10),
    fontFamily: Fonts.OutfitRegular,
  },
  macroItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(8),
  },
  macroPercentText: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitSemiBold,
    width: moderateScale(30),
    textAlign: 'right',
  },
  macroKcalText: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitSemiBold,
    width: moderateScale(40),
    textAlign: 'right',
  },
  flatlistMacroContent: {
    paddingVertical: moderateScale(5),
  },
  foodDataList: {
    overflow: 'hidden',
    marginTop: moderateScale(28),
    borderRadius: moderateScale(19),
  },
  buttonSpace: {
    alignItems: 'center',
    paddingHorizontal: moderateScale(15),
    paddingBottom: moderateScale(70),
  },
  foodImageRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: moderateScale(28),
  },
  foodImageContainer: {
    width: '38%',
    aspectRatio: 1,
    borderRadius: moderateScale(12),
    borderWidth: 5,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  foodTableCardImage: {
    width: '60%',
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(8),
    paddingHorizontal: moderateScale(12),
    justifyContent: 'center',
    shadowColor: Colors.black,
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 2,
  },
  foodTableCard: {
    borderRadius: moderateScale(19),
    paddingVertical: moderateScale(14),
    paddingHorizontal: moderateScale(18),
    marginBottom: moderateScale(28),
    marginHorizontal: moderateScale(65),
  },
  tableHeaderRowImage: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: moderateScale(6),
  },
  tableHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: moderateScale(10),
  },
  tableColumnTitleImage: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.OutfitSemiBold,
  },
  foodRowImage: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: moderateScale(6),
  },
  foodNameTableImage: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.OutfitMedium,
  },
  tableColumnTitle: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitSemiBold,
  },
  foodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: moderateScale(4),
  },
  foodNameTable: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.OutfitSemiBold,
  },
  foodImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
    borderRadius: 12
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
  doneButton: {
    marginHorizontal: moderateScale(15),
  },
});
