import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthProvider } from '../context/AuthContext';
import { useColorScheme } from 'react-native';
import { Colors } from '../constants/Colors';
import { SettingsProvider, useSettings } from '../context/SettingsContext';
import { NotificationProvider } from '../context/NotificationContext';

export default function RootLayout() {
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <SettingsProvider>
                <AuthProvider>
                    <NotificationProvider>
                        <RootLayoutNav />
                    </NotificationProvider>
                </AuthProvider>
            </SettingsProvider>
        </GestureHandlerRootView>
    );
}

function RootLayoutNav() {
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;

    return (
        <>
            <StatusBar style={settingsTheme === 'dark' || (settingsTheme === 'system' && colorScheme === 'dark') ? 'light' : 'dark'} />
            <Stack
                screenOptions={{
                    headerBackButtonDisplayMode: "minimal",
                    headerStyle: { backgroundColor: Colors[theme].background },
                    headerTitleStyle: { color: Colors[theme].text },
                }}
            >
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen name="settings" options={{ headerShown: false }} />
                <Stack.Screen name="content/[type]/[id]" options={{ headerShown: false }} />
            </Stack>
        </>
    );
}
