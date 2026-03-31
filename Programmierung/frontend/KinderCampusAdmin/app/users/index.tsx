import React, { useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    useColorScheme,
    FlatList,
    RefreshControl,
    Alert,
    Switch,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { useSettings } from '../../context/SettingsContext';
import { useUsers } from '../../hooks/useUsers';
import { Ionicons } from '@expo/vector-icons';

export default function UsersScreen() {
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();
    const { users, loading, fetchUsers, toggleAdminStatus } = useUsers();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;

    useFocusEffect(
        useCallback(() => {
            fetchUsers();
        }, [])
    );

    const handleToggleAdmin = async (id: string, currentStatus: boolean, name: string) => {
        const action = currentStatus ? 'entfernen' : 'hinzufügen';
        Alert.alert(
            'Admin-Rechte ändern',
            `Möchtest du ${name} Admin-Rechte ${action}?`,
            [
                { text: 'Abbrechen', style: 'cancel' },
                {
                    text: 'Bestätigen',
                    onPress: async () => {
                        const result = await toggleAdminStatus(id, !currentStatus);
                        if (result.error) {
                            Alert.alert('Fehler', result.error);
                        }
                    },
                },
            ]
        );
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('de-DE', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        });
    };

    const renderItem = ({ item }: { item: any }) => (
        <View
            style={[
                styles.userCard,
                {
                    backgroundColor: Colors[theme].card,
                    borderColor: Colors[theme].gridItemBorder,
                }
            ]}
        >
            <View style={styles.userInfo}>
                <View style={[styles.avatar, { backgroundColor: Colors[theme].secondary }]}>
                    <Text style={styles.avatarText}>
                        {item.full_name?.charAt(0) || item.email?.charAt(0) || '?'}
                    </Text>
                </View>
                <View style={styles.userDetails}>
                    <Text style={[styles.userName, { color: Colors[theme].text }]} numberOfLines={1}>
                        {item.full_name || 'Kein Name'}
                    </Text>
                    <Text style={[styles.userEmail, { color: Colors[theme].placeholder }]} numberOfLines={1}>
                        {item.email || 'Keine E-Mail'}
                    </Text>
                    <Text style={[styles.userDate, { color: Colors[theme].placeholder }]}>
                        Registriert: {formatDate(item.created_at)}
                    </Text>
                </View>
            </View>
            <View style={styles.adminToggle}>
                <Text style={[styles.adminLabel, { color: Colors[theme].text }]}>Admin</Text>
                <Switch
                    value={item.is_admin || false}
                    onValueChange={() => handleToggleAdmin(
                        item.id,
                        item.is_admin || false,
                        item.full_name || item.email || 'Benutzer'
                    )}
                    trackColor={{ false: Colors[theme].inputBorder, true: Colors[theme].success }}
                    thumbColor="#fff"
                />
            </View>
        </View>
    );

    return (
        <View style={[styles.container, { backgroundColor: Colors[theme].background }]}>
            <FlatList
                data={users}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                refreshControl={
                    <RefreshControl refreshing={loading} onRefresh={fetchUsers} />
                }
                ListEmptyComponent={
                    !loading ? (
                        <View style={styles.emptyContainer}>
                            <Ionicons
                                name="people-outline"
                                size={64}
                                color={Colors[theme].placeholder}
                            />
                            <Text style={[styles.emptyText, { color: Colors[theme].placeholder }]}>
                                Keine Benutzer vorhanden
                            </Text>
                        </View>
                    ) : null
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    list: {
        padding: 20,
        paddingBottom: 100,
    },
    userCard: {
        borderRadius: 12,
        borderWidth: 1,
        padding: 16,
        marginBottom: 12,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#fff',
    },
    userDetails: {
        flex: 1,
        marginLeft: 12,
    },
    userName: {
        fontSize: 16,
        fontWeight: '600',
    },
    userEmail: {
        fontSize: 14,
        marginTop: 2,
    },
    userDate: {
        fontSize: 12,
        marginTop: 4,
    },
    adminToggle: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 12,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: 'rgba(128, 128, 128, 0.2)',
    },
    adminLabel: {
        fontSize: 14,
        fontWeight: '500',
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 100,
    },
    emptyText: {
        fontSize: 16,
        marginTop: 16,
    },
});
