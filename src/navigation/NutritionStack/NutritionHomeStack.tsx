import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import {
  MealPlanSummary,
  NutritionDashboard,
  CaloriesNutritionDashboard,
  MacronutrientsNutritionDashboard,
  AllNutrientsNutritionDashboard
} from '@screens/Nutrition';

const Stack = createStackNavigator();

export default function NutritionHomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="NutritionDashboard" component={NutritionDashboard} />
      <Stack.Screen name="CaloriesNutritionDashboard" component={CaloriesNutritionDashboard} />
      <Stack.Screen name="MacronutrientsNutritionDashboard" component={MacronutrientsNutritionDashboard} />
      <Stack.Screen name="AllNutrientsNutritionDashboard" component={AllNutrientsNutritionDashboard} />
      <Stack.Screen name="MealPlanSummary" component={MealPlanSummary} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
}
