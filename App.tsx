import { LogBox } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { AppProvider, WorkoutProvider, HealthKitProvider, GoogleFitProvider, HealthConnectProvider, LocationProvider } from './src/context';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import {
  Connecting, ConnectWallet, CookiePolicy, EmailScreen, ForgotPassword, IntroScreen, LoadingScreen, LogInScreen, PasswordReset, SignUpScreen, TermsConditionsScreen, Welcome, WelcomeAnimation, WelcomeIntro, WelcomeStep,
  AccountInfo, Notification, Wallet, NotificationsSetting, PasswordSetting, InviteFriends, Giveaways, GiveawayDetails, GiveawaySuccess, Reminders,
  Membership, DeviceSync, LegendMP, LegendMPCongratulations, GiveAwayCongrats, GiveAwayThankYou,
  AiHome, HomeMenuDrawer,
  WelcomeYouSetScreen, WellnessOutlook, NutritionDataScreen, FitnessDataScreen,
} from './src/screens';
import { HealthAI, HealthAIDashboard, HealthAIHistory } from './src/screens/HealthAI';
import MentalHealthTabNavigator from './src/navigation/MentalHealthStack/MentalHealthTabNavigator';
import ChatHistorySideMenuScreen from './src/screens/MentalHealth/ChatHistorySideMenuScreen';
import MainTabNavigator from './src/navigation/MainTabNavigation';
import NewsTabNavigator from './src/navigation/NewsStack/NewsTabNavigator';
import FitnessTabNavigator from './src/navigation/FitnessStack/FitnessTabNavigator';
import NutritionTabNavigator from './src/navigation/NutritionStack/NutritionTabNavigator';
import SmartScaleTabNavigator from './src/navigation/SmartScaleStack/SmartScaleTabNavigator';
import { PaperProvider } from 'react-native-paper';
import CenterDashboardBottomNavigator from './src/navigation/CenterDashboardStack/CenterDashboardBottomNavigator';
import { STRIPE_PUBLISHABLE_KEY } from './config';
import { StripeProvider } from '@stripe/stripe-react-native';


const Stack = createStackNavigator();

