import React from 'react'
import { createStackNavigator } from '@react-navigation/stack';
import { Profile } from '@screens/index';

const Stack = createStackNavigator();

const ProfileStack = () => {
  return (
    <Stack.Navigator initialRouteName='Profile' screenOptions={{ headerShown: false}}>
      <Stack.Screen name='Profile' component={Profile} />
    </Stack.Navigator>
  )
}

export default ProfileStack