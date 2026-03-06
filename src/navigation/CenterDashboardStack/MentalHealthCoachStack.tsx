import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { MentalHealthCoachHistory, MentalHealthCoachHome } from '@screens/CenterDashboardStackScreens/MentalHealthCoachStackScreens';

const Stack = createStackNavigator();

export default function MentalHealthCoachStack() {
    return (
        <Stack.Navigator initialRouteName="MentalHealthCoachHome" screenOptions={{ headerShown: false, cardOverlayEnabled: true, }}>
            <Stack.Screen name="MentalHealthCoachHome" component={MentalHealthCoachHome}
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
            <Stack.Screen name="MentalHealthCoachHistory" component={MentalHealthCoachHistory}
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
