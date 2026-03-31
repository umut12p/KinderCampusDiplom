import React, { useCallback, useState } from 'react';
import { View, StyleSheet, FlatList, ActivityIndicator, Text, RefreshControl, useColorScheme, TouchableOpacity, Modal, Platform, SafeAreaView } from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Stack, useRouter, useFocusEffect } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { supabase } from '../../lib/supabase';
import { NotificationItem } from '../../types/notifications';
import { NotificationCard } from '../../components/NotificationCard';
import { useAuth } from '../../context/AuthContext';

import { useNotifications } from '../../context/NotificationContext';
import { useSettings } from '@/context/SettingsContext';

export default function Notifications() {
  const colorScheme = useColorScheme();
  const { theme: settingsTheme } = useSettings();

  const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;
  const router = useRouter();
  const { user } = useAuth();
  const { updateUnreadCount, refreshNotifications, permissionStatus } = useNotifications();

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfVisible, setPdfVisible] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  const fetchNotifications = async () => {
    try {
      if (!user) return;

      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setNotifications(data || []);
      refreshNotifications();
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchNotifications();
    }, [user])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    fetchNotifications();
  };

  const markAsRead = async (id: string) => {
    try {
      updateUnreadCount(-1); // Optimistic update
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', id);

      if (error) {
        updateUnreadCount(1);
        throw error;
      };

      // Update local state
      setNotifications(prev =>
        prev.map(n => n.id === id ? { ...n, is_read: true } : n)
      );
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const openMealPlan = async (mealId: string) => {
    try {
      const { data, error } = await supabase
        .from('meals')
        .select('file_url')
        .eq('id', mealId)
        .single();

      if (error) throw error;
      if (data?.file_url) {
        setPdfUrl(data.file_url);
        setPdfVisible(true);
      }
    } catch (e) {
      console.error('Error fetching meal plan:', e);
      alert('Fehler beim Laden des Speiseplans');
    }
  };

  const handlePress = async (notification: NotificationItem) => {
    if (!notification.is_read) {
      await markAsRead(notification.id);
    }

    // Navigate based on type and data
    switch (notification.type) {
      case 'new_event':
      case 'event_reminder':
      case 'event_cancelled':
        if (notification.data?.event_id) {
          router.push(`/content/event/${notification.data.event_id}` as any);
        }
        break;
      case 'meal_plan_update':
        if (notification.data?.meal_id) {
          openMealPlan(notification.data.meal_id);
        } else {
          router.push('/interests' as any);
        }
        break;
      case 'new_info':
        if (notification.data?.news_id) {
          router.push(`/content/info/${notification.data.news_id}` as any);
        }
        break;
    }
  };

  const handleSharePdf = async () => {
    if (!pdfUrl) return;

    setIsSharing(true);
    try {
      const fileName = `Speiseplan.pdf`;
      // @ts-ignore
      const fileUri = (FileSystem.cacheDirectory || '') + fileName;

      // Download the file
      // @ts-ignore
      const { uri } = await FileSystem.downloadAsync(pdfUrl, fileUri);

      if (!(await Sharing.isAvailableAsync())) {
        alert("Teilen ist auf diesem Gerät nicht verfügbar.");
        setIsSharing(false);
        return;
      }

      await Sharing.shareAsync(uri);
    } catch (error: any) {
      console.error('Share error:', error);
    } finally {
      setIsSharing(false);
    }
  };

  const getViewerUrl = (url: string) => {
    if (Platform.OS === 'android') {
      return `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(url)}`;
    }
    return url;
  };

  const renderPdfModal = () => (
    <Modal
      animationType="slide"
      transparent={false}
      visible={pdfVisible}
      onRequestClose={() => setPdfVisible(false)}
    >
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors[theme].background }}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => setPdfVisible(false)} style={styles.closeButton}>
            <Ionicons name="close" size={30} color={Colors[theme].text} />
          </TouchableOpacity>
          <Text style={[styles.modalTitle, { color: Colors[theme].text }]}>Speiseplan</Text>
          <TouchableOpacity onPress={handleSharePdf} style={styles.shareButton} disabled={isSharing}>
            {isSharing ? (
              <ActivityIndicator size="small" color={Colors[theme].text} />
            ) : (
              <Ionicons name="share-outline" size={30} color={Colors[theme].text} />
            )}
          </TouchableOpacity>
        </View>
        {pdfUrl && (
          <WebView
            source={{ uri: getViewerUrl(pdfUrl) }}
            style={{ flex: 1 }}
            startInLoadingState={true}
            renderLoading={() => <ActivityIndicator size="large" color={Colors[theme].secondary} style={{ position: 'absolute', top: '50%', left: '50%' }} />}
          />
        )}
      </SafeAreaView>
    </Modal>
  );

  const markAllAsRead = async () => {
    try {
      if (!user) return;

      const countToClear = unreadCount;
      updateUnreadCount(-countToClear);

      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', user.id)
        .eq('is_read', false);

      if (error) {
        refreshNotifications();
        throw error;
      };

      // Update local state
      setNotifications(prev =>
        prev.map(n => ({ ...n, is_read: true }))
      );
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const handleDelete = async (id: string) => {
    const notif = notifications.find(n => n.id === id);
    const wasUnread = notif && !notif.is_read;

    try {
      if (wasUnread) updateUnreadCount(-1);

      // Optimistic update
      setNotifications(prev => prev.filter(n => n.id !== id));

      const { error } = await supabase
        .from('notifications')
        .delete()
        .eq('id', id);

      if (error) {
        if (wasUnread) updateUnreadCount(1);
        throw error;
      };
    } catch (error) {
      console.error('Error deleting notification:', error);
      fetchNotifications();
    }
  };

  const handleToggleRead = async (id: string, currentStatus: boolean) => {
    try {
      const newStatus = !currentStatus; // Toggle

      // newStatus = true (Read) -> delta -1
      // newStatus = false (Unread) -> delta +1
      updateUnreadCount(newStatus ? -1 : 1);

      // Optimistic update
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: newStatus } : n));

      const { error } = await supabase
        .from('notifications')
        .update({ is_read: newStatus })
        .eq('id', id);

      if (error) {
        updateUnreadCount(newStatus ? 1 : -1);
        throw error;
      };
    } catch (error) {
      console.error('Error toggling read status:', error);
      fetchNotifications();
    }
  };

  const renderPermissionBanner = () => {
    if (permissionStatus === 'granted') return null;

    return (
      <View style={[styles.banner, { backgroundColor: Colors[theme].secondary }]}>
        <Ionicons name="notifications-off-outline" size={24} color="#FFF" style={{ marginRight: 12 }} />
        <View style={{ flex: 1 }}>
          <Text style={styles.bannerText}>Benachrichtigungen sind deaktiviert</Text>
          <Text style={styles.bannerSubText}>Aktiviere sie in den Einstellungen, um nichts zu verpassen.</Text>
        </View>
        <TouchableOpacity
          style={styles.bannerButton}
          onPress={() => router.push('/settings/notifications' as any)}
        >
          <Text style={styles.bannerButtonText}>Einstellungen</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: Colors[theme].background }]}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <Text style={[styles.headerTitle, { color: Colors[theme].text }]}>Mitteilungen</Text>
          {unreadCount > 0 && (
            <TouchableOpacity
              onPress={markAllAsRead}
              style={[styles.markReadButton, { backgroundColor: Colors[theme].secondary }]}
              activeOpacity={0.7}
            >
              <Text style={styles.markReadButtonText}>Alle gelesen</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {renderPermissionBanner()}

      {loading && !refreshing ? (
        <View style={[styles.center, { backgroundColor: Colors[theme].background }]}>
          <ActivityIndicator size="large" color={Colors[theme].tint} />
        </View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <NotificationCard
              notification={item}
              onPress={handlePress}
              onDelete={handleDelete}
              onToggleRead={handleToggleRead}
            />
          )}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={{ color: Colors[theme].placeholder, marginTop: 50 }}>Keine Mitteilungen</Text>
            </View>
          }
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
      {renderPdfModal()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
    paddingBottom: 80,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 10,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  markReadButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  markReadButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  closeButton: {
    padding: 4,
  },
  shareButton: {
    padding: 4,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
  },
  bannerText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  bannerSubText: {
    color: '#FFF',
    fontSize: 12,
    opacity: 0.9,
  },
  bannerButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 8,
    marginLeft: 8,
  },
  bannerButtonText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  }
});
