import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useColorScheme, Animated } from 'react-native';
import { Colors } from '../constants/Colors';
import { NotificationItem } from '../types/notifications';
import { formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';
import { Ionicons } from '@expo/vector-icons';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import { useSettings } from '@/context/SettingsContext';

interface NotificationCardProps {
    notification: NotificationItem;
    onPress: (notification: NotificationItem) => void;
    onDelete: (id: string) => void;
    onToggleRead: (id: string, currentStatus: boolean) => void;
}

export const NotificationCard: React.FC<NotificationCardProps> = ({ notification, onPress, onDelete, onToggleRead }) => {
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;
    const swipeableRef = React.useRef<Swipeable>(null);

    // Determine icon based on type
    const getIconName = () => {
        switch (notification.type) {
            case 'meal_plan_update': return 'restaurant';
            case 'new_event': return 'calendar';
            case 'event_cancelled': return 'calendar-sharp';
            case 'event_reminder': return 'alarm';
            case 'new_info': return 'information-circle';
            default: return 'notifications';
        }
    };

    const timeAgo = formatDistanceToNow(new Date(notification.created_at), { addSuffix: true, locale: de });

    const handleToggleRead = () => {
        swipeableRef.current?.close();
        onToggleRead(notification.id, notification.is_read);
    };

    const handleDelete = () => {
        swipeableRef.current?.close();
        onDelete(notification.id);
    };

    const renderLeftActions = (progress: any, dragX: any) => {
        const trans = dragX.interpolate({
            inputRange: [0, 50, 100],
            outputRange: [0, 0, 0],
        });

        return (
            <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: Colors[theme].secondary }]}
                onPress={handleToggleRead}
            >
                <Ionicons
                    name={notification.is_read ? "mail-unread-outline" : "mail-open-outline"}
                    size={24}
                    color="#FFF"
                />
                <Text style={styles.actionText}>
                    {notification.is_read ? 'Ungelesen' : 'Gelesen'}
                </Text>
            </TouchableOpacity>
        );
    };

    const renderRightActions = (progress: any, dragX: any) => {
        return (
            <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: '#FF3B30', flexDirection: 'row-reverse' }]}
                onPress={handleDelete}
            >
                <Ionicons name="trash-outline" size={24} color="#FFF" />
                <Text style={styles.actionText}>Löschen</Text>
            </TouchableOpacity>
        );
    };

    return (
        <Swipeable
            ref={swipeableRef}
            renderLeftActions={renderLeftActions}
            renderRightActions={renderRightActions}
            overshootRight={false}
            overshootLeft={false}
        >
            <TouchableOpacity
                style={[
                    styles.container,
                    {
                        backgroundColor: notification.is_read ? Colors[theme].background : Colors[theme].gridItemBg,
                        borderLeftColor: notification.is_read ? 'transparent' : Colors[theme].secondary,
                        borderBottomColor: Colors[theme].gridItemBorder
                    }
                ]}
                onPress={() => onPress(notification)}
                activeOpacity={0.7}
            >
                <View style={styles.iconContainer}>
                    <Ionicons name={getIconName() as any} size={24} color={Colors[theme].text} />
                </View>
                <View style={styles.contentContainer}>
                    <View style={styles.header}>
                        <Text style={[styles.title, { color: Colors[theme].text, fontWeight: notification.is_read ? '500' : '700' }]}>
                            {notification.title}
                        </Text>
                        {!notification.is_read && (
                            <View style={[styles.dot, { backgroundColor: Colors[theme].secondary }]} />
                        )}
                    </View>
                    <Text style={[styles.message, { color: Colors[theme].text, opacity: 0.8 }]} numberOfLines={2}>
                        {notification.message}
                    </Text>
                    <Text style={[styles.time, { color: Colors[theme].placeholder }]}>
                        {timeAgo}
                    </Text>
                </View>
            </TouchableOpacity>
        </Swipeable>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        padding: 16,
        borderLeftWidth: 4,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    iconContainer: {
        marginRight: 16,
        justifyContent: 'center',
    },
    contentContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    title: {
        fontSize: 16,
        flex: 1,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginLeft: 8,
    },
    message: {
        fontSize: 14,
        marginBottom: 8,
    },
    time: {
        fontSize: 12,
    },
    actionButton: {
        width: 100,
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'column',
    },
    actionText: {
        color: '#FFF',
        fontSize: 12,
        fontWeight: '600',
        marginTop: 4,
    }
});
