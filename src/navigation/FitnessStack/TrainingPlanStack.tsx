import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import TrainingPlanScreen from '@screens/Fitness/TrainingPlanTab/TrainingPlanScreen';
import ExerciseHistoryScreen from '@screens/Fitness/ExerciseLogTab/ExerciseHistoryScreen';

const Stack = createStackNavigator();

export default function TrainingPlanStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="TrainingPlanScreen" component={TrainingPlanScreen} />
       <Stack.Screen name="ExerciseHistoryScreen"   options={{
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
                      }} component={ExerciseHistoryScreen} />
    </Stack.Navigator>
  );
}
