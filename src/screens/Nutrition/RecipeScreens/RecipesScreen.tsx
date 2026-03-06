import React, { useState } from 'react';
import {
  View,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { AppButton, AppText, AppView } from '@components/shared';
import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import { Colors, Fonts } from '@styles';

import { useTheme } from '@context/ThemeContext';
import { ArrowDown, ArrowUp, CalendarIcon, Heart, ShareIcon } from '@svgs/index';

const RecipesScreen = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [selectedTab, setSelectedTab] = useState(1);

  const toggleExpand = (index: number) => {
    setExpandedIndex(prev => (prev === index ? null : index));
  };

  const RECIPE_DATA = [
    {
      mealType: 'Breakfast',
      title: 'Swedish Meatballs + Salad...',
      date: '12/02/2024 @ 11:45 AM',
      description: `A simple, healthy, and flavorful one-pan dinner featuring tender salmon fillets and crispy roasted Brussels sprouts. Perfect for a weeknight meal that’s both nutritious and satisfying.IngredientsA simple, healthy, and flavorful one-pan dinner featuring tender salmon fillets and crispy roasted Brussels sprouts. Perfect for a weeknight meal that’s both nutritious and satisfying.IngredientsA simple, healthy, and flavorful one-pan dinner featuring tender salmon fillets and crispy roasted Brussels sprouts. Perfect for a weeknight meal that’s both nutritious and satisfying.IngredientsA simple, healthy, and flavorful one-pan dinner featuring tender salmon fillets and crispy roasted Brussels sprouts. Perfect for a weeknight meal that’s both nutritious and satisfying.Ingredients`,
    },
    {
      mealType: 'Lunch',
      title: 'Grilled Chicken Wrap + Soup',
      date: '12/02/2024 @ 1:00 PM',
      description:
        'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip.',
    },
    {
      mealType: 'Dinner',
      title: 'Salmon with Roasted Veggies',
      date: '12/02/2024 @ 7:30 PM',
      description:
        'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
    },
  ];

  return (
    <AppView style={[styles.container, { paddingTop: insets.top }]}>
      <CommonHeaderNewsContents
        menuIconPressScreen='NutritionDashboard'
        type={'calories'} />
      <AppText style={[styles.title, { color: theme.text }]}>
        Meal Plan Options
      </AppText>

      <View style={[styles.tabsContainer, { backgroundColor: theme.appBackground3 }]}>
        <TouchableOpacity
          style={[
            styles.tabButton,
            { backgroundColor: selectedTab === 0 ? Colors.red1 : 'transparent' },
          ]}
          onPress={() => setSelectedTab(0)}>
          <AppText style={[styles.tabText, { color: theme.text }]}>
            Meal Calendar
          </AppText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tabButton,
            { backgroundColor: selectedTab === 1 ? Colors.red1 : 'transparent' },
          ]}
          onPress={() => setSelectedTab(1)}>
          <AppText style={[styles.tabText, { color: theme.text }]}>
            Meal Planner
          </AppText>
        </TouchableOpacity>
      </View>

      <View style={styles.recipesHeader}>
        <AppText
          style={[styles.recipesText, { color: theme.text }]}>
          Recipes
        </AppText>
        <TouchableOpacity
          onPress={() => navigation.navigate('MealPlanCalendarScreen')}>
          <CalendarIcon width={20} height={20} fill={theme.text} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {RECIPE_DATA.map((item, index) => {
          const isExpanded = expandedIndex === index;

          return (
            <View key={item.mealType} style={styles.recipeItem}>
              <View style={styles.mealTypeRow}>
                <AppText style={[styles.mealTypeText, { color: theme.text }]}>
                  {item.mealType}
                </AppText>

                {isExpanded && (
                  <View style={styles.expandedIcons}>
                    <Heart width={16} height={16} color={theme.text} />
                    <ShareIcon width={16} height={16} fill={theme.text1} />
                    <CalendarIcon width={16} height={16} fill={theme.text1} />
                  </View>
                )}
              </View>

              <View style={[styles.recipeCard, { backgroundColor: theme.appBackground3 }]}>
                <TouchableOpacity
                  onPress={() => toggleExpand(index)}
                  style={styles.recipeHeader}>
                  <AppText
                    numberOfLines={isExpanded ? undefined : 1}
                    style={[styles.recipeTitle, { color: theme.text }]}>
                    {item.title}
                  </AppText>

                  {isExpanded ? (
                    <ArrowUp width={16} height={16} color={Colors.red1} />
                  ) : (
                    <ArrowDown width={16} height={16} color={Colors.red1} />
                  )}
                </TouchableOpacity>

                <View style={styles.recipeContent}>
                  <View style={styles.recipeLeft}>
                    <AppText style={styles.dateText}>
                      {item.date}
                    </AppText>
                    <AppText
                      numberOfLines={isExpanded ? undefined : 2}
                      style={[styles.descriptionText, { color: theme.text1 }]}>
                      {item.description}
                    </AppText>
                  </View>

                  {!isExpanded && (
                    <View style={styles.collapsedIcons}>
                      <Heart width={16} height={16} color={theme.text} />
                      <ShareIcon width={16} height={16} fill={theme.text1} />
                      <CalendarIcon width={16} height={16} fill={theme.text1} />
                    </View>
                  )}
                </View>
              </View>
            </View>
          );
        })}
        <AppButton
          title="Done"
          onPress={() => console.log('Done pressed')}
          bgColor={Colors.red1}
        />
      </ScrollView>
    </AppView>
  );
};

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
  tabsContainer: {
    flexDirection: 'row',
    marginHorizontal: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  tabText: {
    fontFamily: Fonts.OutfitBold,
    fontSize: 16,
  },
  recipesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  recipesText: {
    fontFamily: Fonts.OutfitBold,
    fontSize: 16,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  recipeItem: {
    marginBottom: 20,
  },
  mealTypeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  mealTypeText: {
    fontSize: 14,
    fontFamily: Fonts.OutfitSemiBold,
  },
  expandedIcons: {
    flexDirection: 'row',
    gap: 12,
  },
  recipeCard: {
    borderRadius: 16,
    padding: 12,
  },
  recipeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  recipeTitle: {
    fontSize: 14,
    fontFamily: Fonts.SyneBold,
    flex: 1,
    paddingRight: 8,
  },
  recipeContent: {
    marginTop: 8,
    flexDirection: 'row',
  },
  recipeLeft: {
    flex: 1,
    paddingRight: 8,
  },
  dateText: {
    fontSize: 12,
    fontFamily: Fonts.SyneMedium,
    color: Colors.red1,
    marginBottom: 4,
  },
  descriptionText: {
    fontSize: 12,
    fontFamily: Fonts.SyneRegular,
  },
  collapsedIcons: {
    justifyContent: 'space-between',
    gap: 8,
  },
});

export default RecipesScreen;
