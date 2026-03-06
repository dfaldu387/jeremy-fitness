import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import ResilienceBuildingTabScreen from '@screens/MentalHealth/ResilienceBuildingTabScreen';
import ResilienceBuildingGoals from '@screens/MentalHealth/ResilienceBuildingGoals';
import ResilienceBuilingTimeScreen from '@screens/MentalHealth/ResilienceBuilingTimeScreen';
import ResilienceCalScreen from '@screens/MentalHealth/ResilienceCalScreen';

const Stack = createStackNavigator();

export default function ResilienceStack() {
  return (
    <Stack.Navigator
      initialRouteName="ResilienceBuildingTabScreen"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen
        name="ResilienceBuildingTabScreen"
        component={ResilienceBuildingTabScreen}
      />
      <Stack.Screen
        name="ResilienceBuildingGoals"
        component={ResilienceBuildingGoals}
      />
      <Stack.Screen
        name="ResilienceBuilingTimeScreen"
        component={ResilienceBuilingTimeScreen}
      />
      <Stack.Screen
        name="ResilienceCalScreen"
        component={ResilienceCalScreen}
      />
    </Stack.Navigator>
  );
}
