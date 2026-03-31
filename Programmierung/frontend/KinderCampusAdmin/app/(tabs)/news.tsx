import React, { useEffect, useCallback } from 'react';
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
import { useNews } from '../../hooks/useNews';
import { AdminListItem } from '../../components/AdminListItem';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function NewsScreen() {
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();
    const { news, loading, fetchNews, deleteNews } = useNews();
    const insets = useSafeAreaInsets();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;

    useFocusEffect(
        useCallback(() => {
            fetchNews();
        }, [])
    );

    const handleDelete = (id: string, title: string) => {
        Alert.alert(
            'News löschen',
            `Möchtest du "${title}" wirklich löschen?`,
            [
                { text: 'Abbrechen', style: 'cancel' },
                {
                    text: 'Löschen',
                    style: 'destructive',
                    onPress: async () => {
                        const result = await deleteNews(id);
                        if (result.error) {
                            Alert.alert('Fehler', result.error);
                        }
                    },
                },
            ]
        );
    };

    const formatDate = (dateString: string | null) => {
        if (!dateString) return 'Nicht veröffentlicht';
        return new Date(dateString).toLocaleDateString('de-DE', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const renderItem = ({ item }: { item: any }) => (
        <AdminListItem
            title={item.title}
            subtitle={formatDate(item.published_at || item.created_at)}
            iconName="newspaper"
            onPress={() => router.push(`/news/${item.id}`)}
            onEdit={() => router.push(`/news/${item.id}`)}
            onDelete={() => handleDelete(item.id, item.title)}
            badge={item.is_published ? 'Veröffentlicht' : 'Entwurf'}
            badgeColor={item.is_published ? Colors[theme].success : Colors[theme].warning}
        />
    );

    return (
        <View style={[styles.container, { backgroundColor: Colors[theme].background }]}>
            <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
                <Text style={[styles.title, { color: Colors[theme].text }]}>News</Text>
                <TouchableOpacity
                    style={[styles.addButton, { backgroundColor: Colors[theme].secondary }]}
                    onPress={() => router.push('/news/create')}
                >
                    <Ionicons name="add" size={24} color="#fff" />
                </TouchableOpacity>
            </View>

            <FlatList
                data={news}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                refreshControl={
                    <RefreshControl refreshing={loading} onRefresh={fetchNews} />
                }
                ListEmptyComponent={
                    !loading ? (
                        <View style={styles.emptyContainer}>
                            <Ionicons
                                name="newspaper-outline"
                                size={64}
                                color={Colors[theme].placeholder}
                            />
                            <Text style={[styles.emptyText, { color: Colors[theme].placeholder }]}>
                                Keine News vorhanden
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
