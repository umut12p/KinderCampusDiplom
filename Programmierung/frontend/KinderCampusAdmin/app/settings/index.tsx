import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    useColorScheme,
    ScrollView,
    TouchableOpacity,
} from 'react-native';
import { Colors } from '../../constants/Colors';
import { useSettings } from '../../context/SettingsContext';
import { Ionicons } from '@expo/vector-icons';

export default function SettingsScreen() {
    const colorScheme = useColorScheme();
    const { theme: settingsTheme, setTheme } = useSettings();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;

    const themeOptions: { value: 'light' | 'dark' | 'system'; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
        { value: 'system', label: 'System', icon: 'phone-portrait-outline' },
        { value: 'light', label: 'Hell', icon: 'sunny-outline' },
        { value: 'dark', label: 'Dunkel', icon: 'moon-outline' },
    ];

    return (
        <ScrollView
            style={[styles.container, { backgroundColor: Colors[theme].background }]}
            contentContainerStyle={styles.content}
        >
            <Text style={[styles.sectionTitle, { color: Colors[theme].text }]}>Erscheinungsbild</Text>
            <View style={[styles.section, { backgroundColor: Colors[theme].card, borderColor: Colors[theme].gridItemBorder }]}>
                {themeOptions.map((option, index) => (
                    <TouchableOpacity
                        key={option.value}
                        style={[
                            styles.optionItem,
                            index < themeOptions.length - 1 && {
                                borderBottomWidth: StyleSheet.hairlineWidth,
                                borderBottomColor: Colors[theme].gridItemBorder,
                            }
                        ]}
                        onPress={() => setTheme(option.value)}
                    >
                        <View style={styles.optionLeft}>
                            <Ionicons name={option.icon} size={22} color={Colors[theme].text} />
                            <Text style={[styles.optionLabel, { color: Colors[theme].text }]}>
                                {option.label}
                            </Text>
                        </View>
                        {settingsTheme === option.value && (
                            <Ionicons name="checkmark" size={22} color={Colors[theme].secondary} />
                        )}
                    </TouchableOpacity>
                ))}
            </View>

            <Text style={[styles.sectionTitle, { color: Colors[theme].text }]}>Info</Text>
            <View style={[styles.section, { backgroundColor: Colors[theme].card, borderColor: Colors[theme].gridItemBorder }]}>
                <View style={styles.infoItem}>
                    <Text style={[styles.infoLabel, { color: Colors[theme].placeholder }]}>Version</Text>
                    <Text style={[styles.infoValue, { color: Colors[theme].text }]}>1.0.0</Text>
                </View>
                <View style={[styles.infoItem, { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: Colors[theme].gridItemBorder }]}>
                    <Text style={[styles.infoLabel, { color: Colors[theme].placeholder }]}>Build</Text>
                    <Text style={[styles.infoValue, { color: Colors[theme].text }]}>Admin Panel</Text>
                </View>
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
    sectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        textTransform: 'uppercase',
        marginBottom: 8,
        marginLeft: 4,
    },
    section: {
        borderRadius: 12,
        borderWidth: 1,
        marginBottom: 24,
        overflow: 'hidden',
    },
    optionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
    },
    optionLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    optionLabel: {
        fontSize: 16,
    },
    infoItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
    },
    infoLabel: {
        fontSize: 14,
    },
    infoValue: {
        fontSize: 14,
        fontWeight: '500',
    },
});
