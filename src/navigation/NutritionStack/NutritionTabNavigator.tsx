import React, { useEffect, useState, useCallback } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, TouchableOpacity, Keyboard, StyleSheet, BackHandler } from 'react-native';
import { Colors, Fonts, screenWidth } from '@styles';
import { useTheme } from '@context/ThemeContext';
import { moderateScale } from 'react-native-size-matters';
import { useNavigation, useRoute } from '@react-navigation/native';
import NutritionHomeStack from './NutritionHomeStack';
import MealPlanningStack from './MealPlanningStack';
import RecipeHomeStack from './RecipeHomeStack';
import { AppText } from '@components/shared';
import LinearGradient from 'react-native-linear-gradient';
import FoodEntryStack from './FoodEntryStack';
import GroceryListStack from './GroceryListStack';
import { GoalScreen } from '@screens/Nutrition/GoalScreens';
import FoodLogStack from './FoodLogStack';
import {
  GroceryList,
  Calories,
  Meal,
  Recipe,
  Food,
  Goal,
} from '@svgs/index';

const Tab = createBottomTabNavigator();

const TabBar = ({ state, navigation }: any) => {
  const { theme } = useTheme();
  const tabs = [
    { name: 'FoodLog', icon: 'calories', subName: 'Food Log' },
    { name: 'MealPlanningStack', icon: 'meal', subName: 'Meal Planner' },
    { name: 'Recipe', icon: 'recipe', subName: 'Recipes' },
    { name: 'Goal', icon: 'goal', subName: 'Goals' },
    { name: 'Grocery', icon: 'grocery', subName: 'Groceries' },
    { name: 'Food', icon: 'food', subName: 'Food Entry' },
  ];

  const getBottomTabIcon = (iconName: string, isFocused: boolean) => {
    const fillColor = isFocused ? theme.text : Colors.gray8;
    const iconSize = isFocused ? 28 : 24;

    switch (iconName) {
      case 'calories':
        return <Calories fill={fillColor} height={iconSize} width={iconSize} />;
      case 'meal':
        return <Meal fill={fillColor} height={iconSize} width={iconSize} />;
      case 'recipe':
        return <Recipe fill={fillColor} height={iconSize} width={iconSize} />;
      case 'goal':
        return <Goal fill={fillColor} height={iconSize} width={iconSize} />;
      case 'grocery':
        return <GroceryList fill={fillColor} height={iconSize} width={iconSize} />;
      case 'food':
        return <Food fill={fillColor} height={iconSize} width={iconSize} />;
      default:
        return null;
    }
  };

  const tabBarWidth = screenWidth * 0.95;

  return (
    <View style={[styles.tabBarWrapper, { left: (screenWidth - tabBarWidth) / 2, width: tabBarWidth }]}>
      <View style={styles.relativeContainer}>
        <LinearGradient
          colors={[
            'rgba(150,138,138,0.3)',
            'rgba(150,138,138,0.15)',
            'rgba(150,138,138,0.05)',
            'rgba(150,138,138,0)',
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradientLeft}
        />

        <LinearGradient
          colors={[
            'rgba(150,138,138,0)',
            'rgba(150,138,138,0.05)',
            'rgba(150,138,138,0.15)',
            'rgba(150,138,138,0.3)',
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradientRight}
        />

        <View
          style={[
            styles.tabBarContainer,
            {
              backgroundColor: theme.appBackground6,
              borderColor: theme.homeSubBg,
            },
          ]}>
          {tabs.map((tab, index) => {
            const isFocused = state.routes[state.index].name === tab.name;
            return (
              <TouchableOpacity
                key={index}
                onPress={() => navigation.navigate(tab.name)}
                activeOpacity={0.7}
                style={styles.tabItem}
                hitSlop={{ top: 15, bottom: 15, left: 10, right: 10 }}>
                {isFocused ? (
                  <View
                    style={[
                      styles.focusedTabWrapper,
                      {
                        backgroundColor: theme.appBackground6,
                        borderColor: theme.homeSubBg,
                      },
                    ]}>
                    {getBottomTabIcon(tab.icon, true)}
                    <AppText
                      numberOfLines={1}
                      style={[styles.tabLabel, { color: theme.text }]}>
                      {tab.subName}
                    </AppText>
                  </View>
                ) : (
                  <View style={styles.tabButton}>
                    {getBottomTabIcon(tab.icon, false)}
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
};

export default function NutritionTabNavigator() {
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  // Check if user came from NutritionCoach
  const fromNutritionCoach = route.params?.fromNutritionCoach === true;

  // Navigate back to NutritionCoachHome
  const goBackToNutritionCoach = useCallback(() => {
    navigation.navigate('Main', {
      screen: 'CenterDashboardBottomNavigator',
      params: {
        screen: 'NutritionCoachStack',
        params: {
          screen: 'NutritionCoachHome',
        },
      },
    });
  }, [navigation]);

  // Handle back button (Android hardware + back action)
  useEffect(() => {
    if (!fromNutritionCoach) return;

    const onBackPress = () => {
      goBackToNutritionCoach();
      return true;
    };

    const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => subscription.remove();
  }, [fromNutritionCoach, goBackToNutritionCoach]);

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () =>
      setKeyboardVisible(true),
    );
    const hideSub = Keyboard.addListener('keyboardDidHide', () =>
      setKeyboardVisible(false),
    );

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  return (
    <Tab.Navigator
      initialRouteName="NutritionHomeStack"
      screenOptions={{ headerShown: false }}
      tabBar={props => (!isKeyboardVisible ? <TabBar {...props} /> : null)}>
      <Tab.Screen name="FoodLog" component={FoodLogStack} />
      <Tab.Screen name="MealPlanningStack" component={MealPlanningStack} />
      <Tab.Screen name="Recipe" component={RecipeHomeStack} />
      <Tab.Screen name="NutritionHomeStack" component={NutritionHomeStack} />
      <Tab.Screen name="Goal" component={GoalScreen} />
      <Tab.Screen name="Grocery" component={GroceryListStack} />
      <Tab.Screen name="Food" component={FoodEntryStack} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBarWrapper: {
    position: 'absolute',
    bottom: moderateScale(20),
    alignItems: 'center',
  },
  relativeContainer: {
    position: 'relative',
    width: '100%',
  },
  gradientLeft: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: moderateScale(40),
    borderTopLeftRadius: moderateScale(20),
    borderBottomLeftRadius: moderateScale(20),
    zIndex: 2,
  },
  gradientRight: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: moderateScale(40),
    borderTopRightRadius: moderateScale(20),
    borderBottomRightRadius: moderateScale(20),
    zIndex: 2,
  },
  tabBarContainer: {
    flexDirection: 'row',
    borderRadius: moderateScale(20),
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(15),
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    width: '100%',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    overflow: 'visible',
  },
  tabItem: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    overflow: 'visible',
    minHeight: moderateScale(20),
    minWidth: moderateScale(20),
  },
  focusedTabWrapper: {
    position: 'absolute',
    top: -moderateScale(29),
    bottom: -moderateScale(15),
    zIndex: 10,
    height: moderateScale(78),
    minWidth: moderateScale(66),
    borderRadius: moderateScale(20),
    borderWidth: 0.5,
    borderBottomWidth: 2,
    borderTopWidth: 2,
    paddingVertical: moderateScale(10),
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  tabLabel: {
    fontSize: moderateScale(7.5),
    fontFamily: Fonts.OutfitLight,
    marginTop: moderateScale(4),
    textAlign: 'center',
  },
  tabButton: {
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(12),
    alignItems: 'center',
    justifyContent: 'center',
  },
});
