import React from 'react';
import { View, Text, StyleSheet, useColorScheme, TouchableOpacity } from 'react-native';
import { Colors } from '../constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../context/SettingsContext';

interface AdminCardProps {
    title: string;
    value: string | number;
    iconName: keyof typeof Ionicons.glyphMap;
    iconColor?: string;
    onPress?: () => void;
}

export function AdminCard({ title, value, iconName, iconColor, onPress }: AdminCardProps) {
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;
    const finalIconColor = iconColor || Colors[theme].secondary;

    const CardContent = (
        <View
            style={[
                styles.container,
                {
                    backgroundColor: Colors[theme].card,
                    borderColor: Colors[theme].gridItemBorder,
                }
            ]}
        >
            <View style={[styles.iconContainer, { backgroundColor: finalIconColor + '20' }]}>
                <Ionicons name={iconName} size={24} color={finalIconColor} />
            </View>
            <Text style={[styles.value, { color: Colors[theme].text }]}>{value}</Text>
            <Text style={[styles.title, { color: Colors[theme].placeholder }]}>{title}</Text>
        </View>
    );

    if (onPress) {
        return (
            <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={styles.wrapper}>
                {CardContent}
            </TouchableOpacity>
        );
    }

    return <View style={styles.wrapper}>{CardContent}</View>;
}

const styles = StyleSheet.create({
    wrapper: {
        flex: 1,
        minWidth: 140,
    },
    container: {
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        alignItems: 'center',
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    value: {
        fontSize: 24,
        fontWeight: '700',
        marginBottom: 4,
    },
    title: {
        fontSize: 13,
        fontWeight: '500',
    },
});
