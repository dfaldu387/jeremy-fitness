import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { AppButton, AppText, AppView } from '@components/shared';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Fonts } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Calendar } from 'react-native-calendars';
import dayjs from 'dayjs';
import { useMealPlanning } from '@customHooks';
import { ArrowDown, ArrowUp } from '@svgs/index';

export default function MealPlanSummary() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const [selectedTab, setSelectedTab] = useState(1);
  const route = useRoute<any>();
  const { aiMealPlan, plannerInfo } = route.params || {};

  const mealPlanDate = aiMealPlan?.mealPlanner?.meta?.date || dayjs().format('YYYY-MM-DD');
  const [selectedDate, setSelectedDate] = useState(mealPlanDate);
  const [isCalendarVisible, setIsCalendarVisible] = useState(true);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const { loading: isLoading, mealSchedule, fetchMealSchedule } = useMealPlanning();

  useEffect(() => {
    if (selectedTab === 0) {
      fetchMealSchedule(selectedDate);
    }
  }, [selectedTab, selectedDate]);

  const parseTimeToMinutes = (timeStr: string): number => {
    if (!timeStr) return 9999;
    const time = timeStr.trim().toUpperCase();
    const match = time.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
    if (!match) return 9999;
    let hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    const period = match[3];
    if (period === 'PM' && hours !== 12) hours += 12;
    else if (period === 'AM' && hours === 12) hours = 0;
    return hours * 60 + minutes;
  };

  const getFormattedMeals = () => {
    const dataSource = mealSchedule;

    if (!dataSource || (Array.isArray(dataSource) && dataSource.length === 0)) {
      return [];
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
        };
      });
    }
    return [...meals].sort((a, b) => a.timeInMinutes - b.timeInMinutes);
  };

  const formattedMeals = getFormattedMeals();

  const toggleExpand = (index: number) => {
    setExpandedIndex(prev => (prev === index ? null : index));
  };

  const handleNavigateToMealPlanning = () => {
    navigation.replace('MealPlanning', {
      isSummary: true,
      aiMealPlan,
      plannerInfo,
    });
  };

  return (
    <AppView style={[styles.container,
    {
      backgroundColor: theme.appBackground1,
      paddingTop: insets.top
    }]}>
      <CommonHeaderNewsContents
        menuIconPressScreen='NutritionDashboard'
        type={'calories'} />
      <AppText style={styles.title}>Meal Planner</AppText>

      <View style={[styles.tabContainer, { backgroundColor: theme.appBackground3 }]}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 0 && styles.activeTab]}
          onPress={() => {
            setSelectedTab(0);
            setIsCalendarVisible(true);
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
            <View style={[styles.calendarWrapper, { backgroundColor: theme.homeSubBg }]}>
              <Calendar
                current={selectedDate}
                onDayPress={(day) => {
                  setSelectedDate(day.dateString);
                  setExpandedIndex(null);
                  if (day.dateString !== mealPlanDate) {
                    fetchMealSchedule(day.dateString);
                  }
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
                  [mealPlanDate]: {
                    marked: true,
                    dotColor: Colors.red1,
                  },
                  [selectedDate]: {
                    selected: true,
                    selectedColor: Colors.red1,
                  },
                }}
                enableSwipeMonths={true}
              />
            </View>
          )}

          <View style={[styles.mealSectionWrapper, { backgroundColor: theme.homeSubBg }]}>
            <View style={styles.dateHeader}>
              <AppText style={[styles.dateTextCenter, { color: theme.text }]}>
                {dayjs(selectedDate).isSame(dayjs(), 'day')
                  ? `Today (${dayjs(selectedDate).format('MMM D, YYYY')})`
                  : dayjs(selectedDate).format('dddd (MMM D, YYYY)')}
              </AppText>
              <TouchableOpacity
                onPress={() => setIsCalendarVisible(!isCalendarVisible)}
                style={styles.arrowButton}>
                {isCalendarVisible ? (
                  <ArrowUp width={10} height={10} color={Colors.red1} />
                ) : (
                  <ArrowDown width={10} height={10} color={Colors.red1} />
                )}
              </TouchableOpacity>
            </View>

            {isLoading ? (
              <View style={styles.loaderContainer}>
                <ActivityIndicator size="large" color={Colors.red1} />
              </View>
            ) : formattedMeals.length > 0 ? (
              <>
                {formattedMeals.map((meal, index) => {
                  const isExpanded = expandedIndex === index;
                  return (
                    <View key={`${meal.section}-${meal.id}`} style={styles.mealCard}>
                      <View style={styles.mealLabelRow}>
                        <AppText style={[styles.sectionLabel, { color: theme.text }]}>
                          {meal.section}
                        </AppText>
                        {meal.time && (
                          <AppText style={[styles.timeLabel, { color: theme.text1 }]}>
                            {meal.time}
                          </AppText>
                        )}
                      </View>
                      <View style={[styles.recipeCard, { backgroundColor: theme.appBackground3 }]}>
                        <TouchableOpacity
                          onPress={() => toggleExpand(index)}
                          style={styles.recipeTitleRow}>
                          <View style={styles.flexOne}>
                            <AppText
                              numberOfLines={isExpanded ? undefined : 2}
                              style={[styles.recipeName, { color: theme.text }]}>
                              {meal.example}
                            </AppText>
                            {isExpanded && meal.description ? (
                              <AppText style={[styles.recipeDescription, { color: theme.text1 }]}>
                                {meal.description}
                              </AppText>
                            ) : null}
                          </View>
                          {isExpanded ? (
                            <ArrowUp width={14} height={14} color={Colors.red1} />
                          ) : (
                            <ArrowDown width={14} height={14} color={Colors.red1} />
                          )}
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })}
              </>
            ) : (
              <View style={styles.emptyContainer}>
                <AppText style={[styles.emptyTitle, { color: theme.text }]}>
                  No meals scheduled for this date
                </AppText>
                <AppText style={[styles.emptySubtitle, { color: theme.text }]}>
                  Your meal plan is ready! Accept it in the Meal Planner tab to add meals to your calendar.
                </AppText>
                <AppButton
                  title="Go to Meal Planner"
                  onPress={() => setSelectedTab(1)}
                  bgColor={Colors.red1}
                  style={styles.emptyButton}
                />
              </View>
            )}
          </View>
        </ScrollView>
      ) : (
        <ScrollView
          style={styles.flexOne}
          contentContainerStyle={styles.summaryScrollContent}
          showsVerticalScrollIndicator={false}>
          <AppText style={[styles.heading, { color: theme.text }]}>
            Great news!
          </AppText>
          <AppText style={[styles.text, { color: theme.text }]}>
            We've created the perfect meal plan tailored specifically to you.
          </AppText>
          <AppText style={[styles.text, { color: theme.text }]}>
            First, we took into account your nutrition and fitness goals.
          </AppText>
          <AppText style={[styles.text, { color: theme.text }]}>
            Second, we accounted for your preferences and what foods you prefer.
          </AppText>
          <AppText style={[styles.text, { color: theme.text }]}>
            Third, we made sure to leave out any health threats.
          </AppText>
          <AppText style={[styles.text, { color: theme.text }]}>
            Lastly, we took into account your S11 app activity and interactions
            with the coaches. We then put it all together in the S11 Meal
            Planning wizard.
          </AppText>

          <TouchableOpacity
            style={styles.summaryButton}
            activeOpacity={0.7}
            onPress={handleNavigateToMealPlanning}>
            <AppText style={styles.buttonText}>Take me to my meal plans!</AppText>
          </TouchableOpacity>
        </ScrollView>
      )}
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flexOne: {
    flex: 1,
  },
  title: {
    fontSize: moderateScale(18),
    textAlign: 'center',
    marginVertical: moderateScale(24),
    fontFamily: Fonts.OutfitBlack,
  },
  heading: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginBottom: 20,
  },
  text: {
    fontSize: moderateScale(18),
    fontFamily: Fonts.SyneBold,
    textAlign: 'center',
    marginBottom: 12,
  },
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: 16,
    borderRadius: 12,
    marginBottom: moderateScale(12),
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
  scrollContentPadding: {
    paddingBottom: 120,
  },
  summaryScrollContent: {
    padding: moderateScale(24),
    paddingBottom: moderateScale(120),
  },
  summaryButton: {
    width: '100%',
    marginTop: moderateScale(30),
    paddingVertical: moderateScale(16),
    paddingHorizontal: moderateScale(16),
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.red1,
  },
  buttonText: {
    color: Colors.white,
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitBold,
    textAlign: 'center',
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
    justifyContent: 'center',
    marginBottom: moderateScale(16),
  },
  dateTextCenter: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(14),
    textAlign: 'center',
    flex: 1,
  },
  arrowButton: {
    padding: 10,
  },
  loaderContainer: {
    padding: 20,
    alignItems: 'center',
  },
  mealCard: {
    borderRadius: 12,
    paddingVertical: moderateScale(6),
  },
  mealLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionLabel: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(14),
    color: Colors.red1,
  },
  timeLabel: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(12),
  },
  recipeCard: {
    borderRadius: moderateScale(12),
    padding: moderateScale(12),
    marginTop: moderateScale(8),
  },
  recipeTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recipeName: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(13),
    flex: 1,
    marginRight: moderateScale(8),
  },
  recipeDescription: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(12),
    marginTop: moderateScale(8),
    opacity: 0.8,
  },
  emptyContainer: {
    padding: moderateScale(20),
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: moderateScale(150),
  },
  emptyTitle: {
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(16),
    textAlign: 'center',
    marginBottom: moderateScale(8),
  },
  emptySubtitle: {
    fontFamily: Fonts.SyneRegular,
    fontSize: moderateScale(14),
    textAlign: 'center',
    opacity: 0.7,
    marginBottom: moderateScale(20),
  },
  emptyButton: {
    minWidth: moderateScale(180),
  },
});
