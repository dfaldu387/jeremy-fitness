import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import SmartScaleDashboard from '@screens/Nutrition/SmartScale/SmartScaleDashboard';
import DetailsScreen from '@screens/Nutrition/SmartScale/DetailsScreen';
import WeightControlScreen from '@screens/Nutrition/SmartScale/WeightControlScreen';
import SmartScaleSettingsScreen from '@screens/Nutrition/SmartScale/SmartScaleSettingsScreen';
const Stack = createStackNavigator();

export default function SmartScaleHomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="SmartScaleDashboard" component={SmartScaleDashboard} />
      <Stack.Screen name="DetailsScreen" component={DetailsScreen} />
      <Stack.Screen name="WeightControlScreen" component={WeightControlScreen} />
      <Stack.Screen name="SmartScaleSettingsScreen" component={SmartScaleSettingsScreen} />
    </Stack.Navigator>
  );
}
