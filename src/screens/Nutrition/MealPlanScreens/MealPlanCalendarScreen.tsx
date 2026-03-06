import React, { useState, useCallback } from 'react';
import { View, TouchableOpacity, ScrollView, RefreshControl, StyleSheet } from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { AppView, AppText, AppButton } from '@components/shared';
import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import { Colors, Fonts } from '@styles';
import { Calendar } from 'react-native-calendars';
import { moderateScale } from 'react-native-size-matters';
import { CalendarIcon } from '@svgs/index';

export default function MealPlanCalendarScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const [selectedMealTime, setSelectedMealTime] = useState('Breakfast');
  const [refreshing, setRefreshing] = useState(false);

  const mealTimes = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      // await fetchMealData();
    } finally {
      setRefreshing(false);
    }
  }, []);

  return (
    <AppView style={[styles.container, { paddingTop: insets.top }]}>
      <CommonHeaderNewsContents
        menuIconPressScreen='NutritionDashboard'
        type={'calories'} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.red1}
            colors={[Colors.red1]}
          />
        }>
        <AppText style={[styles.title, { color: theme.text }]}>
          Meal Plan Options
        </AppText>

        <AppText style={[styles.subheading, { color: theme.text }]}>
          Add To Calendar
        </AppText>

        <AppText style={[styles.recipeName, { color: theme.text }]}>
          Salmon and Asparagus
        </AppText>

        <View style={styles.calendarHeader}>

          <CalendarIcon
            width={22}
            height={22}
            color={Colors.red1}
            fill={Colors.red1}
          />

          <AppText style={[styles.headerCenterText, { color: theme.text }]}>
            Select day and meal time.
          </AppText>

          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[styles.closeButton, { backgroundColor: theme.appBackground3 }]}>
            <AppText style={styles.closeButtonText}>
              ✕
            </AppText>
          </TouchableOpacity>
        </View>

        <View style={[styles.calendarContainer, { backgroundColor: theme.appBackground3 }]}>

          <Calendar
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
            enableSwipeMonths={true}
          />

          <View style={styles.mealTimeContainer}>
            {mealTimes.map(meal => (
              <TouchableOpacity
                key={meal}
                onPress={() => setSelectedMealTime(meal)}
                style={[
                  styles.mealTimeButton,
                  {
                    backgroundColor:
                      selectedMealTime === meal
                        ? Colors.red1
                        : theme.appBackground4,
                  }
                ]}
              >
                <AppText
                  style={[
                    styles.mealTimeText,
                    { color: selectedMealTime === meal ? Colors.white : theme.text }
                  ]}
                >
                  {meal}
                </AppText>
              </TouchableOpacity>
            ))}
          </View>

          <AppButton
            title="Add to Meal Calendar"
            onPress={() => navigation.navigate('RecipeScreen')}
            bgColor={Colors.red1}
            style={styles.addButton}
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
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  title: {
    textAlign: 'center',
    fontSize: moderateScale(20),
    fontFamily: Fonts.DrukWideBold,
    marginTop: moderateScale(20),
  },
  subheading: {
    textAlign: 'center',
    fontSize: moderateScale(14),
    fontFamily: Fonts.OutfitRegular,
    marginTop: moderateScale(10),
    marginHorizontal: moderateScale(16),
  },
  recipeName: {
    textAlign: 'center',
    fontSize: moderateScale(18),
    fontFamily: Fonts.OutfitBold,
    marginVertical: moderateScale(8),
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: moderateScale(16),
    marginTop: moderateScale(10),
    height: moderateScale(40),
  },
  headerCenterText: {
    position: 'absolute',
    left: 0,
    right: 0,
    textAlign: 'center',
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(10),
  },
  closeButton: {
    marginLeft: 'auto',
    height: moderateScale(34),
    width: moderateScale(34),
    borderRadius: moderateScale(10),
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    color: Colors.red1,
    fontSize: moderateScale(16),
    fontWeight: 'bold',
  },
  calendarContainer: {
    marginHorizontal: moderateScale(16),
    marginTop: moderateScale(12),
    borderRadius: moderateScale(12),
    padding: moderateScale(12),
  },
  mealTimeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: moderateScale(16),
  },
  mealTimeButton: {
    width: '48%',
    paddingVertical: moderateScale(12),
    marginBottom: moderateScale(10),
    borderRadius: moderateScale(8),
    alignItems: 'center',
  },
  mealTimeText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(15),
  },
  addButton: {
    marginTop: moderateScale(40),
  },
});
