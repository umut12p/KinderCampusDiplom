
import { useLocalSearchParams, Stack, router } from 'expo-router';
import { useAuth } from '../../../context/AuthContext';
import { useFavorites } from '../../../hooks/useFavorites';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert, useColorScheme, Dimensions, Share } from 'react-native';
import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { Colors } from '../../../constants/Colors';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import RenderHtml from 'react-native-render-html';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

interface Category {
    id: string;
    name: string;
}

import { useSettings } from '../../../context/SettingsContext';

export default function ContentDetail() {
    const { type, id } = useLocalSearchParams<{ type: 'event' | 'info'; id: string }>();
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;
    const insets = useSafeAreaInsets();

    const [item, setItem] = useState<any>(null);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const { user, isLoggedIn } = useAuth();
    const { toggleFavorite, isFavorited } = useFavorites();
    const [isRegistered, setIsRegistered] = useState(false);
    const [registrationId, setRegistrationId] = useState<string | null>(null);

    useEffect(() => {
        if (id && type) {
            fetchDetails();
        }
    }, [id, type, user]);

    const fetchDetails = async () => {
        setLoading(true);
        try {
            const table = type === 'event' ? 'events' : 'news';

            // 1. Fetch Item Details
            const { data: itemData, error: itemError } = await supabase
                .from(table)
                .select('*')
                .eq('id', id)
                .single();

            if (itemError) throw itemError;
            setItem(itemData);

            // 2. Fetch Categories
            const joinTable = type === 'event' ? 'event_categories' : 'news_categories';
            const foreignKey = type === 'event' ? 'event_id' : 'news_id';

            const { data: catData, error: catError } = await supabase
                .from(joinTable)
                .select(`
                    category: categories (
                        id,
                        name
                    )
                `)
                .eq(foreignKey, id);

            if (!catError && catData) {
                const flats = catData.map((d: any) => d.category).filter(Boolean);
                setCategories(flats);
            }

            // 3. Check registration
            if (type === 'event' && user) {
                const { data: regData, error: regError } = await supabase
                    .from('event_registrations')
                    .select('id')
                    .eq('event_id', id)
                    .eq('user_id', user.id)
                    .single();

                if (regData) {
                    setIsRegistered(true);
                    setRegistrationId(regData.id);
                } else {
                    setIsRegistered(false);
                    setRegistrationId(null);
                }
            }

        } catch (err) {
            console.error('Error fetching details:', err);
            Alert.alert('Fehler', 'Konnte Inhalt nicht laden.');
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async () => {
        if (!isLoggedIn || !user) {
            return;
        }

        try {
            if (isRegistered) {
                // Unregister
                const { error } = await supabase
                    .from('event_registrations')
                    .delete()
                    .eq('event_id', id)
                    .eq('user_id', user.id);

                if (error) throw error;
                setIsRegistered(false);
                setRegistrationId(null);
            } else {
                // Register
                const { data, error } = await supabase
                    .from('event_registrations')
                    .insert({
                        event_id: id,
                        user_id: user.id,
                        status: 'confirmed'
                    })
                    .select()
                    .single();

                if (error) throw error;
                setIsRegistered(true);
                if (data) setRegistrationId(data.id);
            }
        } catch (err: any) {
            console.error('Registration error:', err);
            Alert.alert('Fehler', err.message || 'Aktion fehlgeschlagen.');
        }
    };

    if (loading) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: Colors[theme].background }]}>
                <ActivityIndicator size="large" color={Colors[theme].tint} />
            </View>
        );
    }

    if (!item) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: Colors[theme].background }]}>
                <Text style={{ color: Colors[theme].text }}>Inhalt nicht gefunden.</Text>
            </View>
        );
    }

    // Prepare content for rendering
    const contentBlocks = Array.isArray(item.content) ? item.content : [];

    // Helper to render formatting
    const renderContentBlock = (block: any, index: number) => {
        switch (block.type) {
            case 'header':
                return (
                    <Text key={index} style={[styles.contentHeader, { color: Colors[theme].text }]}>
                        {block.data.text}
                    </Text>
                );
            case 'text':
                return (
                    <View key={index} style={styles.htmlContainer}>
                        <RenderHtml
                            contentWidth={width - 32}
                            source={{ html: block.data.text }}
                            baseStyle={{ color: Colors[theme].text, fontSize: 16, lineHeight: 24 }}
                            tagsStyles={{
                                a: { color: Colors[theme].tint, textDecorationLine: 'underline' },
                                b: { fontWeight: 'bold' }
                            }}
                        />
                    </View>
                );
            case 'table':
                const headers = block.data.content[0];
                const rows = block.data.content.slice(1);
                return (
                    <View key={index} style={[styles.tableContainer, { borderColor: Colors[theme].separator }]}>
                        {block.data.withHeadings && (
                            <View style={[styles.tableRow, styles.tableHeaderRow, { backgroundColor: Colors[theme].badge }]}>
                                {headers.map((h: string, i: number) => (
                                    <Text key={i} style={[styles.tableCell, styles.tableHeaderCell, { color: Colors[theme].text, width: `${100 / headers.length}%` }]}>
                                        {h}
                                    </Text>
                                ))}
                            </View>
                        )}
                        {rows.map((row: string[], rIndex: number) => (
                            <View key={rIndex} style={[styles.tableRow, { borderBottomColor: Colors[theme].separator }]}>
                                {row.map((cell: string, cIndex: number) => (
                                    <Text key={cIndex} style={[styles.tableCell, { color: Colors[theme].text, width: `${100 / row.length}%` }]}>
                                        {cell}
                                    </Text>
                                ))}
                            </View>
                        ))}
                    </View>
                );
            case 'image':
                return (
                    <View key={index} style={styles.inlineImageContainer}>
                        <Image
                            source={{ uri: block.data.url }}
                            style={[
                                styles.inlineImage,
                                block.data.isStretched ? { height: 250 } : { height: 200, resizeMode: 'contain' },
                                block.data.withBorder ? { borderWidth: 1, borderColor: Colors[theme].separator } : {}
                            ]}
                            contentFit="cover"
                        />
                        {block.data.caption && (
                            <Text style={[styles.caption, { color: Colors[theme].placeholder }]}>{block.data.caption}</Text>
                        )}
                    </View>
                );
            default:
                return null;
        }
    };

    const handleShare = async () => {
        try {
            let message = `${item.title}`;
            if (type === 'event') {
                if (item.event_start) {
                    const startDate = new Date(item.event_start);
                    const dateStr = startDate.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
                    const timeStr = startDate.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
                    message += `\nDatum: ${dateStr} um ${timeStr}`;
                }
                if (item.location) {
                    message += `\nOrt: ${item.location}`;
                }
            }

            const result = await Share.share({
                message: message,
                title: item.title, // iOS only
            });

            if (result.action === Share.sharedAction) {
                if (result.activityType) {
                    // shared with activity type of result.activityType
                } else {
                    // shared
                }
            } else if (result.action === Share.dismissedAction) {
                // dismissed
            }
        } catch (error: any) {
            Alert.alert(error.message);
        }
    };

    // Date formatting
    const startDate = type === 'event' ? new Date(item.event_start) : new Date(item.published_at);
    const dateStr = startDate.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const timeStr = startDate.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
    const endDate = item.event_end ? new Date(item.event_end) : null;
    const endTimeStr = endDate ? endDate.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) : '';

    let displayDate = `${dateStr}, ${timeStr}`;
    if (endDate) {
        if (startDate.toDateString() === endDate.toDateString()) {
            displayDate += ` - ${endTimeStr}`;
        } else {
            displayDate += ` - ${endDate.toLocaleDateString('de-DE')} ${endTimeStr}`;
        }
    }


    return (
        <View style={{ flex: 1, backgroundColor: Colors[theme].background }}>
            <Stack.Screen options={{ headerShown: false }} />

            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 50 }}>
                {/* Header Image Section */}
                <View style={styles.imageHeaderContainer}>
                    <Image
                        source={{ uri: item.image_url }}
                        style={styles.headerImage}
                        contentFit="cover"
                        transition={500}
                    />
                    <LinearGradient
                        colors={['transparent', Colors[theme].background]}
                        style={styles.gradientOverlay}
                        start={{ x: 0.5, y: 0.5 }}
                        end={{ x: 0.5, y: 1 }}
                    />

                    {/* Back Button */}
                    <TouchableOpacity
                        style={[styles.backButton, { top: insets.top + 10 }]}
                        activeOpacity={0.7}
                        onPress={() => router.back()}
                    >
                        <Ionicons name="arrow-back" size={24} color="#FFF" />
                    </TouchableOpacity>

                    {/* Share Button */}
                    <TouchableOpacity
                        style={[styles.shareButton, { top: insets.top + 10 }]}
                        activeOpacity={0.7}
                        onPress={handleShare}
                    >
                        <Ionicons name="share-outline" size={24} color="#FFF" />
                    </TouchableOpacity>

                    {/* Favorite Button */}
                    <TouchableOpacity
                        style={[styles.favoriteButton, { top: insets.top + 10 }]}
                        activeOpacity={0.7}
                        onPress={() => toggleFavorite(id, type)}
                        disabled={!isLoggedIn}
                    >
                        <Ionicons
                            name={isFavorited(id) ? "star" : "star-outline"}
                            size={24}
                            color={!isLoggedIn ? 'rgba(255,255,255,0.5)' : (isFavorited(id) ? '#FFD700' : '#FFF')}
                        />
                    </TouchableOpacity>
                </View>

                <View style={styles.headerContent}>
                    <Text style={[styles.mainTitle, { color: Colors[theme].text }]}>{item.title}</Text>
                </View>

                {/* Categories Row */}
                <View style={styles.metaRow}>
                    <View style={[styles.typePill, { backgroundColor: type === 'event' ? Colors[theme].event : Colors[theme].info }]}>
                        <Ionicons name={type === 'event' ? "calendar-outline" : "document-text-outline"} size={14} color="#000" />
                        <Text style={styles.pillText}>{type === 'event' ? 'Event' : 'Info'}</Text>
                    </View>

                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 16 }}>
                        {categories.map(cat => (
                            <View key={cat.id} style={[styles.categoryPill, { borderColor: Colors[theme].separator }]}>
                                <Text style={[styles.pillText, { color: Colors[theme].text }]}>{cat.name}</Text>
                            </View>
                        ))}
                    </ScrollView>
                </View>

                {/* Info Section for Events */}
                <View style={styles.infoSection}>
                    <View style={styles.infoRow}>
                        <Ionicons name="time-outline" size={20} color={Colors[theme].text} />
                        <Text style={[styles.infoText, { color: Colors[theme].text }]}>{displayDate}</Text>
                    </View>

                    {type === 'event' && item.location && (
                        <View style={styles.infoRow}>
                            <Ionicons name="location-outline" size={20} color={Colors[theme].text} />
                            <Text style={[styles.infoText, { color: Colors[theme].text }]}>{item.location}</Text>
                        </View>
                    )}

                    {type === 'event' && (
                        <TouchableOpacity
                            style={[
                                styles.registerButton,
                                !isLoggedIn
                                    ? { backgroundColor: Colors[theme].badge, opacity: 0.7 }
                                    : (isRegistered ? { backgroundColor: '#FF3B30' } : { backgroundColor: Colors[theme].secondary })
                            ]}
                            onPress={handleRegister}
                            disabled={!isLoggedIn}
                        >
                            <Text style={[
                                styles.registerButtonText,
                                !isLoggedIn && { color: Colors[theme].placeholder }
                            ]}>
                                {isRegistered ? 'Abmelden' : 'Anmelden'}
                            </Text>
                        </TouchableOpacity>
                    )}
                </View>

                <View style={[styles.divider, { backgroundColor: Colors[theme].separator }]} />

                {/* Content Parsing */}
                <View style={styles.contentBody}>
                    {contentBlocks.map((block: any, index: number) => renderContentBlock(block, index))}
                </View>

            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    imageHeaderContainer: {
        height: 270,
        width: '100%',
        position: 'relative',
    },
    headerImage: {
        width: '100%',
        height: '100%',
    },
    gradientOverlay: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: '60%', // Adjust gradient height
    },
    headerContent: {
        paddingHorizontal: 16,
        marginTop: 16,
    },
    mainTitle: {
        fontSize: 28,
        fontWeight: 'bold',
    },
    backButton: {
        position: 'absolute',
        left: 16,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
    },
    shareButton: {
        position: 'absolute',
        right: 64, // Positioned to the left of the favorite button
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
    },
    favoriteButton: {
        position: 'absolute',
        right: 16,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        marginTop: 16,
        marginBottom: 16,
        gap: 12,
    },
    typePill: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        gap: 6,
    },
    categoryPill: {
        borderWidth: 1,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    pillText: {
        fontSize: 14,
        fontWeight: '600',
    },
    infoSection: {
        paddingHorizontal: 16,
        gap: 12,
        marginBottom: 16,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    infoText: {
        fontSize: 16,
    },
    registerButton: {
        marginTop: 8,
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: 'center',
    },
    registerButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    divider: {
        height: 1,
        width: '100%',
        marginVertical: 16,
        opacity: 0.5,
    },
    contentBody: {
        paddingHorizontal: 16,
    },
    contentHeader: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 12,
        marginTop: 8,
    },
    htmlContainer: {
        marginBottom: 12,
    },
    tableContainer: {
        borderWidth: 1,
        borderRadius: 8,
        marginBottom: 16,
        overflow: 'hidden',
    },
    tableRow: {
        flexDirection: 'row',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: 'transparent', // Overridden
    },
    tableHeaderRow: {
        borderBottomWidth: 0,
    },
    tableCell: {
        paddingHorizontal: 8,
        fontSize: 14,
    },
    tableHeaderCell: {
        fontWeight: 'bold',
    },
    inlineImageContainer: {
        marginBottom: 16,
        alignItems: 'center',
    },
    inlineImage: {
        width: '100%',
        borderRadius: 8,
    },
    caption: {
        fontStyle: 'italic',
        marginTop: 8,
        fontSize: 14,
        textAlign: 'center',
    }
});
