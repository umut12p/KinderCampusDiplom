import React, { useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    useColorScheme,
    FlatList,
    RefreshControl,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { useSettings } from '../../context/SettingsContext';
import { useEvents } from '../../hooks/useEvents';
import { AdminListItem } from '../../components/AdminListItem';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function EventsScreen() {
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();
    const { events, loading, fetchEvents, deleteEvent } = useEvents();
    const insets = useSafeAreaInsets();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;

    useFocusEffect(
        useCallback(() => {
            fetchEvents();
        }, [])
    );

    const handleDelete = (id: string, title: string) => {
        Alert.alert(
            'Event löschen',
            `Möchtest du "${title}" wirklich löschen?`,
            [
                { text: 'Abbrechen', style: 'cancel' },
                {
                    text: 'Löschen',
                    style: 'destructive',
                    onPress: async () => {
                        const result = await deleteEvent(id);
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
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const getEventStatus = (item: any) => {
        if (item.is_cancelled) return { label: 'Abgesagt', color: Colors[theme].danger };
        const now = new Date();
        const eventStart = new Date(item.event_start);
        if (eventStart > now) return { label: 'Bevorstehend', color: Colors[theme].success };
        return { label: 'Vergangen', color: Colors[theme].placeholder };
    };

    const renderItem = ({ item }: { item: any }) => {
        const status = getEventStatus(item);
        return (
            <AdminListItem
                title={item.title}
                subtitle={`${formatDate(item.event_start)}${item.location ? ` • ${item.location}` : ''}`}
                iconName="calendar"
                onPress={() => router.push(`/events/${item.id}`)}
                onEdit={() => router.push(`/events/${item.id}`)}
                onDelete={() => handleDelete(item.id, item.title)}
                badge={status.label}
                badgeColor={status.color}
            />
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: Colors[theme].background }]}>
            <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
                <Text style={[styles.title, { color: Colors[theme].text }]}>Events</Text>
                <TouchableOpacity
                    style={[styles.addButton, { backgroundColor: Colors[theme].secondary }]}
                    onPress={() => router.push('/events/create')}
                >
                    <Ionicons name="add" size={24} color="#fff" />
                </TouchableOpacity>
            </View>

            <FlatList
                data={events}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                refreshControl={
                    <RefreshControl refreshing={loading} onRefresh={fetchEvents} />
                }
                ListEmptyComponent={
                    !loading ? (
                        <View style={styles.emptyContainer}>
                            <Ionicons
                                name="calendar-outline"
                                size={64}
                                color={Colors[theme].placeholder}
                            />
                            <Text style={[styles.emptyText, { color: Colors[theme].placeholder }]}>
                                Keine Events vorhanden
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
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingBottom: 16,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
    },
    addButton: {
        width: 44,
        height: 44,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    list: {
        paddingHorizontal: 20,
        paddingBottom: 100,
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
