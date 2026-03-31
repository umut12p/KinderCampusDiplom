import { Stack, useRouter } from 'expo-router';
import { useColorScheme, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import { useSettings } from '../../context/SettingsContext';

export default function SettingsLayout() {
    const router = useRouter();
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;

    return (
        <Stack
            screenOptions={{
                headerBackButtonDisplayMode: "minimal",
                headerStyle: { backgroundColor: Colors[theme].background },
                headerTitleStyle: { color: Colors[theme].text },
            }}
        >
            <Stack.Screen
                name="index"
                options={{
                    title: 'Einstellungen',
                    headerLeft: () => (
                        <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 10, marginLeft: -15 }}>
                            <Ionicons name="chevron-back" size={28} color={Colors[theme].secondary} />
                        </TouchableOpacity>
                    ),
                }}
            />
            <Stack.Screen name="account" options={{ title: 'Account' }} />
            <Stack.Screen name="notifications" options={{ title: 'Benachrichtigungen' }} />
            <Stack.Screen name="general" options={{ title: 'Allgemein' }} />
        </Stack>
    );
}
