import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { DairyWellnessFavouritesAndHistory, DairyWellnessHome } from '@screens/CenterDashboardStackScreens/DairyWellness';

const Stack = createStackNavigator();

export default function DailyWellnessStack() {
    return (
        <Stack.Navigator initialRouteName="DairyWellnessHome" screenOptions={{ headerShown: false, cardOverlayEnabled: true, }}>
            <Stack.Screen name="DairyWellnessHome" component={DairyWellnessHome}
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
            <Stack.Screen name="DairyWellnessFavouritesAndHistory" component={DairyWellnessFavouritesAndHistory}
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