const AppNavigation = () => {
  const { theme, mode } = useTheme();

  const navigationTheme = {
    ...(mode === 'dark' ? DarkTheme : DefaultTheme),
    colors: {
      ...(mode === 'dark' ? DarkTheme.colors : DefaultTheme.colors),
      background: theme.appBackground,
      card: theme.appBackground,
    },
  };

  const linking = {
    prefixes: ['https://fitness-app.denish-faldu.in'],
    config: {
      screens: {
        SignUpScreen: {
          path: 'signup',
          parse: {
            ref: (ref: string) => ref,
          },
        },
        LoadingScreen: 'loading',
        IntroScreen: 'intro',
        LogInScreen: 'login',
        TermsConditionsScreen: 'terms',
      },
    },
  };

  return (
    <NavigationContainer linking={linking} theme={navigationTheme}>
      <Stack.Navigator
        initialRouteName='LoadingScreen'
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: theme.appBackground },
        }}>
        <Stack.Screen name='LoadingScreen' component={LoadingScreen} />
        <Stack.Screen name='IntroScreen' component={IntroScreen} />
        <Stack.Screen name='LogInScreen' component={LogInScreen} />
        <Stack.Screen name='SignUpScreen' component={SignUpScreen} />
        <Stack.Screen name='TermsConditionsScreen' component={TermsConditionsScreen} />
        <Stack.Screen name='EmailScreen' component={EmailScreen} />
        <Stack.Screen name='CookiePolicy' component={CookiePolicy} />
        <Stack.Screen name='Welcome' component={Welcome} />
        <Stack.Screen name='WelcomeIntro' component={WelcomeIntro} />
        <Stack.Screen name='WelcomeAnimation' component={WelcomeAnimation} />
        <Stack.Screen name='ConnectWallet' component={ConnectWallet} />
        <Stack.Screen name='Connecting' component={Connecting} />
        <Stack.Screen name='ForgotPassword' component={ForgotPassword} />
        <Stack.Screen name='PasswordReset' component={PasswordReset} />
        <Stack.Screen name='PasswordSetting' component={PasswordSetting} />
        <Stack.Screen name='WelcomeStep' component={WelcomeStep} />
        <Stack.Screen name='WelcomeYouSetScreen' component={WelcomeYouSetScreen} />
        <Stack.Screen name='Main' component={MainTabNavigator} />
        <Stack.Screen name='AccountInfo' component={AccountInfo} />
        <Stack.Screen name='Notification' component={Notification} />
        <Stack.Screen name='Wallet' component={Wallet} />
        <Stack.Screen name='NotificationsSetting' component={NotificationsSetting} />
        <Stack.Screen name='InviteFriends' component={InviteFriends} />
        <Stack.Screen name='Giveaways' component={Giveaways} />
        <Stack.Screen name='GiveawayDetails' component={GiveawayDetails} />
        <Stack.Screen name='GiveawaySuccess' component={GiveawaySuccess} />
        <Stack.Screen name='Reminders' component={Reminders} />
        <Stack.Screen name='Membership' component={Membership} />
        <Stack.Screen name='DeviceSync' component={DeviceSync} />
        <Stack.Screen name='LegendMP' component={LegendMP} />
        <Stack.Screen name='LegendMPCongratulations' component={LegendMPCongratulations} />
        <Stack.Screen name='GiveAwayCongrats' component={GiveAwayCongrats} />
        <Stack.Screen name='GiveAwayThankYou' component={GiveAwayThankYou} />
        <Stack.Screen name='HomeMenuDrawer' component={HomeMenuDrawer}
          options={{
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
          }}
        />
        <Stack.Screen name='News' component={NewsTabNavigator} />
        <Stack.Screen name='Fitness' component={FitnessTabNavigator} />
        <Stack.Screen name='Nutrition' component={NutritionTabNavigator} />
        <Stack.Screen name='SmartScale' component={SmartScaleTabNavigator} />
        <Stack.Screen name='MentalHealthTabNavigator' component={MentalHealthTabNavigator} />
        <Stack.Screen name='ChatHistorySideMenuScreen' component={ChatHistorySideMenuScreen} />
        <Stack.Screen name='AiHome' component={AiHome} />
        <Stack.Screen name='HealthAIHistory' component={HealthAIHistory} />
        <Stack.Screen name='HealthAI' component={HealthAI}
          options={{
            cardStyleInterpolator: ({ next, layouts }) => { 
                return { cardStyle: { transform: [{ translateX: next ? next.progress.interpolate({ inputRange: [0, 1], outputRange: [0, -layouts.screen.width * 0.15] }) : 0 }] 
            }}}
        }}
        />
        <Stack.Screen name='HealthAIDashboard' component={HealthAIDashboard}
          options={{
            cardStyle: { backgroundColor: 'transparent' },
            cardStyleInterpolator: ({ current, layouts }) => ({
              cardStyle: {
                transform: [{ translateX: current.progress.interpolate({ inputRange: [0, 1], outputRange: [layouts.screen.width, 0]})}],
              },
              overlayStyle: {
                opacity: current.progress.interpolate({inputRange: [0, 1],outputRange: [0, 0.5]})
              },
            }),
            gestureEnabled: true,
            gestureDirection: 'horizontal',
          }}
        />
        <Stack.Screen name='WellnessOutlook' component={WellnessOutlook} />
        <Stack.Screen name='NutritionDataScreen' component={NutritionDataScreen} />
        <Stack.Screen name='FitnessDataScreen' component={FitnessDataScreen} />
        <Stack.Screen name="CenterDashboardBottomNavigator" component={CenterDashboardBottomNavigator} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

function App() {

  LogBox.ignoreAllLogs();

  return (
    <StripeProvider publishableKey={STRIPE_PUBLISHABLE_KEY}>
      <ThemeProvider>
        <AppProvider>
          <LocationProvider>
          <HealthKitProvider>
            <GoogleFitProvider>
              <HealthConnectProvider>
              <WorkoutProvider>
                <PaperProvider>
                  <AppNavigation />
                </PaperProvider>
              </WorkoutProvider>
              </HealthConnectProvider>
            </GoogleFitProvider>
          </HealthKitProvider>
          </LocationProvider>
        </AppProvider>
      </ThemeProvider>
    </StripeProvider>
  );
}
export default App;