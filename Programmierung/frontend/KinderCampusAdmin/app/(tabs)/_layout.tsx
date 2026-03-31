import { Tabs } from 'expo-router';
import { useColorScheme } from 'react-native';
import { TabBar } from '../../components/tabBar';
import { Colors } from '../../constants/Colors';
import { useSettings } from '../../context/SettingsContext';

export default function TabLayout() {
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;

    return (
        <Tabs
            tabBar={props => <TabBar {...props} />}
            screenOptions={{
                headerShown: false,
                sceneStyle: { backgroundColor: Colors[theme].background },
                tabBarActiveTintColor: Colors[theme].tabIconSelected,
                tabBarInactiveTintColor: Colors[theme].tabIconDefault,
                tabBarStyle: { backgroundColor: Colors[theme].tabBarBackground },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{ title: 'Dashboard' }}
            />
            <Tabs.Screen
                name="news"
                options={{ title: 'News' }}
            />
            <Tabs.Screen
                name="events"
                options={{ title: 'Events' }}
            />
            <Tabs.Screen
                name="more"
                options={{ title: 'Mehr' }}
            />
        </Tabs>
    );
}
