import React from 'react';
import { TouchableOpacity, Text, View, StyleSheet, useColorScheme } from 'react-native';
import { Colors } from '../constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../context/SettingsContext';

interface SettingsItemProps {
    label: string;
    iconName?: keyof typeof Ionicons.glyphMap;
    onPress: () => void;
    showChevron?: boolean;
    rightElement?: React.ReactNode;
}

export function SettingsItem({ label, iconName, onPress, showChevron = true, rightElement }: SettingsItemProps) {
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;

    return (
        <TouchableOpacity
            style={[styles.container, { backgroundColor: Colors[theme].background, borderBottomColor: Colors[theme].gridItemBorder }]}
            onPress={onPress}
            activeOpacity={0.7}
        >
            <View style={styles.leftContent}>
                {iconName && (
                    <Ionicons
                        name={iconName}
                        size={24}
                        color={Colors[theme].text}
                        style={styles.icon}
                    />
                )}
                <Text style={[styles.label, { color: Colors[theme].text }]}>{label}</Text>
            </View>
            <View style={styles.rightContent}>
                {rightElement}
                {showChevron && (
                    <Ionicons
                        name="chevron-forward"
                        size={20}
                        color={Colors[theme].placeholder}
                    />
                )}
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 16,
        paddingHorizontal: 20,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    leftContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    rightContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    icon: {
        marginRight: 12,
    },
    label: {
        fontSize: 16,
        fontWeight: '400',
    },
});
