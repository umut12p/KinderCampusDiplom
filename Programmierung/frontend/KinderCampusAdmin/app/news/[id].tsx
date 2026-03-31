import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    useColorScheme,
    ScrollView,
    Alert,
    Switch,
    ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { useSettings } from '../../context/SettingsContext';
import { useNews } from '../../hooks/useNews';
import { AdminInput } from '../../components/AdminInput';
import { AdminButton } from '../../components/AdminButton';
import { supabase } from '../../lib/supabase';
import { News } from '../../types/supabase';

export default function EditNewsScreen() {
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();
    const { updateNews } = useNews();
    const { id } = useLocalSearchParams<{ id: string }>();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;

    const [newsItem, setNewsItem] = useState<News | null>(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [isPublished, setIsPublished] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchNewsItem();
    }, [id]);

    const fetchNewsItem = async () => {
        if (!id) return;

        try {
            const { data, error } = await supabase
                .from('news')
                .select('*')
                .eq('id', id)
                .single();

            if (error) throw error;

            setNewsItem(data);
            setTitle(data.title);
            setImageUrl(data.image_url || '');
            setIsPublished(data.is_published || false);

            // Extract description from content
            if (Array.isArray(data.content)) {
                const descItem = data.content.find((item: any) => item.type === 'description');
                if (descItem?.data?.text) {
                    setDescription(descItem.data.text);
                }
            }
        } catch (error) {
            console.error('Error fetching news:', error);
            Alert.alert('Fehler', 'News konnte nicht geladen werden');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!title.trim()) {
            Alert.alert('Fehler', 'Bitte gib einen Titel ein');
            return;
        }

        if (!id) return;

        setSaving(true);

        const content = description.trim()
            ? [{ type: 'description', data: { text: description } }]
            : null;

        const result = await updateNews(id, {
            title: title.trim(),
            content,
            image_url: imageUrl.trim() || undefined,
            is_published: isPublished,
        });

        setSaving(false);

        if (result.error) {
            Alert.alert('Fehler', result.error);
        } else {
            router.back();
        }
    };

    if (loading) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: Colors[theme].background }]}>
                <ActivityIndicator size="large" color={Colors[theme].secondary} />
            </View>
        );
    }

    return (
        <ScrollView
            style={[styles.container, { backgroundColor: Colors[theme].background }]}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
        >
            <AdminInput
                label="Titel *"
                placeholder="News-Titel eingeben"
                value={title}
                onChangeText={setTitle}
            />

            <AdminInput
                label="Beschreibung"
                placeholder="Beschreibung eingeben"
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={4}
                style={styles.textArea}
            />

            <AdminInput
                label="Bild-URL"
                placeholder="https://example.com/image.jpg"
                value={imageUrl}
                onChangeText={setImageUrl}
                keyboardType="url"
                autoCapitalize="none"
            />

            <View style={styles.switchContainer}>
                <View style={styles.switchLabel}>
                    <Text style={[styles.switchTitle, { color: Colors[theme].text }]}>
                        Veröffentlichen
                    </Text>
                    <Text style={[styles.switchSubtitle, { color: Colors[theme].placeholder }]}>
                        Sofort für alle Benutzer sichtbar
                    </Text>
                </View>
                <Switch
                    value={isPublished}
                    onValueChange={setIsPublished}
                    trackColor={{ false: Colors[theme].inputBorder, true: Colors[theme].success }}
                    thumbColor="#fff"
                />
            </View>

            <View style={styles.buttonContainer}>
                <AdminButton
                    title="Abbrechen"
                    variant="outline"
                    onPress={() => router.back()}
                    style={styles.button}
                />
                <AdminButton
                    title="Speichern"
                    onPress={handleSave}
                    loading={saving}
                    style={styles.button}
                />
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    content: {
        padding: 20,
    },
    textArea: {
        height: 120,
        textAlignVertical: 'top',
    },
    switchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 24,
        paddingVertical: 8,
    },
    switchLabel: {
        flex: 1,
    },
    switchTitle: {
        fontSize: 16,
        fontWeight: '500',
    },
    switchSubtitle: {
        fontSize: 13,
        marginTop: 2,
    },
    buttonContainer: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 8,
    },
    button: {
        flex: 1,
    },
});
