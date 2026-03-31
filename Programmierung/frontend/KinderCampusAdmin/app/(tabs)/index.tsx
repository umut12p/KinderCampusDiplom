import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    useColorScheme,
    ScrollView,
    RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { AdminCard } from '../../components/AdminCard';
import { supabase } from '../../lib/supabase';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Stats {
    totalNews: number;
    publishedNews: number;
    totalEvents: number;
    upcomingEvents: number;
    totalUsers: number;
    totalCategories: number;
}

export default function DashboardScreen() {
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();
    const { isLoggedIn, isAdmin, profile, loading: authLoading } = useAuth();
    const insets = useSafeAreaInsets();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;

    const [stats, setStats] = useState<Stats>({
        totalNews: 0,
        publishedNews: 0,
        totalEvents: 0,
        upcomingEvents: 0,
        totalUsers: 0,
        totalCategories: 0,
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!authLoading && !isLoggedIn) {
            router.replace('/auth/login');
        }
    }, [authLoading, isLoggedIn]);

    useEffect(() => {
        if (isLoggedIn) {
            fetchStats();
        }
    }, [isLoggedIn]);

    const fetchStats = async () => {
        setLoading(true);
        try {
            const today = new Date().toISOString();

            const [newsRes, publishedNewsRes, eventsRes, upcomingEventsRes, usersRes, categoriesRes] = await Promise.all([
                supabase.from('news').select('id', { count: 'exact', head: true }),
                supabase.from('news').select('id', { count: 'exact', head: true }).eq('is_published', true),
                supabase.from('events').select('id', { count: 'exact', head: true }),
                supabase.from('events').select('id', { count: 'exact', head: true }).gte('event_start', today),
                supabase.from('profiles').select('id', { count: 'exact', head: true }),
                supabase.from('categories').select('id', { count: 'exact', head: true }),
            ]);

            setStats({
                totalNews: newsRes.count || 0,
                publishedNews: publishedNewsRes.count || 0,
                totalEvents: eventsRes.count || 0,
                upcomingEvents: upcomingEventsRes.count || 0,
                totalUsers: usersRes.count || 0,
                totalCategories: categoriesRes.count || 0,
            });
        } catch (error) {
            console.error('Error fetching stats:', error);
        } finally {
            setLoading(false);
        }
    };

    if (authLoading) {
        return (
            <View style={[styles.container, { backgroundColor: Colors[theme].background }]}>
                <Text style={{ color: Colors[theme].text }}>Laden...</Text>
            </View>
        );
    }

    return (
        <ScrollView
            style={[styles.container, { backgroundColor: Colors[theme].background }]}
            contentContainerStyle={[styles.content, { paddingTop: insets.top + 16 }]}
            refreshControl={
                <RefreshControl refreshing={loading} onRefresh={fetchStats} />
            }
        >
            <View style={styles.header}>
                <Text style={[styles.greeting, { color: Colors[theme].placeholder }]}>
                    Willkommen zurück
                </Text>
                <Text style={[styles.name, { color: Colors[theme].text }]}>
                    {profile?.full_name || profile?.email || 'Admin'}
                </Text>
            </View>

            <Text style={[styles.sectionTitle, { color: Colors[theme].text }]}>
                Übersicht
            </Text>

            <View style={styles.statsGrid}>
                <AdminCard
                    title="News gesamt"
                    value={stats.totalNews}
                    iconName="newspaper"
                    iconColor={Colors[theme].info}
                    onPress={() => router.push('/(tabs)/news')}
                />
                <AdminCard
                    title="Veröffentlicht"
                    value={stats.publishedNews}
                    iconName="checkmark-circle"
                    iconColor={Colors[theme].success}
                />
            </View>

            <View style={styles.statsGrid}>
                <AdminCard
                    title="Events gesamt"
                    value={stats.totalEvents}
                    iconName="calendar"
                    iconColor={Colors[theme].event}
                    onPress={() => router.push('/(tabs)/events')}
                />
                <AdminCard
                    title="Bevorstehend"
                    value={stats.upcomingEvents}
                    iconName="time"
                    iconColor={Colors[theme].warning}
                />
            </View>

            <View style={styles.statsGrid}>
                <AdminCard
                    title="Benutzer"
                    value={stats.totalUsers}
                    iconName="people"
                    iconColor={Colors[theme].secondary}
                    onPress={() => router.push('/users')}
                />
                <AdminCard
                    title="Kategorien"
                    value={stats.totalCategories}
                    iconName="pricetags"
                    iconColor="#9b59b6"
                    onPress={() => router.push('/categories')}
                />
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        padding: 20,
    },
    header: {
        marginBottom: 32,
    },
    greeting: {
        fontSize: 16,
        marginBottom: 4,
    },
    name: {
        fontSize: 28,
        fontWeight: '700',
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '600',
        marginBottom: 16,
    },
    statsGrid: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 12,
    },
});
