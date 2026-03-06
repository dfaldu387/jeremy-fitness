import { createStackNavigator } from "@react-navigation/stack";
import { PodcastMusicScreen, PodcastScreen, WellnessFavouritesScreen } from "@screens/News";

const Stack = createStackNavigator();

export default function NewsPodcastStack() {
    return (
        <Stack.Navigator initialRouteName="PodcastScreen" screenOptions={{ headerShown: false }}>
            <Stack.Screen name="PodcastScreen" component={PodcastScreen} />
            <Stack.Screen name="PodcastMusicScreen" component={PodcastMusicScreen} />
            <Stack.Screen name="WellnessFavouritesScreen" component={WellnessFavouritesScreen} />
        </Stack.Navigator>
    );
}
