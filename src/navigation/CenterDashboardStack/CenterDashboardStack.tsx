import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { Favourites, CenterDashboard, RecentChats, ChatHistory, CenterFavouritesAndHistory } from '@screens/CenterDashboardStackScreens/CenterStack';

const Stack = createStackNavigator();

export default function CenterDashboardStack() {
    return (
        <Stack.Navigator initialRouteName="CenterDashboard" screenOptions={{ headerShown: false, cardOverlayEnabled: true }}>
            <Stack.Screen name="CenterDashboard" component={CenterDashboard}
                options={{
                    cardStyleInterpolator: ({ next, layouts }) => {
                        return {
                            cardStyle: {
                                transform: [{
                                    translateX: next ? next.progress.interpolate({ inputRange: [0, 1], outputRange: [0, -layouts.screen.width * 0.15] }) : 0
                                }]
                            }
                        }
                    }
                }}
            />
            <Stack.Screen name="Favourites" component={Favourites} />
            <Stack.Screen name="ChatHistory" component={ChatHistory} />
            <Stack.Screen name="RecentChats" component={RecentChats} />
            <Stack.Screen name="CenterFavouritesAndHistory" component={CenterFavouritesAndHistory}
                options={{
                    cardStyle: { backgroundColor: 'transparent' },
                    cardStyleInterpolator: ({ current, layouts }) => ({
                        cardStyle: {
                            transform: [{
                                translateX: current.progress.interpolate({ inputRange: [0, 1], outputRange: [layouts.screen.width, 0] }),
                            }],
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
