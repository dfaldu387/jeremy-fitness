import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { FitnessDashboard, MealPlanSummary } from '@screens/Nutrition';
import ExerciseLogScreen from '@screens/Fitness/ExerciseLogTab/ExerciseLogScreen';
import ExerciseHistoryScreen from '@screens/Fitness/ExerciseLogTab/ExerciseHistoryScreen';
import ExerciseProgressScreen from '@screens/Fitness/ExerciseLogTab/ExerciseProgressScreen';
import ExerciseCompleteScreen from '@screens/Fitness/ExerciseLogTab/ExerciseCompleteScreen';
import ViewAllExerciseHistory from '@screens/Fitness/ViewAllExerciseHistory';

const Stack = createStackNavigator();

export default function NutritionHomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="FitnessDashboard" component={FitnessDashboard} />
      <Stack.Screen
        name="MealPlanSummary"
        component={MealPlanSummary}
        options={{ headerShown: false }} />
      <Stack.Screen name="ExerciseLogScreen" component={ExerciseLogScreen} />
      <Stack.Screen
        name="ExerciseHistoryScreen"
        component={ExerciseHistoryScreen}
        options={{
          cardStyle: { backgroundColor: 'transparent' },
          cardStyleInterpolator: ({ current, layouts }) => ({
            cardStyle: {
              transform: [{ translateX: current.progress.interpolate({ inputRange: [0, 1], outputRange: [layouts.screen.width, 0] }) }],
            },
            overlayStyle: {
              opacity: current.progress.interpolate({ inputRange: [0, 1], outputRange: [0, 0.5] })
            },
          }),
          gestureEnabled: true,
          gestureDirection: 'horizontal',
        }}
      />
      <Stack.Screen name="ExerciseProgressScreen" component={ExerciseProgressScreen} />
      <Stack.Screen name="ExerciseCompleteScreen" component={ExerciseCompleteScreen} />
      <Stack.Screen name="ViewAllExerciseHistory" component={ViewAllExerciseHistory} />
    </Stack.Navigator>
  );
}
