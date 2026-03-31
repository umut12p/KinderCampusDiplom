import React from 'react';
import { TouchableOpacity, Text, View, StyleSheet, useColorScheme } from 'react-native';
import { Colors } from '../constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../context/SettingsContext';

interface AdminListItemProps {
    title: string;
    subtitle?: string;
    iconName?: keyof typeof Ionicons.glyphMap;
    onPress: () => void;
    onEdit?: () => void;
    onDelete?: () => void;
    showChevron?: boolean;
    rightElement?: React.ReactNode;
    badge?: string;
    badgeColor?: string;
}

export function AdminListItem({
    title,
    subtitle,
    iconName,
    onPress,
    onEdit,
    onDelete,
    showChevron = true,
    rightElement,
    badge,
    badgeColor,
}: AdminListItemProps) {
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;

    return (
        <TouchableOpacity
            style={[
                styles.container,
                {
                    backgroundColor: Colors[theme].card,
                    borderColor: Colors[theme].gridItemBorder,
                }
            ]}
            onPress={onPress}
            activeOpacity={0.7}
        >
            <View style={styles.leftContent}>
                {iconName && (
                    <View style={[styles.iconContainer, { backgroundColor: Colors[theme].secondary }]}>
                        <Ionicons
                            name={iconName}
                            size={20}
                            color="#fff"
                        />
                    </View>
                )}
                <View style={styles.textContainer}>
                    <Text style={[styles.title, { color: Colors[theme].text }]} numberOfLines={1}>
                        {title}
                    </Text>
                    {subtitle && (
                        <Text style={[styles.subtitle, { color: Colors[theme].placeholder }]} numberOfLines={1}>
                            {subtitle}
                        </Text>
                    )}
                </View>
            </View>
            <View style={styles.rightContent}>
                {badge && (
                    <View style={[
                        styles.badge,
                        { backgroundColor: badgeColor || Colors[theme].secondary }
                    ]}>
                        <Text style={styles.badgeText}>{badge}</Text>
                    </View>
                )}
                {rightElement}
                {onEdit && (
                    <TouchableOpacity
                        onPress={onEdit}
                        style={[styles.actionButton, { backgroundColor: Colors[theme].secondary }]}
                    >
                        <Ionicons name="pencil" size={16} color="#fff" />
                    </TouchableOpacity>
                )}
                {onDelete && (
                    <TouchableOpacity
                        onPress={onDelete}
                        style={[styles.actionButton, { backgroundColor: Colors[theme].danger }]}
                    >
                        <Ionicons name="trash" size={16} color="#fff" />
                    </TouchableOpacity>
                )}
                {showChevron && !onEdit && !onDelete && (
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
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: 12,
        borderWidth: 1,
        marginBottom: 10,
    },
    leftContent: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    iconContainer: {
        width: 36,
        height: 36,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    textContainer: {
        flex: 1,
    },
    title: {
        fontSize: 16,
        fontWeight: '500',
    },
    subtitle: {
        fontSize: 13,
        marginTop: 2,
    },
    rightContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    badge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    badgeText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
    },
    actionButton: {
        width: 32,
        height: 32,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
