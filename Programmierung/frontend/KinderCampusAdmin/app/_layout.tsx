import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import { AuthProvider } from '../context/AuthContext';
import { SettingsProvider, useSettings } from '../context/SettingsContext';
import { Colors } from '../constants/Colors';

function RootLayoutNav() {
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;

    return (
        <>
            <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
            <Stack
                screenOptions={{
                    headerStyle: {
                        backgroundColor: Colors[theme].background,
                    },
                    headerTintColor: Colors[theme].text,
                    headerTitleStyle: {
                        fontWeight: '600',
                    },
                    contentStyle: {
                        backgroundColor: Colors[theme].background,
                    },
                }}
            >
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen name="auth/login" options={{ headerShown: false }} />
                <Stack.Screen
                    name="news/create"
                    options={{ title: 'News erstellen', presentation: 'modal' }}
                />
                <Stack.Screen
                    name="news/[id]"
                    options={{ title: 'News bearbeiten' }}
                />
                <Stack.Screen
                    name="events/create"
                    options={{ title: 'Event erstellen', presentation: 'modal' }}
                />
                <Stack.Screen
                    name="events/[id]"
                    options={{ title: 'Event bearbeiten' }}
                />
                <Stack.Screen
                    name="meals/index"
                    options={{ title: 'Speiseplan' }}
                />
                <Stack.Screen
                    name="meals/create"
                    options={{ title: 'Speiseplan hochladen', presentation: 'modal' }}
                />
                <Stack.Screen
                    name="categories/index"
                    options={{ title: 'Kategorien' }}
                />
                <Stack.Screen
                    name="users/index"
                    options={{ title: 'Benutzer' }}
                />
                <Stack.Screen
                    name="settings/index"
                    options={{ title: 'Einstellungen' }}
                />
            </Stack>
        </>
    );
}

export default function RootLayout() {
    return (
        <SettingsProvider>
            <AuthProvider>
                <RootLayoutNav />
            </AuthProvider>
        </SettingsProvider>
    );
}
