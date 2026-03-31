import React from 'react';
import { TextInput, View, Text, StyleSheet, useColorScheme, TextInputProps } from 'react-native';
import { Colors } from '../constants/Colors';
import { useSettings } from '../context/SettingsContext';

interface AdminInputProps extends TextInputProps {
    label?: string;
    error?: string;
}

export function AdminInput({ label, error, style, ...props }: AdminInputProps) {
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;

    return (
        <View style={styles.container}>
            {label && (
                <Text style={[styles.label, { color: Colors[theme].text }]}>{label}</Text>
            )}
            <TextInput
                style={[
                    styles.input,
                    {
                        backgroundColor: Colors[theme].inputBackground,
                        borderColor: error ? Colors[theme].danger : Colors[theme].inputBorder,
                        color: Colors[theme].text,
                    },
                    style,
                ]}
                placeholderTextColor={Colors[theme].placeholder}
                {...props}
            />
            {error && (
                <Text style={[styles.error, { color: Colors[theme].danger }]}>{error}</Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 16,
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 8,
    },
    input: {
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 16,
    },
    error: {
        fontSize: 12,
        marginTop: 4,
    },
});
