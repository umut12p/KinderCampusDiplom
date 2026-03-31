import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Switch, ScrollView, TouchableOpacity, ActivityIndicator, Alert, useColorScheme, Touchable } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Colors } from '../constants/Colors';
import { useCategories } from '../hooks/useCategories';
import { useUserProfile } from '../hooks/useUserProfile';
import { useSettings } from '../context/SettingsContext';

export default function Interests() {
    const router = useRouter();
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;
    const { categories, loading: catsLoading } = useCategories();
    const { userProfile, loading: userLoading, updateInterests } = useUserProfile();

    const [showMealPlan, setShowMealPlan] = useState(false);
    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (userProfile?.interests) {
            setShowMealPlan(userProfile.interests.show_meal_plan ?? false);
            setSelectedCategories(userProfile.interests.category_ids || []);
        }
    }, [userProfile]);

    const toggleCategory = (id: string) => {
        if (selectedCategories.includes(id)) {
            setSelectedCategories(selectedCategories.filter(c => c !== id));
        } else {
            setSelectedCategories([...selectedCategories, id]);
        }
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            await updateInterests({
                show_meal_plan: showMealPlan,
                category_ids: selectedCategories
            });
            Alert.alert("Erfolg", "Einstellungen wurden gespeichert.");
            router.back();
        } catch (error) {
            Alert.alert("Fehler", "Einstellungen konnten nicht gespeichert werden.");
        } finally {
            setSaving(false);
        }
    };

    const isLoading = catsLoading || (userLoading && !userProfile);

    return (
        <View style={[styles.container, { backgroundColor: Colors[theme].background }]}>
            <Stack.Screen options={{ title: 'Interessen', headerBackTitle: 'Mehr' }} />

            {isLoading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={Colors[theme].tint} />
                </View>
            ) : (
                <>
                    <ScrollView contentContainerStyle={styles.scrollContent}>
                        <View style={styles.section}>
                            <Text style={[styles.sectionTitle, { color: Colors[theme].text }]}>Allgemein</Text>
                            <TouchableOpacity style={[styles.itemContainer, { backgroundColor: Colors[theme].gridItemBg, borderColor: Colors[theme].gridItemBorder }]} onPress={() => setShowMealPlan(!showMealPlan)}>
                                <Text style={[styles.itemText, { color: Colors[theme].text }]}>Speiseplan anzeigen</Text>
                                <Switch
                                    value={showMealPlan}
                                    onValueChange={setShowMealPlan}
                                    trackColor={{ false: '#767577', true: Colors[theme].secondary }}
                                    thumbColor={showMealPlan ? '#fff' : '#f4f3f4'}
                                />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.section}>
                            <Text style={[styles.sectionTitle, { color: Colors[theme].text }]}>Kategorien</Text>
                            <Text style={[styles.sectionSubtitle, { color: Colors[theme].placeholder }]}>
                                Wähle aus, welche Inhalte dich interessieren.
                            </Text>

                            <View style={styles.categoriesContainer}>
                                {categories.map(category => (
                                    <TouchableOpacity key={category.id} style={[styles.itemContainer, { backgroundColor: Colors[theme].gridItemBg, borderColor: Colors[theme].gridItemBorder, marginBottom: 10 }]} activeOpacity={0.7} onPress={() => toggleCategory(category.id)}>
                                        <Text style={[styles.itemText, { color: Colors[theme].text }]}>{category.name}</Text>
                                        <Switch
                                            value={selectedCategories.includes(category.id)}
                                            onValueChange={() => toggleCategory(category.id)}
                                            trackColor={{ false: '#767577', true: Colors[theme].secondary }}
                                            thumbColor={selectedCategories.includes(category.id) ? '#fff' : '#f4f3f4'}
                                        />
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    </ScrollView>

                    <View style={[styles.footer, { backgroundColor: Colors[theme].background, borderTopColor: Colors[theme].gridItemBorder }]}>
                        <TouchableOpacity
                            style={[styles.saveButton, { backgroundColor: Colors[theme].secondary, opacity: saving ? 0.7 : 1 }]}
                            activeOpacity={0.7}
                            onPress={handleSave}
                            disabled={saving}
                        >
                            {saving ? <ActivityIndicator color="#fff" /> : <Text style={[styles.saveButtonText, { color: "#fff" }]}>Speichern</Text>}
                        </TouchableOpacity>
                    </View>
                </>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scrollContent: {
        padding: 20,
    },
    section: {
        marginBottom: 30,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    sectionSubtitle: {
        fontSize: 14,
        marginBottom: 15,
    },
    categoriesContainer: {
        gap: 0,
    },
    itemContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
    },
    itemText: {
        fontSize: 16,
        fontWeight: '500',
    },
    footer: {
        padding: 20,
        paddingBottom: 40,
        borderTopWidth: 1,
    },
    saveButton: {
        padding: 18,
        borderRadius: 12,
        alignItems: 'center',
    },
    saveButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
    },
});
