import React, { useEffect, useState } from 'react';
import { View, Switch, StyleSheet, useColorScheme, Text, ActivityIndicator } from 'react-native';
import { Colors } from '../../constants/Colors';
import { useUserProfile } from '../../hooks/useUserProfile';
import { SettingsItem } from '../../components/SettingsItem';

import { useNotifications } from '../../context/NotificationContext';
import { useSettings } from '@/context/SettingsContext';
// ... imports

export default function NotificationSettings() {
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;
    const { userProfile, updatePushSettings, loading } = useUserProfile();
    const { registerForPushNotifications } = useNotifications();

    const [enabled, setEnabled] = useState(false);

    useEffect(() => {
        if (userProfile?.push_settings) {
            setEnabled(userProfile.push_settings.notifications_enabled);
        }
    }, [userProfile]);

    const handleToggle = async (value: boolean) => {
        setEnabled(value);
        if (value) {
            // Trigger permission request / registration when enabled
            registerForPushNotifications();
        }

        try {
            await updatePushSettings({
                notifications_enabled: value,
                notification_types: userProfile?.push_settings?.notification_types || [],
            });
        } catch (e) {
            alert('Fehler beim Speichern der Einstellungen');
            setEnabled(!value);
        }
    };

    if (loading && !userProfile) {
        return (
            <View style={[styles.container, { backgroundColor: Colors[theme].background, justifyContent: 'center' }]}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: Colors[theme].background }]}>
            <View style={styles.sectionHeader}>
                <Text style={[styles.sectionHeaderText, { color: Colors[theme].text }]}>Benachrichtigungen</Text>
            </View>
            <SettingsItem
                label="Benachrichtigungen aktivieren"
                onPress={() => handleToggle(!enabled)}
                showChevron={false}
                rightElement={
                    <Switch
                        value={enabled}
                        onValueChange={handleToggle}
                        trackColor={{ false: Colors[theme].placeholder, true: Colors[theme].secondary }}
                    />
                }
            />

            {enabled && (
                <>
                    <View style={styles.sectionHeader}>
                        <Text style={[styles.sectionHeaderText, { color: Colors[theme].text }]}>erhalten für</Text>
                    </View>
                    <NotificationTypeToggle
                        label="Neue Veranstaltungen"
                        type="new_event"
                        userProfile={userProfile}
                        updatePushSettings={updatePushSettings}
                        theme={theme}
                    />
                    <NotificationTypeToggle
                        label="Abgesagte Veranstaltungen"
                        type="event_cancelled"
                        userProfile={userProfile}
                        updatePushSettings={updatePushSettings}
                        theme={theme}
                    />
                    <NotificationTypeToggle
                        label="Neuigkeiten"
                        type="new_info"
                        userProfile={userProfile}
                        updatePushSettings={updatePushSettings}
                        theme={theme}
                    />
                    <NotificationTypeToggle
                        label="Speiseplan Updates"
                        type="meal_plan_update"
                        userProfile={userProfile}
                        updatePushSettings={updatePushSettings}
                        theme={theme}
                    />
                </>
            )}
        </View>
    );
}

// Helper component for individual types
function NotificationTypeToggle({ label, type, userProfile, updatePushSettings, theme }: any) {
    const isEnabled = userProfile?.push_settings?.notification_types?.includes(type) ?? false;
    const [toggled, setToggled] = useState(isEnabled);

    useEffect(() => {
        setToggled(userProfile?.push_settings?.notification_types?.includes(type) ?? false);
    }, [userProfile]);

    const handleTypeToggle = async (value: boolean) => {
        setToggled(value);
        try {
            const currentTypes = userProfile?.push_settings?.notification_types || [];
            let newTypes;
            if (value) {
                newTypes = [...currentTypes, type];
            } else {
                newTypes = currentTypes.filter((t: string) => t !== type);
            }
            // Dedup
            newTypes = [...new Set(newTypes)];

            await updatePushSettings({
                notifications_enabled: userProfile?.push_settings?.notifications_enabled ?? true,
                notification_types: newTypes,
            });
        } catch (e) {
            console.error(e);
            setToggled(!value);
        }
    };

    return (
        <SettingsItem
            label={label}
            onPress={() => handleTypeToggle(!toggled)}
            showChevron={false}
            rightElement={
                <Switch
                    value={toggled}
                    onValueChange={handleTypeToggle}
                    trackColor={{ false: Colors[theme].placeholder, true: Colors[theme].secondary }}
                />
            }
        />
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    sectionHeader: {
        padding: 16,
        paddingBottom: 8,
    },
    sectionHeaderText: {
        fontSize: 14,
        textTransform: 'uppercase',
        opacity: 0.6,
        fontWeight: '600',
    },
});
