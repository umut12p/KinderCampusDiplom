import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    useColorScheme,
    ScrollView,
    Alert,
    Switch,
} from 'react-native';
import { router } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { useSettings } from '../../context/SettingsContext';
import { useNews } from '../../hooks/useNews';
import { AdminInput } from '../../components/AdminInput';
import { AdminButton } from '../../components/AdminButton';

export default function CreateNewsScreen() {
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();
    const { createNews } = useNews();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [isPublished, setIsPublished] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleCreate = async () => {
        if (!title.trim()) {
            Alert.alert('Fehler', 'Bitte gib einen Titel ein');
            return;
        }

        setLoading(true);

        const content = description.trim()
            ? [{ type: 'description', data: { text: description } }]
            : null;

        const result = await createNews({
            title: title.trim(),
            content,
            image_url: imageUrl.trim() || undefined,
            is_published: isPublished,
        });

        setLoading(false);

        if (result.error) {
            Alert.alert('Fehler', result.error);
        } else {
            router.back();
        }
    };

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
                    title="Erstellen"
                    onPress={handleCreate}
                    loading={loading}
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
