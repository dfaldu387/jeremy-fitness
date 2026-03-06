import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import MobilityFlowCreatorScreen from '@screens/Fitness/WorkoutGeneratorTab/MobilityStretchingFlow/MobilityFlowCreatorScreen';
import MobilityGenderSelectionScreen from '@screens/Fitness/MobilityGenderSelectionScreen';
import MobilityDurationScreen from '@screens/Fitness/WorkoutGeneratorTab/MobilityStretchingFlow/MobilityDurationScreen';
import MobilityBodyPartSelectionScreen from '@screens/Fitness/WorkoutGeneratorTab/MobilityStretchingFlow/MobilityBodyPartSelectionScreen';
import StretchingExecutionScreen from '@screens/Fitness/WorkoutGeneratorTab/MobilityStretchingFlow/StretchingExecutionScreen';

const Stack = createStackNavigator();

export default function MobilityStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MobilityFlowCreatorScreen" component={MobilityFlowCreatorScreen} />
      <Stack.Screen name="MobilityGenderSelectionScreen" component={MobilityGenderSelectionScreen} />
      <Stack.Screen name="MobilityDurationScreen" component={MobilityDurationScreen} />
      <Stack.Screen name="MobilityBodyPartSelectionScreen" component={MobilityBodyPartSelectionScreen} />
      <Stack.Screen name="StretchingExecutionScreen" component={StretchingExecutionScreen} />
    </Stack.Navigator>
  );
}
