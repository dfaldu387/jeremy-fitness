import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StyleSheet as RNStyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '@context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { moderateScale } from 'react-native-size-matters';
import { AppButton, AppView } from '@components/shared';
import { Colors, Fonts, screenHeight } from '@styles';
import { CommonHeaderNewsContents } from '@components/custom';
import { ArrowDown } from '@svgs/index';

export default function ManualFoodEntryNutritionDetail() {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const route = useRoute<any>();
  const {
    ingredient,
    totals,
    allData,
    data,
    item } = route.params || {};
  const isTotal = ingredient === null;

  const servingSize = isTotal
    ? `${Math.round(allData?.total_weight_grams || 0)} g`
    : ingredient?.quantity || '-';

  const n = allData?.nutritional_info || {};

  const getAmountFromObj = (obj: any) => {
    if (!obj) return 0;
    return obj.amount_g || obj.amount_mg || obj.amount_mcg || obj.value || obj.amount || 0;
  };

  const getCalories = () => {
    if (!isTotal) {
      return Math.round(ingredient?.calories || 0);
    }
    if (totals?.totalCalories) {
      return totals.totalCalories;
    }
    const caloriesFromNutrition = getAmountFromObj(n?.calories);
    if (caloriesFromNutrition) {
      return Math.round(caloriesFromNutrition);
    }
    return 0;
  };

  const calories = getCalories();

  const nutritionalInfoArray = data?.data?.entries?.[0]?.nutritional_info || data?.entries?.[0]?.nutritional_info || [];
  const entryData = data?.data?.entries?.[0] || data?.entries?.[0] || {};

  const getNutrient = (name: string) => {
    const nutrient = nutritionalInfoArray.find((item: any) => item.nutrient_name === name);
    return nutrient ? { amount: nutrient.amount || 0, daily_value_percent: nutrient.daily_value_percent || 0, unit: nutrient.unit || '' } : { amount: 0, daily_value_percent: 0, unit: '' };
  };

  const displayData = {
    totalFat: getNutrient('total_fat').amount || getAmountFromObj(n?.total_fat) || (isTotal ? 0 : (ingredient?.fat_g || 0)),
    totalFatPercent: getNutrient('total_fat').daily_value_percent || n?.total_fat?.daily_value_percent || 0,
    saturatedFat: getNutrient('saturated_fat').amount || getAmountFromObj(n?.saturated_fat) || 0,
    saturatedFatPercent: getNutrient('saturated_fat').daily_value_percent || n?.saturated_fat?.daily_value_percent || 0,
    transFat: getNutrient('trans_fat').amount || getAmountFromObj(n?.trans_fat) || 0,
    polyunsaturatedFat: getNutrient('polyunsaturated_fat').amount || getAmountFromObj(n?.polyunsaturated_fat) || 0,
    monounsaturatedFat: getNutrient('monounsaturated_fat').amount || getAmountFromObj(n?.monounsaturated_fat) || 0,
    cholesterol: getNutrient('cholesterol').amount || getAmountFromObj(n?.cholesterol) || 0,
    cholesterolPercent: getNutrient('cholesterol').daily_value_percent || n?.cholesterol?.daily_value_percent || 0,
    sodium: getNutrient('sodium').amount || getAmountFromObj(n?.sodium) || 0,
    sodiumPercent: getNutrient('sodium').daily_value_percent || n?.sodium?.daily_value_percent || 0,
    totalCarbs: getNutrient('total_carbohydrates').amount || getAmountFromObj(n?.total_carbohydrates) || (isTotal ? 0 : (ingredient?.carbohydrates_g || 0)),
    totalCarbsPercent: getNutrient('total_carbohydrates').daily_value_percent || n?.total_carbohydrates?.daily_value_percent || 0,
    dietaryFiber: getNutrient('dietary_fiber').amount || getAmountFromObj(n?.dietary_fiber) || 0,
    dietaryFiberPercent: getNutrient('dietary_fiber').daily_value_percent || n?.dietary_fiber?.daily_value_percent || 0,
    sugars: getNutrient('sugars').amount || getAmountFromObj(n?.sugars) || getAmountFromObj(n?.sugar) || 0,
    protein: getNutrient('protein_g').amount || getAmountFromObj(n?.protein_g) || (isTotal ? 0 : (ingredient?.protein_g || 0)),
    proteinPercent: getNutrient('protein_g').daily_value_percent || n?.protein_g?.daily_value_percent || 0,
    vitaminD: getNutrient('vitamin_d').amount || getAmountFromObj(n?.vitamin_d) || 0,
    vitaminDPercent: getNutrient('vitamin_d').daily_value_percent || n?.vitamin_d?.daily_value_percent || 0,
    calcium: getNutrient('calcium').amount || getAmountFromObj(n?.calcium) || 0,
    calciumPercent: getNutrient('calcium').daily_value_percent || n?.calcium?.daily_value_percent || 0,
    iron: getNutrient('iron').amount || getAmountFromObj(n?.iron) || 0,
    ironPercent: getNutrient('iron').daily_value_percent || n?.iron?.daily_value_percent || 0,
    potassium: getNutrient('potassium').amount || getAmountFromObj(n?.potassium) || 0,
    potassiumPercent: getNutrient('potassium').daily_value_percent || n?.potassium?.daily_value_percent || 0,
    vitaminA: getNutrient('vitamin_a').amount || getAmountFromObj(n?.vitamin_a) || 0,
    vitaminAPercent: getNutrient('vitamin_a').daily_value_percent || n?.vitamin_a?.daily_value_percent || 0,
    vitaminC: getNutrient('vitamin_c').amount || getAmountFromObj(n?.vitamin_c) || 0,
    vitaminCPercent: getNutrient('vitamin_c').daily_value_percent || n?.vitamin_c?.daily_value_percent || 0,
    vitaminE: getNutrient('vitamin_e').amount || getAmountFromObj(n?.vitamin_e) || 0,
    vitaminEPercent: getNutrient('vitamin_e').daily_value_percent || n?.vitamin_e?.daily_value_percent || 0,
    vitaminK: getNutrient('vitamin_k').amount || getAmountFromObj(n?.vitamin_k) || 0,
    vitaminKPercent: getNutrient('vitamin_k').daily_value_percent || n?.vitamin_k?.daily_value_percent || 0,
    thiaminB1: getNutrient('thiamin_b1').amount || getAmountFromObj(n?.thiamin_b1) || 0,
    thiaminB1Percent: getNutrient('thiamin_b1').daily_value_percent || n?.thiamin_b1?.daily_value_percent || 0,
    riboflavinB2: getNutrient('riboflavin_b2').amount || getAmountFromObj(n?.riboflavin_b2) || 0,
    riboflavinB2Percent: getNutrient('riboflavin_b2').daily_value_percent || n?.riboflavin_b2?.daily_value_percent || 0,
    niacinB3: getNutrient('niacin_b3').amount || getAmountFromObj(n?.niacin_b3) || 0,
    niacinB3Percent: getNutrient('niacin_b3').daily_value_percent || n?.niacin_b3?.daily_value_percent || 0,
    vitaminB6: getNutrient('vitamin_b6').amount || getAmountFromObj(n?.vitamin_b6) || 0,
    vitaminB6Percent: getNutrient('vitamin_b6').daily_value_percent || n?.vitamin_b6?.daily_value_percent || 0,
    folateB9: getNutrient('folate_b9').amount || getAmountFromObj(n?.folate_b9) || 0,
    folateB9Percent: getNutrient('folate_b9').daily_value_percent || n?.folate_b9?.daily_value_percent || 0,
    vitaminB12: getNutrient('vitamin_b12').amount || getAmountFromObj(n?.vitamin_b12) || 0,
    vitaminB12Percent: getNutrient('vitamin_b12').daily_value_percent || n?.vitamin_b12?.daily_value_percent || 0,
    magnesium: getNutrient('magnesium').amount || getAmountFromObj(n?.magnesium) || 0,
    magnesiumPercent: getNutrient('magnesium').daily_value_percent || n?.magnesium?.daily_value_percent || 0,
    phosphorus: getNutrient('phosphorus').amount || getAmountFromObj(n?.phosphorus) || 0,
    phosphorusPercent: getNutrient('phosphorus').daily_value_percent || n?.phosphorus?.daily_value_percent || 0,
    zinc: getNutrient('zinc').amount || getAmountFromObj(n?.zinc) || 0,
    zincPercent: getNutrient('zinc').daily_value_percent || n?.zinc?.daily_value_percent || 0,
    copper: getNutrient('copper').amount || getAmountFromObj(n?.copper) || 0,
    copperPercent: getNutrient('copper').daily_value_percent || n?.copper?.daily_value_percent || 0,
    manganese: getNutrient('manganese').amount || getAmountFromObj(n?.manganese) || 0,
    manganesePercent: getNutrient('manganese').daily_value_percent || n?.manganese?.daily_value_percent || 0,
    selenium: getNutrient('selenium').amount || getAmountFromObj(n?.selenium) || 0,
    seleniumPercent: getNutrient('selenium').daily_value_percent || n?.selenium?.daily_value_percent || 0,
    addedSugars: getNutrient('added_sugars').amount || getAmountFromObj(n?.added_sugars) || 0,
    addedSugarsPercent: getNutrient('added_sugars').daily_value_percent || n?.added_sugars?.daily_value_percent || 0,
  };

  const apiServingSize = entryData.total_weight_grams ? `${Math.round(entryData.total_weight_grams)} g` : servingSize;
  const apiCalories = getNutrient('calories').amount || calories || getAmountFromObj(n?.calories) || 0;

  const dynamicMacroData = isTotal
    ? totals?.macroData || []
    : [
      {
        id: '1',
        name: 'Carbs',
        grams: `${Math.round(displayData.totalCarbs)}g`,
        percent: `${Math.round(displayData.totalCarbsPercent)}%`,
        kcal: Math.round(displayData.totalCarbs * 4),
        color: Colors.yellowFF7700,
      },
      {
        id: '2',
        name: 'Fat',
        grams: `${Math.round(displayData.totalFat)}g`,
        percent: `${Math.round(displayData.totalFatPercent)}%`,
        kcal: Math.round(displayData.totalFat * 9),
        color: Colors.blue028BD0,
      },
      {
        id: '3',
        name: 'Protein',
        grams: `${Math.round(displayData.protein)}g`,
        percent: `${Math.round(displayData.proteinPercent)}%`,
        kcal: Math.round(displayData.protein * 4),
        color: Colors.blueCD07FF,
      },
    ];

  const vitaminsData = [
    ['Vitamin D', displayData.vitaminD, '', displayData.vitaminDPercent],
    ['Calcium', displayData.calcium, 'mg', displayData.calciumPercent],
    ['Iron', displayData.iron, 'mg', displayData.ironPercent],
    ['Potassium', displayData.potassium, 'mg', displayData.potassiumPercent],
    ['Vitamin A', displayData.vitaminA, 'mcg', displayData.vitaminAPercent],
    ['Vitamin C', displayData.vitaminC, 'mg', displayData.vitaminCPercent],
    ['Vitamin E', displayData.vitaminE, 'mg', displayData.vitaminEPercent],
    ['Vitamin K', displayData.vitaminK, 'mcg', displayData.vitaminKPercent],
    ['Thiamin (B1)', displayData.thiaminB1, 'mg', displayData.thiaminB1Percent],
    ['Riboflavin (B2)', displayData.riboflavinB2, 'mg', displayData.riboflavinB2Percent],
    ['Niacin (B3)', displayData.niacinB3, 'mg', displayData.niacinB3Percent],
    ['Vitamin B6', displayData.vitaminB6, 'mg', displayData.vitaminB6Percent],
    ['Folate (B9)', displayData.folateB9, 'mcg', displayData.folateB9Percent],
    ['Vitamin B12', displayData.vitaminB12, '', displayData.vitaminB12Percent],
    ['Magnesium', displayData.magnesium, 'mg', displayData.magnesiumPercent],
    ['Phosphorus', displayData.phosphorus, 'mg', displayData.phosphorusPercent],
    ['Zinc', displayData.zinc, 'mg', displayData.zincPercent],
    ['Copper', displayData.copper, 'mg', displayData.copperPercent],
    ['Manganese', displayData.manganese, 'mg', displayData.manganesePercent],
    ['Selenium', displayData.selenium, 'mcg', displayData.seleniumPercent],
  ].filter(([_, amount]) => amount > 0);

  const onPressDone = () => {
    navigation.reset({
      index: 0,
      routes: [
        {
          name: 'FoodLog',
          state: {
            routes: [
              { name: '' },
            ],
          },
        },
      ],
    });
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
      <CommonHeaderNewsContents
        type={'foodEntry'}
      />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>

        <View style={[styles.subContainer, { backgroundColor: theme.appBackground3 }]}>
          <TouchableOpacity onPress={() => navigation.goBack()}
            style={[styles.card, { backgroundColor: theme.appBackground4 }]}>
            <View style={styles.cardLeft}>
              <Text style={[styles.foodName, { color: theme.text }]}>
                {item.name}
              </Text>
            </View>

            <View style={styles.right}>
              <Text style={styles.caloriesValue}>
                {item.calories}
                <Text style={styles.kcalText}> kcals</Text>
              </Text>
              <View>
                <ArrowDown width={12} height={12} color={Colors.red1} />
              </View>
            </View>
          </TouchableOpacity>
          <View style={[styles.macroCard, { backgroundColor: theme.appBackground4 }]}>
            <View style={styles.macroContentRow}>
              <View style={styles.circleSection}>
                <View style={[styles.outerCircleContainer, { backgroundColor: theme.appBackground2 }]}>
                  <View style={[styles.segmentArc, {
                    borderTopColor: Colors.blueCD07FF,
                    borderRightColor: Colors.blueCD07FF,
                    transform: [{ rotate: '80deg' }],
                  }]} />
                  <View style={[styles.segmentArc, {
                    borderBottomColor: Colors.yellowFF7700,
                    borderRightColor: Colors.yellowFF7700,
                    transform: [{ rotate: '100deg' }],
                  }]} />
                  <View style={[styles.segmentArc, {
                    borderBottomColor: Colors.blue028BD0,
                    borderLeftColor: Colors.blue028BD0,
                    transform: [{ rotate: '100deg' }],
                  }]} />
                  <View style={[styles.innerCircle, { backgroundColor: theme.appBackground2 }]}>
                    <Text style={[styles.circleText, { color: theme.text }]}>Macronutrients</Text>
                  </View>
                </View>
              </View>

              <View style={styles.infoSection}>
                <View style={styles.caloriesHeaderRow}>
                  <Text style={[styles.caloriesText, { color: theme.text1 }]}>Calories</Text>
                  <Text style={[styles.caloriesNumber, { color: Colors.yellowF6D42E }]}>{Math.round(apiCalories)}</Text>
                </View>

                <FlatList
                  data={dynamicMacroData}
                  keyExtractor={(item) => item.id}
                  contentContainerStyle={styles.flatlistMacroContent}
                  renderItem={({ item }) => (
                    <View style={styles.macroItemRow}>
                      <View style={styles.macroItemLeft}>
                        <View
                          style={[
                            styles.colorIndicator,
                            { backgroundColor: item.color },
                          ]}
                        />
                        <Text style={[styles.macroName, { color: theme.text1 }]}>{item.name}</Text>
                        <Text style={[styles.macroGramsText, { color: theme.text1 }]}>{item.grams}</Text>
                      </View>
                      <View style={styles.macroItemRight}>
                        <Text style={[styles.macroPercentText, { color: theme.text }]}>{item.percent}</Text>
                        <Text style={[styles.macroKcalText, { color: Colors.yellowF6D42E }]}>{item.kcal}</Text>
                      </View>
                    </View>
                  )}
                />
              </View>
            </View>
          </View>

          <View style={[styles.nutritionContainer, { backgroundColor: theme.appBackground }]}>
            <Text style={[styles.title, { color: theme.text, paddingBottom: moderateScale(5) }]}>Nutrition Facts</Text>

            <View style={styles.sectionRow}>
              <Text style={[styles.text, { color: theme.text }]}>Serving Size</Text>
              <Text style={[styles.bold, { color: theme.text }]}>{apiServingSize}</Text>
            </View>

            <View style={styles.dividerThick} />

            <Text style={[styles.amountLabel, { color: theme.text }]}>Amount Per Serving</Text>
            <View style={[styles.calorieRow, { marginVertical: moderateScale(0) }]}>
              <Text style={[styles.calorieLabel, { color: theme.text }]}>Calories</Text>
              <Text style={[styles.calorieValue, { color: theme.text }]}>{Math.round(apiCalories)}</Text>
            </View>

            <View style={[styles.dividerThick, { height: moderateScale(3) }]} />
            <Text style={[styles.dailyValueLabel, { color: theme.text }]}>% Daily Values*</Text>

            <View style={styles.fullRow}>
              <Text style={[styles.bold, { color: theme.text }]}>Total Fat {Math.round(displayData.totalFat)}g</Text>
              <Text style={[styles.bold, { color: theme.text }]}>{Math.round(displayData.totalFatPercent)}%</Text>
            </View>

            <View style={styles.fullSubRow}>
              <Text style={[styles.subText, { color: theme.text1 }]}>Saturated Fat {Math.round(displayData.saturatedFat)}g</Text>
              <Text style={[styles.subText, { color: theme.text1 }]}>{Math.round(displayData.saturatedFatPercent)}%</Text>
            </View>

            <View style={styles.fullSubRow}>
              <Text style={[styles.subText, styles.italic, { color: theme.text1 }]}>Trans Fat {displayData.transFat}</Text>
            </View>

            <View style={styles.fullSubRow}>
              <Text style={[styles.subText, { color: theme.text1 }]}>Polyunsaturated Fat {Math.round(displayData.polyunsaturatedFat)}g</Text>
            </View>

            <View style={styles.fullSubRow}>
              <Text style={[styles.subText, { color: theme.text1 }]}>Monounsaturated Fat {Math.round(displayData.monounsaturatedFat)}g</Text>
            </View>

            <View style={styles.fullRow}>
              <Text style={[styles.bold, { color: theme.text }]}>Cholesterol {Math.round(displayData.cholesterol)}mg</Text>
              <Text style={[styles.bold, { color: theme.text }]}>{Math.round(displayData.cholesterolPercent)}%</Text>
            </View>

            <View style={styles.fullRow}>
              <Text style={[styles.bold, { color: theme.text }]}>Sodium {Math.round(displayData.sodium)}mg</Text>
              <Text style={[styles.bold, { color: theme.text }]}>{Math.round(displayData.sodiumPercent)}%</Text>
            </View>

            <View style={styles.fullRow}>
              <Text style={[styles.bold, { color: theme.text }]}>Total Carbohydrate {Math.round(displayData.totalCarbs)}g</Text>
              <Text style={[styles.bold, { color: theme.text }]}>{Math.round(displayData.totalCarbsPercent)}%</Text>
            </View>

            <View style={styles.fullSubRow}>
              <Text style={[styles.subText, { color: theme.text1 }]}>Dietary Fiber {Math.round(displayData.dietaryFiber)}g</Text>
              <Text style={[styles.subText, { color: theme.text }]}>{Math.round(displayData.dietaryFiberPercent)}%</Text>
            </View>

            <View style={styles.fullSubRow}>
              <Text style={[styles.subText, { color: theme.text1 }]}>Sugars {Math.round(displayData.sugars)}g</Text>
            </View>

            <View style={styles.fullRow}>
              <Text style={[styles.bold, { color: theme.text }]}>Protein {Math.round(displayData.protein)}g</Text>
              <Text style={[styles.bold, { color: theme.text }]}>{Math.round(displayData.proteinPercent)}%</Text>
            </View>

            {displayData.addedSugars > 0 && (
              <View style={styles.fullSubRow}>
                <Text style={[styles.subText, { color: theme.text1 }]}>Added Sugars {Math.round(displayData.addedSugars)}g</Text>
                <Text style={[styles.subText, { color: theme.text1 }]}>{Math.round(displayData.addedSugarsPercent)}%</Text>
              </View>
            )}

            <View style={styles.dividerThick} />
            <View style={styles.vitaminsSection}>
              {vitaminsData.map(([label, amount, unit, percent], idx) => (
                <View key={idx} style={[styles.fullSubRow, styles.vitaminsRow]}>
                  <Text style={[styles.subText, { color: theme.text1 }]}>{label} {Math.round(Number(amount))}{unit}</Text>
                  {Number(percent) > 0 ? <Text style={[styles.subText, { color: theme.text1 }]}>{Math.round(Number(percent))}%</Text> : null}
                </View>
              ))}
            </View>

            <Text style={[styles.footnote, { color: theme.text1 }]}>
              * The % Daily Value (DV) tells you how much a nutrient in a serving of food
              contributes to a daily diet. 2,000 calories a day is used for general
              nutrition advice.
            </Text>
          </View>
        </View>

        <View style={styles.buttonSpace}>
          <AppButton
            title="Done"
            onPress={onPressDone}
            bgColor={Colors.red1}
            textColor={Colors.white}
            style={styles.doneButton}
          />
        </View>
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
    paddingHorizontal: moderateScale(12),
  },
  subContainer: {
    borderRadius: 19,
    marginTop: moderateScale(10),
  },
  scrollContent: {
    paddingBottom: screenHeight * 0.15,
  },
  nutritionContainer: {
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(10),
    margin: moderateScale(10),
    borderRadius: 18,
  },
  title: {
    fontSize: moderateScale(24),
    marginBottom: moderateScale(8),
    fontFamily: Fonts.OutfitSemiBold,
    borderBottomWidth: RNStyleSheet.hairlineWidth,
    borderBottomColor: Colors.gray8,
  },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: moderateScale(4),
  },
  text: {
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
  },
  amountLabel: {
    fontSize: moderateScale(13),
    marginTop: moderateScale(4),
    marginBottom: moderateScale(-10),
    fontFamily: Fonts.OutfitRegular,
  },
  calorieRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginVertical: moderateScale(6),
  },
  calorieLabel: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.OutfitSemiBold,
  },
  calorieValue: {
    fontSize: moderateScale(28),
    fontFamily: Fonts.OutfitBold,
  },
  dailyValueLabel: {
    fontSize: moderateScale(12),
    alignSelf: 'flex-end',
    marginBottom: moderateScale(2),
    fontFamily: Fonts.OutfitSemiBold,
  },
  fullRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: RNStyleSheet.hairlineWidth,
    borderBottomColor: Colors.gray8,
    width: '100%',
    paddingVertical: moderateScale(3),
  },
  fullRowProtein: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    paddingVertical: moderateScale(3),
  },
  fullSubRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: RNStyleSheet.hairlineWidth,
    borderBottomColor: Colors.gray8,
    width: '100%',
    paddingVertical: moderateScale(3),
    paddingLeft: moderateScale(10),
  },
  subText: {
    fontSize: moderateScale(13),
    fontFamily: Fonts.OutfitRegular,
    paddingHorizontal: moderateScale(5),
    paddingLeft: moderateScale(8),
  },
  bold: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(14),
  },
  italic: {
    fontStyle: 'italic',
  },
  dividerThick: {
    height: moderateScale(10),
    marginVertical: moderateScale(4),
    width: '100%',
    backgroundColor: Colors.gray8,
  },
  vitaminsSection: {
    marginTop: moderateScale(6),
  },
  footnote: {
    fontSize: moderateScale(9),
    marginTop: moderateScale(10),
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
    marginTop: moderateScale(12),
  },
  cardLeft: {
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
  caloriesLabel: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(15),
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
    marginHorizontal: moderateScale(10),
    marginTop: moderateScale(8),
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
  buttonSpace: {
    alignItems: 'center',
    paddingTop: moderateScale(10),
  },
  vitaminsRow: {
    paddingLeft: moderateScale(0),
  },
  doneButton: {
    marginHorizontal: moderateScale(12),
  },
});
