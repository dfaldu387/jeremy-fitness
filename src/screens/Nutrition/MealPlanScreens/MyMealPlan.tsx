import { useTheme } from '@context/ThemeContext';
import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Text,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Fonts } from '@styles';
import { AppButton, AppLoader, AppText, AppView } from '@components/shared';
import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import { moderateScale } from 'react-native-size-matters';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useMealPlanning } from '@customHooks';

export default function MyMealPlan() {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const route = useRoute<any>();
  const [selectedTab, setSelectedTab] = useState(1);
  const { isSummary, aiMealPlan, plannerInfo } = route.params || {};
  const data = aiMealPlan?.mealPlanner || {};

  const { loading, saveMealSchedule, fetchMealSchedule } = useMealPlanning();

  const handleSaveMealSchedule = async () => {
    const date = aiMealPlan?.mealPlanner?.meta?.date || new Date().toISOString().split("T")[0];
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
      const scheduleData = await fetchMealSchedule(date);

      if (scheduleData) {
        navigation.navigate("MealPlanOverview", {
          scheduleData,
          isSummary,
          aiMealPlan,
          plannerInfo,
        });
      }
    }
  };

  return (
    <AppView style={[styles.container, { paddingTop: insets.top }]}>
      <SafeAreaView
        style={[
          styles.container,
          { backgroundColor: theme.appBackground1, paddingTop: insets.top },
        ]}>
        <CommonHeaderNewsContents
          menuIconPressScreen='NutritionDashboard'
          type={'calories'} />
        <AppText style={styles.title}>Meal Planner</AppText>

        <View
          style={[
            styles.tabContainer,
            { backgroundColor: theme.appBackground3 }]}>
          <TouchableOpacity
            style={[styles.tab, selectedTab === 0 && styles.activeTab]}
            onPress={() => setSelectedTab(0)}>
            <AppText style={[styles.tabText, { color: theme.text }]}>
              Meal Calendar
            </AppText>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, selectedTab === 1 && styles.activeTab]}
            onPress={() => setSelectedTab(1)}>
            <AppText style={[styles.tabText, { color: theme.text }]}>
              Meal Planner
            </AppText>
          </TouchableOpacity>
        </View>

        {selectedTab === 0 ? (
          <View style={styles.tabContent}>
            <AppText style={[styles.placeholderText, { color: theme.text }]}>
              Need to change logic here to show calendar view
            </AppText>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.tabContent}>
            <View style={styles.contentContainer}>
              <AppText style={[styles.heading, { color: theme.text }]}>
                {data.goalSection?.title}
              </AppText>
              <AppText style={[styles.paragraph, { color: theme.text1 }]}>
                {data.goalSection?.description}
              </AppText>

              <AppText style={[styles.heading, { color: theme.text }]}>
                {data.dailyCalories?.title}
              </AppText>
              <AppText style={[styles.paragraph, { color: theme.text1 }]}>
                <Text style={[styles.bold, { color: theme.text }]}>Target:</Text> {data.dailyCalories?.target} Calories
                Per Day
              </AppText>
              {Object.entries(data.dailyCalories?.breakdown || {}).map(([key, value]) => (
                <View style={styles.bulletItem} key={key}>
                  <Text style={[styles.bullet, { color: theme.text }]}>{'\u2022'}</Text>
                  <AppText style={[styles.bulletText, { color: theme.text1 }]}>
                    <Text style={[styles.bold, { color: theme.text }]}>{key}: </Text>
                    {value}
                    {key === 'carbs' ? data.dailyCalories?.note : ''}
                  </AppText>
                </View>
              ))}

              <AppText style={[styles.heading, { color: theme.text }]}>
                {data.fitnessSection?.title}
              </AppText>
              <AppText style={[styles.paragraph, { color: theme.text1 }]}>
                {data.fitnessSection?.recommended}
              </AppText>
              <AppText style={[styles.subHeading, { color: theme.text }]}>Weekly Fitness Plan</AppText>

              {data.fitnessSection?.weeklyFitnessPlan?.map((item, index) => {
                let line = "";
                if (typeof item === "object" && item !== null) {
                  const day = item.day || "";
                  const workout = item.workout || "";
                  const intensity = item.intensity ? ` (${item.intensity})` : "";

                  line = `${day}: ${workout}${intensity}`;
                }

                else {
                  line = item;
                }

                return (
                  <View style={styles.bulletItem} key={index}>
                    <Text style={[styles.bullet, { color: theme.text }]}>{'\u2022'}</Text>
                    <AppText style={[styles.bulletText, { color: theme.text1 }]}>
                      {line}
                    </AppText>
                  </View>
                );
              })}

              <AppText style={[styles.heading, { color: theme.text }]}>
                {data.mealPlanOverview?.title}
              </AppText>
              <AppText style={[styles.subHeading, { color: theme.text }]}>This Plan Emphasizes:</AppText>

              {data.mealPlanOverview?.emphasizes?.map((point, i) => (
                <AppText key={i} style={styles.greenPoint}>{point}</AppText>
              ))}

              <AppText style={[styles.subHeadingWithMargin, { color: theme.text }]}>
                Avoids:
              </AppText>
              {data.mealPlanOverview?.avoids?.map((point, i) => (
                <AppText key={i} style={styles.redPoint}>{point}</AppText>
              ))}
              <AppText style={[styles.heading, { color: theme.text }]}>
                {data?.dailyFlow?.title}
              </AppText>

              <View style={styles.tableRow}>
                <AppText style={[styles.tableHeaderText, styles.tableHeaderTime, { color: theme.text1 }]}>
                  Time
                </AppText>
                <AppText style={[styles.tableHeaderText, styles.tableHeaderMeal, { color: theme.text1 }]}>
                  Meal
                </AppText>
                <AppText style={[styles.tableHeaderText, styles.tableHeaderExample, { color: theme.text1 }]}>
                  Example
                </AppText>
              </View>
              <View style={styles.rowDivider} />

              {data.dailyFlow?.schedule?.map((row, idx) => (
                <View key={idx}>
                  <View style={styles.tableRow}>
                    <AppText style={[styles.tableCellText, styles.tableCellTime, { color: theme.text1 }]}>
                      {row.time}
                    </AppText>
                    <AppText style={[styles.tableCellText, styles.tableCellMeal, { color: theme.text1 }]}>
                      {row.meal}
                    </AppText>
                    <AppText style={[styles.tableCellText, styles.tableCellExample, { color: theme.text1 }]}>
                      {row.example}
                    </AppText>
                  </View>
                  <View style={styles.rowDivider} />
                </View>
              ))}

              <AppButton
                title="Accept and get started!"
                onPress={handleSaveMealSchedule}
                bgColor={Colors.red1}
                textColor={theme.text}
                style={styles.acceptButton}
              />
              <AppButton
                title="Make changes and recreate"
                onPress={() => { navigation.goBack(); }}
                bgColor={Colors.disabledGray}
              />
              <AppText style={[styles.bottomText, { color: theme.level5 }]}>
                you will be able to make changes later if desired.
              </AppText>
            </View>
          </ScrollView>
        )}
        <AppLoader visible={loading} />
      </SafeAreaView>
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: moderateScale(12),
    borderRadius: moderateScale(12),
    marginVertical: moderateScale(12),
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
  tabContent: {
    flexGrow: 1,
    padding: 16,
  },
  title: {
    fontSize: moderateScale(18),
    textAlign: 'center',
    marginVertical: moderateScale(24),
    fontFamily: Fonts.OutfitBlack,
  },
  heading: {
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(16),
    marginTop: 24,
    marginBottom: 6,
    marginLeft: 10,
  },

  subHeading: {
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(13),
    marginTop: 12,
    marginLeft: 20,
  },

  paragraph: {
    fontSize: moderateScale(12),
    fontFamily: Fonts.SyneRegular,
    marginLeft: 20,
    marginRight: 16,
    lineHeight: 20,
  },

  bold: {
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
    color: Colors.white,
  },

  rowDivider: {
    height: 1,
    backgroundColor: Colors.inputBgGray,
    marginHorizontal: 10,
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
  contentContainer: {
    gap: 10,
    paddingBottom: 80,
  },
  subHeadingWithMargin: {
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(13),
    marginTop: 16,
    marginLeft: 20,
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
  acceptButton: {
    marginTop: 24,
  },
  bottomText: {
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 20,
  },
  placeholderText: {
  },
});
