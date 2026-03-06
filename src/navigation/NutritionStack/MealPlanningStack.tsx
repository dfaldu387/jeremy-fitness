import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import RecipesScreen from '@screens/Nutrition/RecipeScreens/RecipesScreen';
import {
    MealPlanning,
    MealPlanSummary,
    MyMealPlan,
    MealPlanOverview,
    MealPlanCalendarScreen,
} from '@screens/Nutrition';

const Stack = createStackNavigator();

export default function MealPlanningStack() {
    return (
        <Stack.Navigator initialRouteName="MealPlanning" screenOptions={{ headerShown: false }}>
            <Stack.Screen name="MealPlanning" component={MealPlanning} />
            <Stack.Screen name="MealPlanningAddData" component={MealPlanning} />
            <Stack.Screen name="MealPlanSummary" component={MealPlanSummary} />
            <Stack.Screen name="NutritionMyMealPlan" component={MyMealPlan} />
            <Stack.Screen name="MealPlanOverview" component={MealPlanOverview} />
            <Stack.Screen name="MealPlanCalendarScreen" component={MealPlanCalendarScreen} />
            <Stack.Screen name="RecipesScreen" component={RecipesScreen} />
        </Stack.Navigator>
    );
}
