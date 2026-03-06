import React, { useState, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppButton, AppLoader, AppText, AppView } from '@components/shared';
import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import { Colors, Fonts } from '@styles';
import { Calendar } from 'react-native-calendars';
import { useNavigation } from '@react-navigation/native';
import { moderateScale } from 'react-native-size-matters';
import dayjs from 'dayjs';
import { useMealPlanning } from '@customHooks';
import { ArrowDown, ArrowUp } from '@svgs/index';

export default function MealPlanOverview() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const [selectedTab, setSelectedTab] = useState(1);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [markedDates, setMarkedDates] = useState<any>({});

  const { loading: isLoading, mealSchedule: mealScheduleData, fetchMealSchedule } = useMealPlanning();

  useEffect(() => {
    const todayDate = dayjs().format('YYYY-MM-DD');
    fetchMealSchedule(todayDate);
    setMarkedDates({
      [todayDate]: {
        marked: true,
        dotColor: Colors.red1,
        selected: true,
        selectedColor: Colors.red1,
      },
    });
  }, []);

  const mealOrder = ['Breakfast', 'Snack', 'Lunch', 'Snack', 'Dinner', 'Evening Snack'];

  const hasData = mealScheduleData &&
    typeof mealScheduleData === 'object' &&
    Object.keys(mealScheduleData).length > 0;

  const formattedMeals = hasData
    ? Object.entries(mealScheduleData)
      .sort(([a], [b]) => {
        const orderA = mealOrder.indexOf(a) !== -1 ? mealOrder.indexOf(a) : 999;
        const orderB = mealOrder.indexOf(b) !== -1 ? mealOrder.indexOf(b) : 999;
        return orderA - orderB;
      })
      .flatMap(([mealType, meals]: [string, any]) =>
        Array.isArray(meals) ? meals.map((item: any) => {
          const groceryList = item.groceries
            ?.map((g: any) => `${g.item} (${g.quantity})`)
            .join(', ') || '';
          return {
            id: item.id,
            section: item.meal || mealType,
            time: item.time || '',
            example: item.example || 'No details',
            description: `${item.time ? item.time + ' - ' : ''}${item.example || 'No details'}`,
            groceries: groceryList,
          };
        }) : []
      )
    : [];

  const toggleExpand = (index: number) => {
    setExpandedIndex(prev => (prev === index ? null : index));
  };

  return (
    <AppView style={[styles.container, { paddingTop: insets.top }]}>
      <CommonHeaderNewsContents
        menuIconPressScreen='NutritionDashboard' type={'calories'} />
      <AppText style={[styles.title, { color: theme.text }]}>
        Meal Plan Options
      </AppText>

      <View style={[styles.tabContainer, { backgroundColor: theme.appBackground3 }]}>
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
        <Calendar
          style={[styles.calendar, { backgroundColor: theme.appBackground3 }]}
          theme={{
            backgroundColor: theme.appBackground1,
            calendarBackground: theme.appBackground3,
            dayTextColor: theme.text,
            todayTextColor: Colors.red1,
            selectedDayBackgroundColor: Colors.red1,
            arrowColor: Colors.red1,
            textDayFontFamily: Fonts.OutfitRegular,
            textMonthFontFamily: Fonts.OutfitSemiBold,
            textDayHeaderFontFamily: Fonts.OutfitBold,
          }}
          markedDates={{
            ...markedDates,
            [selectedDate]: {
              ...markedDates[selectedDate],
              selected: true,
              selectedColor: Colors.red1,
            },
          }}
          onDayPress={(day: any) => {
            setSelectedDate(day.dateString);
          }}
          enableSwipeMonths
        />
      ) : formattedMeals.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyTextContainer}>
            <AppText style={[styles.emptyText, { color: theme.text }]}>
            </AppText>
            <AppText style={[styles.emptyText, { color: theme.text }]}>
              Simply Add Your Goals, Food Preferences, Any Allergies, And Food Restrictions.

            </AppText>
            <AppText style={[styles.emptyText, { color: theme.text }]}>
              HAi Will Take Care Of The Rest.
            </AppText>
          </View>
          <View style={styles.buttonContainer}>
            <AppButton
              title="Create my personalized meal plan!"
              onPress={() =>
                navigation.navigate('MealPlanningAddData', {
                  isAddDataMode: true,
                })
              }
              bgColor={Colors.red1}
              style={styles.buttonMinWidth}
            />
            <AppButton
              title="Recipes and Meal Plan Calendar"
              onPress={() => setSelectedTab(0)}
              bgColor={Colors.disabledGray}
              style={styles.buttonMinWidth}
            />
          </View>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <AppText style={[styles.mealOptionsTitle, { color: theme.text }]}>
            Meal Options
          </AppText>

          {formattedMeals.map((item, index) => {
            const isExpanded = expandedIndex === index;

            return (
              <View key={`${item.section}-${item.id}`} style={styles.mealItem}>
                <AppText style={[styles.mealSectionLabel, { color: theme.text }]}>
                  {item.section}
                </AppText>

                <View style={[styles.mealCard, { backgroundColor: theme.appBackground3 }]}>
                  <TouchableOpacity
                    onPress={() => toggleExpand(index)}
                    style={styles.mealCardTouchable}>
                    <View style={styles.mealCardContent}>
                      <AppText
                        numberOfLines={isExpanded ? undefined : 2}
                        style={[styles.mealExample, { color: theme.text1 }]}>
                        {item.example}
                      </AppText>
                      {isExpanded && item.groceries ? (
                        <AppText style={[styles.groceriesText, { color: theme.text1 }]}>
                          {item.groceries}
                        </AppText>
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
          <AppLoader visible={isLoading} />
        </ScrollView>
      )}
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  title: {
    textAlign: 'center',
    fontSize: 20,
    fontFamily: Fonts.DrukWideBold,
    marginVertical: 20,
  },
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: moderateScale(12),
    borderRadius: moderateScale(12),
    marginBottom: moderateScale(12),
    marginTop: moderateScale(10),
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
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(16),
  },
  calendar: {
    marginHorizontal: 16,
    borderRadius: 12,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    padding: moderateScale(16),
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  emptyTextContainer: {
    gap: 20,
    marginTop: moderateScale(20),
  },
  emptyText: {
    textAlign: 'center',
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(20),
    marginVertical: 4,
  },
  buttonContainer: {
    paddingBottom: moderateScale(100),
    width: '100%',
  },
  buttonMinWidth: {
    minWidth: '90%',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  mealOptionsTitle: {
    fontFamily: Fonts.SyneSemiBold,
    fontSize: moderateScale(16),
    marginBottom: moderateScale(12),
  },
  mealItem: {
    marginBottom: 16,
  },
  mealSectionLabel: {
    fontSize: 14,
    fontFamily: Fonts.OutfitSemiBold,
    marginBottom: 6,
    marginLeft: 2,
  },
  mealCard: {
    borderRadius: 16,
    padding: 12,
  },
  mealCardTouchable: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  mealCardContent: {
    flex: 1,
    paddingRight: 8,
  },
  mealExample: {
    fontSize: 12,
    fontFamily: Fonts.SyneBold,
  },
  groceriesText: {
    fontSize: 11,
    fontFamily: Fonts.SyneRegular,
    marginTop: 8,
  },
  marginTop10: {
    marginTop: 10,
  },
});
