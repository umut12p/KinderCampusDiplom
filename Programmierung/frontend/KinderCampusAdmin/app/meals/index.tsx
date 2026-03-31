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
import { useMeals } from '../../hooks/useMeals';
import { AdminListItem } from '../../components/AdminListItem';
import { Ionicons } from '@expo/vector-icons';

export default function MealsScreen() {
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();
    const { meals, loading, fetchMeals, deleteMeal } = useMeals();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;

    useFocusEffect(
        useCallback(() => {
            fetchMeals();
        }, [])
    );

    const handleDelete = (id: string, date: string) => {
        Alert.alert(
            'Speiseplan löschen',
            `Möchtest du den Speiseplan vom ${formatDate(date)} wirklich löschen?`,
            [
                { text: 'Abbrechen', style: 'cancel' },
                {
                    text: 'Löschen',
                    style: 'destructive',
                    onPress: async () => {
                        const result = await deleteMeal(id);
                        if (result.error) {
                            Alert.alert('Fehler', result.error);
                        }
                    },
                },
            ]
        );
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return `KW ${getWeekNumber(date)} - ${date.toLocaleDateString('de-DE', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        })}`;
    };

    const getWeekNumber = (date: Date) => {
        const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
        const dayNum = d.getUTCDay() || 7;
        d.setUTCDate(d.getUTCDate() + 4 - dayNum);
        const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
        return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
    };

    const renderItem = ({ item }: { item: any }) => (
        <AdminListItem
            title={formatDate(item.week_start_date)}
            subtitle="PDF-Datei"
            iconName="document"
            onPress={() => {/* Could open PDF viewer */}}
            onDelete={() => handleDelete(item.id, item.week_start_date)}
        />
    );

    return (
        <View style={[styles.container, { backgroundColor: Colors[theme].background }]}>
            <View style={styles.header}>
                <TouchableOpacity
                    style={[styles.addButton, { backgroundColor: Colors[theme].secondary }]}
                    onPress={() => router.push('/meals/create')}
                >
                    <Ionicons name="add" size={20} color="#fff" />
                    <Text style={styles.addButtonText}>Speiseplan hinzufügen</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={meals}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                refreshControl={
                    <RefreshControl refreshing={loading} onRefresh={fetchMeals} />
                }
                ListEmptyComponent={
                    !loading ? (
                        <View style={styles.emptyContainer}>
                            <Ionicons
                                name="document-outline"
                                size={64}
                                color={Colors[theme].placeholder}
                            />
                            <Text style={[styles.emptyText, { color: Colors[theme].placeholder }]}>
                                Keine Speisepläne vorhanden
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
        padding: 20,
    },
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        borderRadius: 12,
        gap: 8,
    },
    addButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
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
