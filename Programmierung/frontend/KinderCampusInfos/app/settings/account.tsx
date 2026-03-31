import React from 'react';
import { View, Text, StyleSheet, useColorScheme, Alert, Button } from 'react-native';
import { Colors } from '../../constants/Colors';
import { useUserProfile } from '../../hooks/useUserProfile';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '@/context/SettingsContext';

export default function AccountSettings() {
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;
    const { userProfile, loading } = useUserProfile();
    const { signOut, deleteAccount } = useAuth();

    if (loading) {
        return (
            <View style={[styles.container, { backgroundColor: Colors[theme].background }]}>
                <Text style={{ color: Colors[theme].text }}>Laden...</Text>
            </View>
        );
    }

    if (!userProfile) {
        return (
            <View style={[styles.container, { backgroundColor: Colors[theme].background }]}>
                <Text style={{ color: Colors[theme].text }}>Kein Benutzerprofil gefunden.</Text>
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: Colors[theme].background }]}>
            <View style={styles.infoContainer}>
                <Text style={[styles.label, { color: Colors[theme].text }]}>E-Mail</Text>
                <Text style={[styles.value, { color: Colors[theme].placeholder }]}>{userProfile.email}</Text>
            </View>

            <View style={styles.infoContainer}>
                <Text style={[styles.label, { color: Colors[theme].text }]}>Benutzername</Text>
                <Text style={[styles.value, { color: Colors[theme].placeholder }]}>{userProfile.display_name}</Text>
            </View>

            <View style={styles.buttonContainer}>
                {/* Add change password or delete account here if needed */}
                <Button title="Abmelden" color="#FF3B30" onPress={signOut} />
                <Button title="Konto löschen" color="#FF3B30" onPress={deleteAccount} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
    },
    infoContainer: {
        marginBottom: 20,
        paddingBottom: 10,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: '#ccc',
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 4,
    },
    value: {
        fontSize: 16,
    },
    buttonContainer: {
        marginTop: 40,
    }
});
