import { createStackNavigator } from "@react-navigation/stack";
import { FoodLog, NutritionDashboard, AddedManualFoodWithNutritionData, ManualFoodEntryNutritionDetail } from "@screens/Nutrition";

const Stack = createStackNavigator();

export default function FoodLogStack() {
    return (
        <Stack.Navigator initialRouteName="FoodLog" screenOptions={{ headerShown: false }}>
            <Stack.Screen name="FoodLog" component={FoodLog} />
            <Stack.Screen name="NutritionDashboard" component={NutritionDashboard} />
            <Stack.Screen name="AddedManualFoodWithNutritionData" component={AddedManualFoodWithNutritionData} />
            <Stack.Screen name="ManualFoodEntryNutritionDetail" component={ManualFoodEntryNutritionDetail} />
        </Stack.Navigator>
    );
}
