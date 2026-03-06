import React from "react";
import { createStackNavigator } from "@react-navigation/stack";
import {
  ManualFoodEntry,
  ManualFoodEntryAmount,
  ManualFoodEntrySearch,
  ManualFoodEntryTime,
  ManualFoodEntrySuccess,
  AddedManualFoodWithNutritionData,
  ManualFoodEntryNutritionDetail,
} from "@screens/Nutrition";
import { ConfirmFoodEntry } from "@screens/index";
import { FoodEntry, HaiFoodEntry, HaiFoodEntryConfirm } from "@screens/Nutrition/ManualFoodEntryScreens";
import { AIScreenFromImageFoodRecognition } from "@screens/Nutrition/FoodEntryFromAI";

const Stack = createStackNavigator();

const FoodEntryStack = () => {
  return (
    <Stack.Navigator initialRouteName="FoodEntry" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="FoodEntry" component={FoodEntry} />
      <Stack.Screen name="ManualFoodEntry" component={ManualFoodEntry} />
      <Stack.Screen name="ManualFoodEntrySearch" component={ManualFoodEntrySearch} />
      <Stack.Screen name="ManualFoodEntryAmount" component={ManualFoodEntryAmount} />
      <Stack.Screen name="ManualFoodEntryTime" component={ManualFoodEntryTime} />
      <Stack.Screen name="ManualFoodEntrySuccess" component={ManualFoodEntrySuccess} />
      <Stack.Screen name="ConfirmFoodEntry" component={ConfirmFoodEntry} />
      <Stack.Screen name="AddedManualFoodWithNutritionData" component={AddedManualFoodWithNutritionData} />
      <Stack.Screen name="ManualFoodEntryNutritionDetail" component={ManualFoodEntryNutritionDetail} />
      <Stack.Screen name="HaiFoodEntry" component={HaiFoodEntry} />
      <Stack.Screen name="HaiFoodEntryConfirm" component={HaiFoodEntryConfirm} />
      <Stack.Screen name="AIScreenFromImageFoodRecognition" component={AIScreenFromImageFoodRecognition} />
    </Stack.Navigator>
  );
};

export default FoodEntryStack;
