import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import RecipeScreen from '@screens/Nutrition/RecipeScreens/RecipeScreen';
import RecipeViewScreen from '@screens/Nutrition/RecipeScreens/RecipeViewScreen';
import RecipeCreatorScreen from '@screens/Nutrition/RecipeScreens/RecipeCreatorScreen';
import RecipeFavouritesScreen from '@screens/Nutrition/RecipeScreens/RecipeFavouritesScreen';
import RecipeCalendarScreen from '@screens/Nutrition/RecipeScreens/RecipeCalendarScreen';
import RecipeDetailScreen from '@screens/Nutrition/RecipeScreens/RecipeDetailScreen';
import { RecipeListCreator } from '@screens/Nutrition/RecipeScreens';

const Stack = createStackNavigator();

export default function RecipeHomeStack() {
    return (
        <Stack.Navigator initialRouteName="Recipe" screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Recipe" component={RecipeScreen} />
            <Stack.Screen name="RecipeCreatorScreen" component={RecipeCreatorScreen} />
            <Stack.Screen name="RecipeViewScreen" component={RecipeViewScreen} />
            <Stack.Screen name="RecipeCalendarScreen" component={RecipeCalendarScreen} />
            <Stack.Screen name="RecipeFavouritesScreen" component={RecipeFavouritesScreen} />
            <Stack.Screen name="RecipeDetailScreen" component={RecipeDetailScreen} />
            <Stack.Screen name="RecipeListCreator" component={RecipeListCreator} />
        </Stack.Navigator>
    );
}
