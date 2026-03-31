import React, { createContext, useState, useContext, useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import * as Constants from 'expo-constants';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

interface NotificationContextType {
    unreadCount: number;
    refreshNotifications: () => Promise<void>;
    updateUnreadCount: (delta: number) => void;
    registerForPushNotifications: () => Promise<void>;
    permissionStatus: Notifications.PermissionStatus | 'undetermined';
}

const NotificationContext = createContext<NotificationContextType>({
    unreadCount: 0,
    refreshNotifications: async () => { },
    updateUnreadCount: () => { },
    registerForPushNotifications: async () => { },
    permissionStatus: 'undetermined',
});

export const useNotifications = () => useContext(NotificationContext);

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
    }),
});

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [unreadCount, setUnreadCount] = useState(0);
    const [permissionStatus, setPermissionStatus] = useState<Notifications.PermissionStatus | 'undetermined'>('undetermined');
    const { user } = useAuth();

    // Check permissions on mount
    useEffect(() => {
        checkPermissions();

        // Listen for user clicking the notification
        const responseListener = Notifications.addNotificationResponseReceivedListener(response => {
            const data = response.notification.request.content.data;

            setTimeout(() => {
                import('expo-router').then(({ router }) => {
                    router.push('/(tabs)/notifications' as any);
                });
            }, 500);
        });

        return () => {
            responseListener.remove();
        };
    }, []);

    const checkPermissions = async () => {
        if (!Device.isDevice) {
            setPermissionStatus(Notifications.PermissionStatus.DENIED); // Simulators won't work well
            return;
        }
        const { status } = await Notifications.getPermissionsAsync();
        setPermissionStatus(status);
    };

    const fetchUnreadCount = async () => {
        if (!user) return;
        try {
            const { count, error } = await supabase
                .from('notifications')
                .select('*', { count: 'exact', head: true })
                .eq('user_id', user.id)
                .eq('is_read', false);

            if (error) throw error;
            setUnreadCount(count || 0);
        } catch (error) {
            console.error('Error fetching unread count:', error);
        }
    };

    const updateUnreadCount = (delta: number) => {
        setUnreadCount(prev => Math.max(0, prev + delta));
    };

    const storePushToken = async (token: string) => {
        if (!user) return;
        try {
            const { error } = await supabase
                .from('profiles')
                .update({ push_token: token })
                .eq('id', user.id);

            if (error) {
                console.error('Error storing push token:', error);
            }
        } catch (error) {
            console.error('Error storing push token:', error);
        }
    };

    const registerForPushNotifications = async () => {
        if (!Device.isDevice) {
            alert('Push Notifications are not supported on physical devices only.');
            return;
        }

        try {
            const { status: existingStatus } = await Notifications.getPermissionsAsync();
            let finalStatus = existingStatus;

            if (existingStatus !== 'granted') {
                const { status } = await Notifications.requestPermissionsAsync();
                finalStatus = status;
            }

            setPermissionStatus(finalStatus);

            if (finalStatus !== 'granted') {
                alert('Berechtigung für Push-Benachrichtigungen wurde verweigert!');
                return;
            }

            const tokenData = await Notifications.getExpoPushTokenAsync({
                projectId: Constants.default.expoConfig?.extra?.eas?.projectId,
            });

            const token = tokenData.data;
            console.log('Push Token:', token); // For debug

            // Store in DB
            await storePushToken(token);

            if (Platform.OS === 'android') {
                Notifications.setNotificationChannelAsync('default', {
                    name: 'default',
                    importance: Notifications.AndroidImportance.MAX,
                    vibrationPattern: [0, 250, 250, 250],
                    lightColor: '#FF231F7C',
                });
            }
        } catch (error) {
            console.error('Error getting push token:', error);
        }
    };

    useEffect(() => {
        if (user) {
            fetchUnreadCount();

            // Subscribe to realtime changes
            const subscription = supabase
                .channel('notifications_count')
                .on(
                    'postgres_changes',
                    {
                        event: '*',
                        schema: 'public',
                        table: 'notifications',
                        filter: `user_id=eq.${user.id}`,
                    },
                    () => {
                        fetchUnreadCount();
                    }
                )
                .subscribe();

            return () => {
                subscription.unsubscribe();
            };
        } else {
            setUnreadCount(0);
        }
    }, [user]);

    return (
        <NotificationContext.Provider value={{
            unreadCount,
            refreshNotifications: fetchUnreadCount,
            updateUnreadCount,
            registerForPushNotifications,
            permissionStatus
        }}>
            {children}
        </NotificationContext.Provider>
    );
};
