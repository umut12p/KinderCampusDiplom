import React from 'react';
import { View, StyleSheet, useColorScheme, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { SettingsItem } from '../../components/SettingsItem';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '@/context/SettingsContext';

export default function SettingsIndex() {
    const router = useRouter();
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();
    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;
    const { isLoggedIn } = useAuth();

    const settingsGroups = [
        {
            title: 'Benutzerkonto',
            items: [
                {
                    label: 'Account',
                    icon: 'person-outline',
                    route: '/settings/account',
                    show: isLoggedIn,
                },
                {
                    label: 'Benachrichtigungen',
                    icon: 'notifications-outline',
                    route: '/settings/notifications',
                    show: isLoggedIn,
                },
            ]
        },
        {
            title: 'App Einstellungen',
            items: [
                {
                    label: 'Allgemein',
                    icon: 'settings-outline',
                    route: '/settings/general',
                    show: true,
                },
            ]
        }
    ];

    return (
        <ScrollView style={[styles.container, { backgroundColor: Colors[theme].background }]}>
            {settingsGroups.map((group, groupIndex) => (
                <View key={groupIndex} style={styles.group}>
                    {/* Optional: Add Group Title here if desired <Text>{group.title}</Text> */}
                    <View style={styles.section}>
                        {group.items.filter(item => item.show !== false).map((item, index) => (
                            <SettingsItem
                                key={index}
                                label={item.label}
                                iconName={item.icon as any}
                                onPress={() => router.push(item.route as any)}
                            />
                        ))}
                    </View>
                </View>
            ))}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    section: {
        marginTop: 20,
    },
    group: {
        marginBottom: 20,
    },
});
