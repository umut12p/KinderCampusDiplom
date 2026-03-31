import React from 'react';
import { TouchableOpacity, Text, StyleSheet, useColorScheme, ActivityIndicator } from 'react-native';
import { Colors } from '../constants/Colors';
import { useSettings } from '../context/SettingsContext';

interface AdminButtonProps {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'secondary' | 'danger' | 'outline';
    disabled?: boolean;
    loading?: boolean;
    style?: any;
}

export function AdminButton({
    title,
    onPress,
    variant = 'primary',
    disabled = false,
    loading = false,
    style,
}: AdminButtonProps) {
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;

    const getBackgroundColor = () => {
        if (disabled) return Colors[theme].backgroundDisabled;
        switch (variant) {
            case 'primary':
                return Colors[theme].secondary;
            case 'secondary':
                return Colors[theme].card;
            case 'danger':
                return Colors[theme].danger;
            case 'outline':
                return 'transparent';
            default:
                return Colors[theme].secondary;
        }
    };

    const getTextColor = () => {
        if (disabled) return Colors[theme].placeholder;
        switch (variant) {
            case 'primary':
            case 'danger':
                return '#fff';
            case 'secondary':
                return Colors[theme].text;
            case 'outline':
                return Colors[theme].secondary;
            default:
                return '#fff';
        }
    };

    const getBorderColor = () => {
        if (variant === 'outline') return Colors[theme].secondary;
        return 'transparent';
    };

    return (
        <TouchableOpacity
            style={[
                styles.button,
                {
                    backgroundColor: getBackgroundColor(),
                    borderColor: getBorderColor(),
                    borderWidth: variant === 'outline' ? 1 : 0,
                },
                style,
            ]}
            onPress={onPress}
            disabled={disabled || loading}
            activeOpacity={0.7}
        >
            {loading ? (
                <ActivityIndicator color={getTextColor()} size="small" />
            ) : (
                <Text style={[styles.text, { color: getTextColor() }]}>{title}</Text>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    button: {
        paddingVertical: 14,
        paddingHorizontal: 24,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    text: {
        fontSize: 16,
        fontWeight: '600',
    },
});
