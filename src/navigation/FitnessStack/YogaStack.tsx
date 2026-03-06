import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import YogaFlowCreatorScreen from '@screens/Fitness/WorkoutGeneratorTab/Yogaflow/YogaFlowCreatorScreen';
import YogaGenderSelectionScreen from '@screens/Fitness/WorkoutGeneratorTab/Yogaflow/YogaGenderSelectionScreen';
import YogaLevelScreen from '@screens/Fitness/WorkoutGeneratorTab/Yogaflow/YogaLevelScreen';
import YogaDurationScreen from '@screens/Fitness/WorkoutGeneratorTab/Yogaflow/YogaDurationScreen';
import YogaTargetBodyScreen from '@screens/Fitness/WorkoutGeneratorTab/Yogaflow/YogaTargetBodyScreen';
import YogaExecutionScreen from '@screens/Fitness/YogaExecutionScreen';

const Stack = createStackNavigator();

export default function YogaStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="YogaFlowCreatorScreen" component={YogaFlowCreatorScreen} />
      <Stack.Screen name="YogaGenderSelectionScreen" component={YogaGenderSelectionScreen} />
      <Stack.Screen name="YogaLevelScreen" component={YogaLevelScreen} />
      <Stack.Screen name="YogaDurationScreen" component={YogaDurationScreen} />
      <Stack.Screen name="YogaTargetBodyScreen" component={YogaTargetBodyScreen} />
      <Stack.Screen name="YogaExecutionScreen" component={YogaExecutionScreen} />
    </Stack.Navigator>
  );
}
