import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { ProfileNewsScreen, UpdatesLaunchScreen, UpdateFavouritesScreen } from '@screens/News/index';

const Stack = createStackNavigator();

export default function NewsStack() {
    return (
        <Stack.Navigator initialRouteName="ProfileNews" screenOptions={{ headerShown: false }}>
            <Stack.Screen name="ProfileNews" component={ProfileNewsScreen} />
            <Stack.Screen name="UpdatesLaunchScreen" component={UpdatesLaunchScreen} />
            <Stack.Screen name="UpdateFavouritesScreen" component={UpdateFavouritesScreen} />
        </Stack.Navigator>
    );
}
