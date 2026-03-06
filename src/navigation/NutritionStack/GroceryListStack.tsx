import React from "react";
import { createStackNavigator } from "@react-navigation/stack";
import {
    GroceryFullList,
    GroceryListScreen,
    GroceryCheckHistory,
} from "@screens/Nutrition";

const Stack = createStackNavigator();

const GroceryListStack = () => {
    return (
        <Stack.Navigator initialRouteName="GroceryListScreen" screenOptions={{ headerShown: false }}>
            <Stack.Screen name="GroceryListScreen" component={GroceryListScreen} />
            <Stack.Screen name="GroceryFullList" component={GroceryFullList} />
            <Stack.Screen name="GroceryCheckHistory" component={GroceryCheckHistory} />
        </Stack.Navigator>
    );
};

export default GroceryListStack;
