import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import WorkoutScreen from '@screens/Fitness/WorkoutGeneratorTab/Yogaflow/WorkoutScreen';
import StrengthTrainingScreen from '@screens/Fitness/WorkoutGeneratorTab/StrengthTrainingFlow/StrengthTrainingScreen';
import HIITWorkoutScreen from '@screens/Fitness/WorkoutGeneratorTab/HIITWorkoutFlow/HIITWorkoutScreen';
import HIITFitnessLevelScreen from '@screens/Fitness/WorkoutGeneratorTab/HIITWorkoutFlow/HIITFitnessLevelScreen';
import HIITIntensityScreen from '@screens/Fitness/WorkoutGeneratorTab/HIITWorkoutFlow/HIITIntensityScreen';
import HIITDurationScreen from '@screens/Fitness/WorkoutGeneratorTab/HIITWorkoutFlow/HIITDurationScreen';
import HIITTargetMusclesScreen from '@screens/Fitness/WorkoutGeneratorTab/HIITWorkoutFlow/HIITTargetMusclesScreen';
import HIITEquipmentScreen from '@screens/Fitness/WorkoutGeneratorTab/HIITWorkoutFlow/HIITEquipmentScreen';
import HIITExecutionScreen from '@screens/Fitness/WorkoutGeneratorTab/HIITWorkoutFlow/HIITExecutionScreen';
import GenderSelectionScreen from '@screens/Fitness/GenderSelectionScreen';
import FitnessLevelScreen from '@screens/Fitness/FitnessLevelScreen';
import WorkoutIntensityScreen from '@screens/Fitness/WorkoutGeneratorTab/StrengthTrainingFlow/WorkoutIntensityScreen';
import WorkoutTypeScreen from '@screens/Fitness/WorkoutTypeScreen';
import WorkoutDurationScreen from '@screens/Fitness/WorkoutGeneratorTab/StrengthTrainingFlow/WorkoutDurationScreen';
import TargetMusclesScreen from '@screens/Fitness/WorkoutGeneratorTab/StrengthTrainingFlow/TargetMusclesScreen';
import EquipmentAvailableScreen from '@screens/Fitness/WorkoutGeneratorTab/StrengthTrainingFlow/EquipmentAvailableScreen';
import WorkoutExecutionScreen from '@screens/Fitness/WorkoutGeneratorTab/StrengthTrainingFlow/WorkoutExecutionScreen';
import YogaFlowCreatorScreen from '@screens/Fitness/WorkoutGeneratorTab/Yogaflow/YogaFlowCreatorScreen';
import YogaGenderSelectionScreen from '@screens/Fitness/WorkoutGeneratorTab/Yogaflow/YogaGenderSelectionScreen';
import YogaLevelScreen from '@screens/Fitness/WorkoutGeneratorTab/Yogaflow/YogaLevelScreen';
import YogaDurationScreen from '@screens/Fitness/WorkoutGeneratorTab/Yogaflow/YogaDurationScreen';
import YogaTargetBodyScreen from '@screens/Fitness/WorkoutGeneratorTab/Yogaflow/YogaTargetBodyScreen';
import YogaExecutionScreen from '@screens/Fitness/YogaExecutionScreen';
import MobilityFlowCreatorScreen from '@screens/Fitness/WorkoutGeneratorTab/MobilityStretchingFlow/MobilityFlowCreatorScreen';
import MobilityGenderSelectionScreen from '@screens/Fitness/MobilityGenderSelectionScreen';
import MobilityDurationScreen from '@screens/Fitness/WorkoutGeneratorTab/MobilityStretchingFlow/MobilityDurationScreen';
import MobilityBodyPartSelectionScreen from '@screens/Fitness/WorkoutGeneratorTab/MobilityStretchingFlow/MobilityBodyPartSelectionScreen';
import StretchingExecutionScreen from '@screens/Fitness/WorkoutGeneratorTab/MobilityStretchingFlow/StretchingExecutionScreen';
import StrengthTrainingFitnessLevelScreen from '@screens/Fitness/WorkoutGeneratorTab/StrengthTrainingFlow/StrengthTrainingFitnessLevel';
import ExerciseHistoryScreen from '@screens/Fitness/ExerciseLogTab/ExerciseHistoryScreen';

const Stack = createStackNavigator();

export default function WorkoutStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
         
      <Stack.Screen name="WorkoutScreen" component={WorkoutScreen} />
      <Stack.Screen name="StrengthTrainingScreen" component={StrengthTrainingScreen} />
      <Stack.Screen name="HIITWorkoutScreen" component={HIITWorkoutScreen} />
      <Stack.Screen name="HIITFitnessLevelScreen" component={HIITFitnessLevelScreen} />
      <Stack.Screen name="HIITIntensityScreen" component={HIITIntensityScreen} />
      <Stack.Screen name="HIITDurationScreen" component={HIITDurationScreen} />
      <Stack.Screen name="HIITTargetMusclesScreen" component={HIITTargetMusclesScreen} />
      <Stack.Screen name="HIITEquipmentScreen" component={HIITEquipmentScreen} />
      <Stack.Screen name="HIITExecutionScreen" component={HIITExecutionScreen} />
      <Stack.Screen name="GenderSelectionScreen" component={GenderSelectionScreen} />
      <Stack.Screen name="FitnessLevelScreen" component={FitnessLevelScreen} />
      <Stack.Screen name="WorkoutIntensityScreen" component={WorkoutIntensityScreen} />
      <Stack.Screen name="WorkoutTypeScreen" component={WorkoutTypeScreen} />
      <Stack.Screen name="WorkoutDurationScreen" component={WorkoutDurationScreen} />
      <Stack.Screen name="TargetMusclesScreen" component={TargetMusclesScreen} />
      <Stack.Screen name="EquipmentAvailableScreen" component={EquipmentAvailableScreen} />
      <Stack.Screen name="WorkoutExecutionScreen" component={WorkoutExecutionScreen} />
      <Stack.Screen name="YogaFlowCreatorScreen" component={YogaFlowCreatorScreen} />
      <Stack.Screen name="YogaGenderSelectionScreen" component={YogaGenderSelectionScreen} />
      <Stack.Screen name="YogaLevelScreen" component={YogaLevelScreen} />
      <Stack.Screen name="YogaDurationScreen" component={YogaDurationScreen} />
      <Stack.Screen name="YogaTargetBodyScreen" component={YogaTargetBodyScreen} />
      <Stack.Screen name="YogaExecutionScreen" component={YogaExecutionScreen} />
      <Stack.Screen name="MobilityFlowCreatorScreen" component={MobilityFlowCreatorScreen} />
      <Stack.Screen name="MobilityGenderSelectionScreen" component={MobilityGenderSelectionScreen} />
      <Stack.Screen name="MobilityDurationScreen" component={MobilityDurationScreen} />
      <Stack.Screen name="MobilityBodyPartSelectionScreen" component={MobilityBodyPartSelectionScreen} />
      <Stack.Screen name="StretchingExecutionScreen" component={StretchingExecutionScreen} />
      <Stack.Screen name="StrengthTrainingFitnessLevelScreen" component={StrengthTrainingFitnessLevelScreen} />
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
