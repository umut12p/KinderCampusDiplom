import React, { useCallback, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    useColorScheme,
    FlatList,
    RefreshControl,
    TouchableOpacity,
    Alert,
    Modal,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { useSettings } from '../../context/SettingsContext';
import { useCategories } from '../../hooks/useCategories';
import { AdminListItem } from '../../components/AdminListItem';
import { AdminInput } from '../../components/AdminInput';
import { AdminButton } from '../../components/AdminButton';
import { Ionicons } from '@expo/vector-icons';

export default function CategoriesScreen() {
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();
    const { categories, loading, fetchCategories, createCategory, updateCategory, deleteCategory } = useCategories();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;

    const [modalVisible, setModalVisible] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [categoryName, setCategoryName] = useState('');
    const [saving, setSaving] = useState(false);

    useFocusEffect(
        useCallback(() => {
            fetchCategories();
        }, [])
    );

    const handleOpenCreateModal = () => {
        setEditingId(null);
        setCategoryName('');
        setModalVisible(true);
    };

    const handleOpenEditModal = (id: string, name: string) => {
        setEditingId(id);
        setCategoryName(name);
        setModalVisible(true);
    };

    const handleSave = async () => {
        if (!categoryName.trim()) {
            Alert.alert('Fehler', 'Bitte gib einen Namen ein');
            return;
        }

        setSaving(true);

        let result;
        if (editingId) {
            result = await updateCategory(editingId, categoryName.trim());
        } else {
            result = await createCategory(categoryName.trim());
        }

        setSaving(false);

        if (result.error) {
            Alert.alert('Fehler', result.error);
        } else {
            setModalVisible(false);
            setCategoryName('');
            setEditingId(null);
        }
    };

    const handleDelete = (id: string, name: string) => {
        Alert.alert(
            'Kategorie löschen',
            `Möchtest du "${name}" wirklich löschen?`,
            [
                { text: 'Abbrechen', style: 'cancel' },
                {
                    text: 'Löschen',
                    style: 'destructive',
                    onPress: async () => {
                        const result = await deleteCategory(id);
                        if (result.error) {
                            Alert.alert('Fehler', result.error);
                        }
                    },
                },
            ]
        );
    };

    const renderItem = ({ item }: { item: any }) => (
        <AdminListItem
            title={item.name}
            iconName="pricetag"
            onPress={() => handleOpenEditModal(item.id, item.name)}
            onEdit={() => handleOpenEditModal(item.id, item.name)}
            onDelete={() => handleDelete(item.id, item.name)}
        />
    );

    return (
        <View style={[styles.container, { backgroundColor: Colors[theme].background }]}>
            <View style={styles.header}>
                <TouchableOpacity
                    style={[styles.addButton, { backgroundColor: Colors[theme].secondary }]}
                    onPress={handleOpenCreateModal}
                >
                    <Ionicons name="add" size={20} color="#fff" />
                    <Text style={styles.addButtonText}>Kategorie hinzufügen</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={categories}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                refreshControl={
                    <RefreshControl refreshing={loading} onRefresh={fetchCategories} />
                }
                ListEmptyComponent={
                    !loading ? (
                        <View style={styles.emptyContainer}>
                            <Ionicons
                                name="pricetags-outline"
                                size={64}
                                color={Colors[theme].placeholder}
                            />
                            <Text style={[styles.emptyText, { color: Colors[theme].placeholder }]}>
                                Keine Kategorien vorhanden
                            </Text>
                        </View>
                    ) : null
                }
            />

            <Modal
                visible={modalVisible}
                animationType="slide"
                presentationStyle="pageSheet"
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={[styles.modalContainer, { backgroundColor: Colors[theme].background }]}>
                    <View style={styles.modalHeader}>
                        <Text style={[styles.modalTitle, { color: Colors[theme].text }]}>
                            {editingId ? 'Kategorie bearbeiten' : 'Neue Kategorie'}
                        </Text>
                        <TouchableOpacity onPress={() => setModalVisible(false)}>
                            <Ionicons name="close" size={28} color={Colors[theme].text} />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.modalContent}>
                        <AdminInput
                            label="Name *"
                            placeholder="Kategoriename eingeben"
                            value={categoryName}
                            onChangeText={setCategoryName}
                            autoFocus
                        />

                        <View style={styles.buttonContainer}>
                            <AdminButton
                                title="Abbrechen"
                                variant="outline"
                                onPress={() => setModalVisible(false)}
                                style={styles.button}
                            />
                            <AdminButton
                                title={editingId ? 'Speichern' : 'Erstellen'}
                                onPress={handleSave}
                                loading={saving}
                                style={styles.button}
                            />
                        </View>
                    </View>
                </View>
            </Modal>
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
    modalContainer: {
        flex: 1,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        paddingTop: 60,
    },
    modalTitle: {
        fontSize: 24,
        fontWeight: '700',
    },
    modalContent: {
        padding: 20,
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
