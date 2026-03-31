import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    useColorScheme,
    ScrollView,
    Alert,
    TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { Colors } from '../../constants/Colors';
import { useSettings } from '../../context/SettingsContext';
import { useMeals } from '../../hooks/useMeals';
import { AdminInput } from '../../components/AdminInput';
import { AdminButton } from '../../components/AdminButton';
import { Ionicons } from '@expo/vector-icons';

export default function CreateMealScreen() {
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();
    const { createMeal, uploadMealFile } = useMeals();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;

    const [weekStartDate, setWeekStartDate] = useState('');
    const [selectedFile, setSelectedFile] = useState<{ uri: string; name: string } | null>(null);
    const [loading, setLoading] = useState(false);

    const handlePickDocument = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: 'application/pdf',
                copyToCacheDirectory: true,
            });

            if (!result.canceled && result.assets && result.assets.length > 0) {
                setSelectedFile({
                    uri: result.assets[0].uri,
                    name: result.assets[0].name,
                });
            }
        } catch (error) {
            console.error('Error picking document:', error);
            Alert.alert('Fehler', 'Dokument konnte nicht ausgewählt werden');
        }
    };

    const handleCreate = async () => {
        if (!weekStartDate) {
            Alert.alert('Fehler', 'Bitte gib das Startdatum der Woche ein');
            return;
        }

        if (!selectedFile) {
            Alert.alert('Fehler', 'Bitte wähle eine PDF-Datei aus');
            return;
        }

        setLoading(true);

        // Upload file
        const fileName = `meal_${weekStartDate}_${Date.now()}.pdf`;
        const uploadResult = await uploadMealFile(selectedFile.uri, fileName);

        if (uploadResult.error) {
            setLoading(false);
            Alert.alert('Fehler', uploadResult.error);
            return;
        }

        // Create meal entry
        const result = await createMeal({
            file_url: uploadResult.url!,
            week_start_date: weekStartDate,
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
                label="Wochenstart (Montag) *"
                placeholder="YYYY-MM-DD"
                value={weekStartDate}
                onChangeText={setWeekStartDate}
            />

            <Text style={[styles.label, { color: Colors[theme].text }]}>PDF-Datei *</Text>
            <TouchableOpacity
                style={[
                    styles.filePickerButton,
                    {
                        backgroundColor: Colors[theme].inputBackground,
                        borderColor: Colors[theme].inputBorder,
                    }
                ]}
                onPress={handlePickDocument}
            >
                <Ionicons
                    name={selectedFile ? "document" : "document-outline"}
                    size={24}
                    color={selectedFile ? Colors[theme].success : Colors[theme].placeholder}
                />
                <Text style={[
                    styles.filePickerText,
                    { color: selectedFile ? Colors[theme].text : Colors[theme].placeholder }
                ]}>
                    {selectedFile ? selectedFile.name : 'PDF-Datei auswählen'}
                </Text>
            </TouchableOpacity>

            <View style={styles.buttonContainer}>
                <AdminButton
                    title="Abbrechen"
                    variant="outline"
                    onPress={() => router.back()}
                    style={styles.button}
                />
                <AdminButton
                    title="Hochladen"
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
    label: {
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 8,
    },
    filePickerButton: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 10,
        borderWidth: 1,
        marginBottom: 24,
        gap: 12,
    },
    filePickerText: {
        fontSize: 16,
        flex: 1,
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
