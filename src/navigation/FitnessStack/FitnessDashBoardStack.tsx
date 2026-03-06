import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import FitnessDashboard from '@screens/Fitness/FitnessTabFlowDashboardScreens/FitnessDashboard';
import ExerciseHistoryScreen from '@screens/Fitness/ExerciseLogTab/ExerciseHistoryScreen';

const Stack = createStackNavigator();

export default function BiometricsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
    
      <Stack.Screen name="Home" component={FitnessDashboard} />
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
