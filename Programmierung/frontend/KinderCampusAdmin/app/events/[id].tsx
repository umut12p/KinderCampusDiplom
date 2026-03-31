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
import { useEvents } from '../../hooks/useEvents';
import { AdminInput } from '../../components/AdminInput';
import { AdminButton } from '../../components/AdminButton';
import { supabase } from '../../lib/supabase';
import { Event } from '../../types/supabase';

export default function EditEventScreen() {
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();
    const { updateEvent } = useEvents();
    const { id } = useLocalSearchParams<{ id: string }>();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;

    const [eventItem, setEventItem] = useState<Event | null>(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [location, setLocation] = useState('');
    const [eventStartDate, setEventStartDate] = useState('');
    const [eventStartTime, setEventStartTime] = useState('');
    const [eventEndDate, setEventEndDate] = useState('');
    const [eventEndTime, setEventEndTime] = useState('');
    const [contactPerson, setContactPerson] = useState('');
    const [maxParticipants, setMaxParticipants] = useState('');
    const [isCancelled, setIsCancelled] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchEventItem();
    }, [id]);

    const fetchEventItem = async () => {
        if (!id) return;

        try {
            const { data, error } = await supabase
                .from('events')
                .select('*')
                .eq('id', id)
                .single();

            if (error) throw error;

            setEventItem(data);
            setTitle(data.title);
            setImageUrl(data.image_url || '');
            setLocation(data.location || '');
            setContactPerson(data.contact_person || '');
            setMaxParticipants(data.max_participants?.toString() || '');
            setIsCancelled(data.is_cancelled || false);

            // Parse dates
            if (data.event_start) {
                const start = new Date(data.event_start);
                setEventStartDate(start.toISOString().split('T')[0]);
                setEventStartTime(start.toTimeString().slice(0, 5));
            }
            if (data.event_end) {
                const end = new Date(data.event_end);
                setEventEndDate(end.toISOString().split('T')[0]);
                setEventEndTime(end.toTimeString().slice(0, 5));
            }

            // Extract description from content
            if (Array.isArray(data.content)) {
                const descItem = data.content.find((item: any) => item.type === 'description');
                if (descItem?.data?.text) {
                    setDescription(descItem.data.text);
                }
            }
        } catch (error) {
            console.error('Error fetching event:', error);
            Alert.alert('Fehler', 'Event konnte nicht geladen werden');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!title.trim()) {
            Alert.alert('Fehler', 'Bitte gib einen Titel ein');
            return;
        }

        if (!eventStartDate || !eventStartTime) {
            Alert.alert('Fehler', 'Bitte gib Startdatum und -uhrzeit ein');
            return;
        }

        if (!id) return;

        setSaving(true);

        const content = description.trim()
            ? [{ type: 'description', data: { text: description } }]
            : null;

        const eventStart = new Date(`${eventStartDate}T${eventStartTime}`).toISOString();
        let eventEnd: string | undefined;
        if (eventEndDate && eventEndTime) {
            eventEnd = new Date(`${eventEndDate}T${eventEndTime}`).toISOString();
        }

        const result = await updateEvent(id, {
            title: title.trim(),
            content,
            image_url: imageUrl.trim() || undefined,
            location: location.trim() || undefined,
            event_start: eventStart,
            event_end: eventEnd,
            contact_person: contactPerson.trim() || undefined,
            max_participants: maxParticipants ? parseInt(maxParticipants) : undefined,
            is_cancelled: isCancelled,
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
                placeholder="Event-Titel eingeben"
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

            <AdminInput
                label="Ort"
                placeholder="z.B. Aula, Raum 101"
                value={location}
                onChangeText={setLocation}
            />

            <Text style={[styles.sectionTitle, { color: Colors[theme].text }]}>
                Startdatum und -uhrzeit *
            </Text>
            <View style={styles.row}>
                <View style={styles.halfInput}>
                    <AdminInput
                        placeholder="YYYY-MM-DD"
                        value={eventStartDate}
                        onChangeText={setEventStartDate}
                    />
                </View>
                <View style={styles.halfInput}>
                    <AdminInput
                        placeholder="HH:MM"
                        value={eventStartTime}
                        onChangeText={setEventStartTime}
                    />
                </View>
            </View>

            <Text style={[styles.sectionTitle, { color: Colors[theme].text }]}>
                Enddatum und -uhrzeit (optional)
            </Text>
            <View style={styles.row}>
                <View style={styles.halfInput}>
                    <AdminInput
                        placeholder="YYYY-MM-DD"
                        value={eventEndDate}
                        onChangeText={setEventEndDate}
                    />
                </View>
                <View style={styles.halfInput}>
                    <AdminInput
                        placeholder="HH:MM"
                        value={eventEndTime}
                        onChangeText={setEventEndTime}
                    />
                </View>
            </View>

            <AdminInput
                label="Kontaktperson"
                placeholder="Name der Kontaktperson"
                value={contactPerson}
                onChangeText={setContactPerson}
            />

            <AdminInput
                label="Max. Teilnehmer"
                placeholder="z.B. 50"
                value={maxParticipants}
                onChangeText={setMaxParticipants}
                keyboardType="numeric"
            />

            <View style={styles.switchContainer}>
                <View style={styles.switchLabel}>
                    <Text style={[styles.switchTitle, { color: Colors[theme].text }]}>
                        Abgesagt
                    </Text>
                    <Text style={[styles.switchSubtitle, { color: Colors[theme].placeholder }]}>
                        Event als abgesagt markieren
                    </Text>
                </View>
                <Switch
                    value={isCancelled}
                    onValueChange={setIsCancelled}
                    trackColor={{ false: Colors[theme].inputBorder, true: Colors[theme].danger }}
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
        paddingBottom: 40,
    },
    textArea: {
        height: 120,
        textAlignVertical: 'top',
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 8,
    },
    row: {
        flexDirection: 'row',
        gap: 12,
    },
    halfInput: {
        flex: 1,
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
