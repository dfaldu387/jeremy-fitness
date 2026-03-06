import { createStackNavigator } from "@react-navigation/stack";
import { NewsDetails, NewsHomeScreen, NewsFavouritesScreen } from "@screens/News";

const Stack = createStackNavigator();

export default function NewsHomeStack() {
    return (
        <Stack.Navigator initialRouteName="NewsHome" screenOptions={{ headerShown: false }}>
            <Stack.Screen name="NewsHome" component={NewsHomeScreen} />
            <Stack.Screen name="NewsDetails" component={NewsDetails} />
            <Stack.Screen name="NewsFavouritesScreen" component={NewsFavouritesScreen} />
        </Stack.Navigator>
    );
}
