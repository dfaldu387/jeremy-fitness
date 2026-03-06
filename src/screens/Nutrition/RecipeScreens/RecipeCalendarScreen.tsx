import React, { useState } from 'react';
import { View, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { AppView, AppText, AppButton, AppAlert } from '@components/shared';
import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import { Colors, Fonts } from '@styles';
import { Calendar } from 'react-native-calendars';
import moment from 'moment';
import { moderateScale } from 'react-native-size-matters';
import { useGenerateRecipe } from '@customHooks';
import { CalendarIcon } from '@svgs/index';

export default function RecipeCalendarScreen() {
  const route = useRoute<any>();
  const { recipe } = route.params || {};
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const [selectedMealTime, setSelectedMealTime] = useState('');
  const [selectedDate, setSelectedDate] = useState(moment().format('YYYY-MM-DD'));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const mealTimes = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];
  const { addRecipeToMealPlan } = useGenerateRecipe();

  const markedDates = {
    [selectedDate]: {
      selected: true,
      selectedColor: Colors.red1,
    },
  };

  const isButtonDisabled = !selectedDate || !selectedMealTime;

  const handleAddRecipe = async () => {
    if (isButtonDisabled || !recipe?.id) {
      AppAlert.show('Error', 'Please select both date and meal time');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await addRecipeToMealPlan(recipe.id, selectedDate, selectedMealTime);
      if (response?.status === true && response?.data) {
        Alert.alert(
          'Success',
          response?.message || 'Recipe added to meal plan successfully!',
          [
            {
              text: 'OK',
              onPress: () => {
                navigation.navigate('RecipeViewScreen', {
                  date: selectedDate
                });
              }
            }
          ]
        );
      } else {
        Alert.alert(
          'Error',
          response?.message || 'Failed to add recipe to meal plan',
          [
            {
              text: 'OK',
              onPress: () => {
                navigation.navigate('RecipeViewScreen', {
                  date: selectedDate
                });
              }
            }
          ]
        );
      }
    } catch (error: any) {
      Alert.alert(
        'Error',
        error?.message || 'Failed to add recipe to meal plan',
        [
          {
            text: 'OK',
            onPress: () => {
              navigation.navigate('RecipeViewScreen', {
                date: selectedDate
              });
            }
          }
        ]
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppView style={[styles.appContainer, { backgroundColor: theme.homeBg, paddingTop: insets.top }]}>

      <CommonHeaderNewsContents
        menuIconPressScreen="NutritionDashboard"
        type='calories'
      />

      <AppText style={[styles.containerView, { color: theme.text }]}>
        Recipe Creator
      </AppText>

      <AppText style={styles.recipes}>Recipes</AppText>

      <AppText style={[styles.containerViewRecipe, { color: theme.text }]}>
        {recipe?.dish_name}
      </AppText>

      <ScrollView
        style={styles.scrollview}
        contentContainerStyle={styles.scrollContainerView}
        showsVerticalScrollIndicator={false}>
        <View style={styles.subView}>
          <CalendarIcon width={22} height={22} color={Colors.red1} fill={Colors.red1} />
          <AppText style={[styles.titleText, { color: theme.text }]}>
            Select day and meal time
          </AppText>

          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[styles.textClose, { backgroundColor: theme.appBackground3 }]}>
            <AppText style={styles.close}>✕</AppText>
          </TouchableOpacity>
        </View>

        <View style={[styles.calenderIconContainer, { backgroundColor: theme.appBackground3 }]}>
          <Calendar
            current={selectedDate}
            onDayPress={(day) => setSelectedDate(day.dateString)}
            markedDates={markedDates}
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

          <View style={styles.listContainer}>
            {mealTimes.map(meal => (
              <TouchableOpacity
                key={meal}
                onPress={() => setSelectedMealTime(meal)}
                style={[styles.meal, {
                  backgroundColor: selectedMealTime === meal ? Colors.red1 : theme.appBackground4,
                }]}>
                <AppText
                  style={[styles.mealText, {
                    color: selectedMealTime === meal ? Colors.white : theme.text,
                  }]}>
                  {meal}
                </AppText>
              </TouchableOpacity>
            ))}
          </View>
          <AppButton
            title={isSubmitting ? "Adding..." : "Add to Meal Calendar"}
            onPress={handleAddRecipe}
            bgColor={(isButtonDisabled || isSubmitting) ? Colors.red2 : Colors.red1}
            disabled={isButtonDisabled || isSubmitting}
            style={[styles.addButton, {
              opacity: (isButtonDisabled || isSubmitting) ? 0.6 : 1,
            }]}
          />
        </View>
      </ScrollView>
    </AppView>
  );
}

const styles = StyleSheet.create({
  appContainer: {
    flex: 1,
  },
  containerView: {
    textAlign: 'center',
    fontSize: moderateScale(20),
    fontFamily: Fonts.DrukWideBold,
    marginTop: moderateScale(20),
  },
  containerViewRecipe: {
    textAlign: 'center',
    fontSize: moderateScale(16),
    fontFamily: Fonts.DrukWideBold,
    marginTop: moderateScale(8),
  },
  scrollview: {
    flex: 1,
    marginTop: moderateScale(12)
  },
  scrollContainerView: {
    paddingBottom: moderateScale(120)
  },
  subView: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: moderateScale(16),
    marginBottom: moderateScale(12),
    height: moderateScale(40),
  },
  titleText: {
    position: 'absolute',
    left: 0,
    right: 0,
    textAlign: 'center',
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(12),
  },
  textClose: {
    marginLeft: 'auto',
    height: moderateScale(34),
    width: moderateScale(34),
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  close: {
    color: Colors.red1,
    fontSize: moderateScale(16),
  },
  calenderIconContainer: {
    marginHorizontal: moderateScale(16),
    borderRadius: 12,
    padding: moderateScale(12),
  },
  listContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: moderateScale(16),
  },
  meal: {
    width: '48%',
    paddingVertical: moderateScale(12),
    marginBottom: moderateScale(10),
    borderRadius: 8,
    alignItems: 'center',
  },
  mealText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(15),
  },
  recipes: {
    fontSize: moderateScale(16),
    marginHorizontal: moderateScale(16),
  },
  addButton: {},
})