import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import {
    NutritionCoachHome, NutritionFavouritesAndHistory
} from '@screens/CenterDashboardStackScreens/NutritionCoachStackScreens';

const Stack = createStackNavigator();

export default function NutritionCoachStack() {
    return (
        <Stack.Navigator initialRouteName="NutritionCoachHome"
            screenOptions={{ headerShown: false, cardOverlayEnabled: true, }}>
            <Stack.Screen name="NutritionCoachHome"
                component={NutritionCoachHome}
                options={{
                    cardStyleInterpolator: ({ next, layouts }) => {
                        return {
                            cardStyle: {
                                transform: [{ translateX: next ? next.progress.interpolate({ inputRange: [0, 1], outputRange: [0, -layouts.screen.width * 0.15] }) : 0 }]
                            }
                        }
                    }
                }}
            />
            <Stack.Screen name="NutritionFavouritesAndHistory"
                component={NutritionFavouritesAndHistory}
                options={{
                    cardStyle: { backgroundColor: 'transparent' },
                    cardStyleInterpolator: ({ current, layouts }) => ({
                        cardStyle: {
                            transform: [{
                                translateX: current.progress.interpolate({ inputRange: [0, 1], outputRange: [layouts.screen.width, 0] }),
                            },
                            ],
                        },
                        overlayStyle: {
                            opacity: current.progress.interpolate({
                                inputRange: [0, 1],
                                outputRange: [0, 0.5],
                            }),
                        },
                    }),
                    gestureEnabled: true,
                    gestureDirection: 'horizontal',
                }}
            />
        </Stack.Navigator>
    );
}
