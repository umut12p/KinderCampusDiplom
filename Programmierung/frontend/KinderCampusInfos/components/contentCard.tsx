import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useColorScheme } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/Colors';
import { useSettings } from '@/context/SettingsContext';

export type ContentCardType = 'info' | 'event';

interface ContentCardProps {
    type: ContentCardType;
    imageUrl: string;
    title: string;
    description?: string;
    dateString?: string;
    content?: any;
    startDate?: string;
    endDate?: string | null;
    cancelled: boolean;
    onPressFavorite: () => void;
    isFavorited?: boolean;
    disabled?: boolean;
    descriptionStyle?: any;
}

const getDescription = (content: any): string => {
    if (Array.isArray(content)) {
        const descItem = content.find((item: any) => item.type === 'description');
        if (descItem && descItem.data && descItem.data.text) {
            return descItem.data.text;
        }
    }
    return '';
};

const formatDateRange = (start?: string, end?: string | null) => {
    if (!start) return '';

    const startDate = new Date(start);
    const dateStr = startDate.toLocaleDateString();
    const startTime = startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (end) {
        const endDate = new Date(end);
        if (startDate.toDateString() === endDate.toDateString()) {
            const endTime = endDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            return `${dateStr}, ${startTime} - ${endTime}`;
        } else {
            const endDateStr = endDate.toLocaleDateString();
            const endTime = endDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            return `${dateStr} ${startTime} - ${endDateStr} ${endTime}`;
        }
    }

    return `${dateStr}, ${startTime}`;
};

export default function ContentCard({
    type,
    imageUrl,
    title,
    description,
    dateString,
    content,
    startDate,
    endDate,
    cancelled,
    onPressFavorite,
    isFavorited = false,
    disabled = false,
    descriptionStyle,
    onPress,
}: ContentCardProps & { onPress?: () => void }) {
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;
    const isInfo = type === 'info';

    const extractedDescription = content ? getDescription(content) : '';
    const finalDescription = description || extractedDescription || 'keine Beschreibung gefunden';
    const finalDateString = dateString || formatDateRange(startDate, endDate);

    const effectiveDescriptionStyle = [
        styles.description,
        { color: Colors[theme].placeholder },
        (!description && !extractedDescription) ? { fontStyle: 'italic' as const } : undefined,
        descriptionStyle
    ];

    return (
        <TouchableOpacity
            style={styles.container}
            onPress={onPress}
            activeOpacity={0.7}
            disabled={disabled && !onPress}
        >
            <View style={styles.imageContainer}>
                <Image
                    source={{ uri: imageUrl }}
                    style={styles.image}
                    contentFit="cover"
                    transition={1000}
                />
                <TouchableOpacity
                    style={[
                        styles.badge,
                        styles.favoriteOverlay,
                        {
                            backgroundColor: 'rgba(0, 0, 0, 0.6)',
                            borderColor: 'rgba(255, 255, 255, 0.2)',
                            borderWidth: 1,
                        },
                        disabled && { opacity: 0.5 }
                    ]}
                    onPress={onPressFavorite}
                    activeOpacity={0.7}
                    disabled={disabled}
                >
                    <Ionicons
                        name={isFavorited ? "star" : "star-outline"}
                        size={16}
                        color={disabled ? 'rgba(255, 255, 255, 0.5)' : (isFavorited ? '#FFD700' : '#FFF')}
                    />
                    <Text style={[
                        styles.badgeText,
                        { color: disabled ? 'rgba(255, 255, 255, 0.5)' : '#FFF' }
                    ]}>
                        {isFavorited ? 'Gemerkt' : 'Merken'}
                    </Text>
                </TouchableOpacity>
            </View>

            <View style={styles.contentContainer}>
                <View style={styles.headerRow}>
                    <View style={styles.leftBadges}>
                        <View style={[
                            styles.badge,
                            { backgroundColor: isInfo ? Colors[theme].info : Colors[theme].event }
                        ]}>
                            <Ionicons
                                name={isInfo ? "document-text-outline" : "calendar-outline"}
                                size={14}
                                color='#000'
                            />
                            <Text style={styles.badgeText}>{isInfo ? 'Info' : 'Event'}</Text>
                        </View>

                        {finalDateString ? (
                            <View style={[
                                styles.badge,
                                styles.dateBadge,
                                {
                                    backgroundColor: 'transparent',
                                    borderWidth: 1,
                                    borderColor: Colors[theme].separator
                                }
                            ]}>
                                <Ionicons name="time-outline" size={14} color={Colors[theme].text} />
                                <Text style={[styles.badgeText, { color: Colors[theme].text }]}>{finalDateString}</Text>
                            </View>
                        ) : null}
                    </View>
                </View>

                <Text style={[styles.title, { color: Colors[theme].text }]}>{title}</Text>

                <Text
                    style={effectiveDescriptionStyle}
                    numberOfLines={3}
                    ellipsizeMode="tail"
                >
                    {finalDescription}
                </Text>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: 'transparent',
        marginBottom: 20,
        width: '100%',
        maxWidth: 360,
    },
    imageContainer: {
        position: 'relative',
        width: '100%',
        height: 200,
        borderRadius: 16,
        overflow: 'hidden',
        boxShadow: '0px 3px 3px rgba(0, 0, 0, 0.2)',

    },
    image: {
        width: '100%',
        height: '100%',
    },
    contentContainer: {
        marginTop: 8,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },
    leftBadges: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        flex: 1,
        flexWrap: 'wrap',
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 16,
        gap: 4,
    },
    dateBadge: {
    },
    favoriteOverlay: {
        position: 'absolute',
        top: 10,
        right: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 3,
        elevation: 5,
    },
    badgeText: {
        fontSize: 12,
        fontWeight: '500',
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 4,

    },
    description: {
        fontSize: 14,
        lineHeight: 20,
    },
});
