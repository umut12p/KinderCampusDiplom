import { Text, View, StyleSheet, TouchableOpacity, useColorScheme, Platform, ActivityIndicator, Modal, SafeAreaView, Alert } from "react-native";
import { Colors } from "../constants/Colors";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { WebView } from 'react-native-webview';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useSettings } from '@/context/SettingsContext';

interface FoodCardProps {
    weekStartDate: string;
    fileUrl: string;
}

export default function FoodCard({ weekStartDate, fileUrl }: FoodCardProps) {
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;
    const [modalVisible, setModalVisible] = useState(false);
    const [isSharing, setIsSharing] = useState(false);

    // Helper to get calendar week
    const getCalendarWeek = (dateString: string) => {
        const date = new Date(dateString);
        const oneJan = new Date(date.getFullYear(), 0, 1);
        const numberOfDays = Math.floor((date.getTime() - oneJan.getTime()) / (24 * 60 * 60 * 1000));
        const result = Math.ceil((date.getDay() + 1 + numberOfDays) / 7);
        return result;
    }

    const getRelativeWeekText = (dateString: string) => {
        const inputDate = new Date(dateString);
        const now = new Date();

        inputDate.setHours(0, 0, 0, 0);
        now.setHours(0, 0, 0, 0);

        const getMonday = (d: Date) => {
            const day = d.getDay();
            const diff = d.getDate() - day + (day === 0 ? -6 : 1);
            return new Date(d.setDate(diff));
        };

        const startOfCurrentWeek = getMonday(new Date(now));
        const startOfInputWeek = getMonday(new Date(inputDate));

        const diffTime = startOfInputWeek.getTime() - startOfCurrentWeek.getTime();
        const diffWeeks = Math.round(diffTime / (1000 * 60 * 60 * 24 * 7));

        if (diffWeeks === 0) return "Diese Woche";
        if (diffWeeks === 1) return "Nächste Woche";
        if (diffWeeks === -1) return "Letzte Woche";
        if (diffWeeks > 1) return `In ${diffWeeks} Wochen`;
        if (diffWeeks < -1) return `Vor ${Math.abs(diffWeeks)} Wochen`;
        return "Unbekannt";
    };

    const weekNumber = getCalendarWeek(weekStartDate);

    const handlePress = () => {
        if (fileUrl) {
            setModalVisible(true);
        }
    };

    const handleShare = async () => {
        if (!fileUrl) return;

        setIsSharing(true);
        try {
            const fileName = `Speiseplan_KW_${weekNumber}.pdf`;
            const fileUri = (FileSystem.cacheDirectory || '') + fileName;

            // Download file
            const { uri } = await FileSystem.downloadAsync(fileUrl, fileUri);

            // Check if sharing is available
            if (!(await Sharing.isAvailableAsync())) {
                Alert.alert("Fehler", "Teilen ist auf diesem Gerät nicht verfügbar.");
                setIsSharing(false);
                return;
            }

            // Share the file
            await Sharing.shareAsync(uri);
        } catch (error: any) {
            console.error('Share error:', error);
            Alert.alert("Fehler", "Der Speiseplan konnte nicht geteilt werden.");
        } finally {
            setIsSharing(false);
        }
    };

    const getViewerUrl = () => {
        if (Platform.OS === 'android') {
            return `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(fileUrl)}`;
        }
        return fileUrl;
    };

    // Render modal content
    const renderModal = () => (
        <Modal
            animationType="slide"
            transparent={false}
            visible={modalVisible}
            onRequestClose={() => setModalVisible(false)}
        >
            <SafeAreaView style={{ flex: 1, backgroundColor: Colors[theme].background }}>
                <View style={styles.modalHeader}>
                    <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeButton}>
                        <Ionicons name="close" size={30} color={Colors[theme].text} />
                    </TouchableOpacity>
                    <Text style={[styles.modalTitle, { color: Colors[theme].text }]}>Speiseplan KW {weekNumber}</Text>
                    <TouchableOpacity onPress={handleShare} style={styles.shareButton} disabled={isSharing}>
                        {isSharing ? (
                            <ActivityIndicator size="small" color={Colors[theme].text} />
                        ) : (
                            <Ionicons name="share-outline" size={30} color={Colors[theme].text} />
                        )}
                    </TouchableOpacity>
                </View>
                <WebView
                    source={{ uri: getViewerUrl() }}
                    style={{ flex: 1 }}
                    startInLoadingState={true}
                    renderLoading={() => <ActivityIndicator size="large" color={Colors[theme].secondary} style={{ position: 'absolute', top: '50%', left: '50%' }} />}
                />
            </SafeAreaView>
        </Modal>
    );

    return (
        <>
            <TouchableOpacity
                style={styles.card}
                activeOpacity={0.7}
                onPress={handlePress}
            >
                <View style={styles.previewContainer}>
                    <View style={styles.webviewWrapper} pointerEvents="none">
                        <WebView
                            source={{ uri: getViewerUrl() }}
                            style={styles.webview}
                            scrollEnabled={false}
                            showsVerticalScrollIndicator={false}
                            showsHorizontalScrollIndicator={false}
                            startInLoadingState={true}
                            renderLoading={() => <ActivityIndicator size="small" color={Colors[theme].secondary} style={{ position: 'absolute', top: '50%', left: '50%' }} />}
                        />
                    </View>
                    <View style={styles.overlay} />
                </View>
                <View style={styles.infoContainer}>
                    <Text style={[styles.weekText, { color: Colors[theme].text }]}>
                        {getRelativeWeekText(weekStartDate)}
                    </Text>
                    <Text style={[styles.dateText, { color: Colors[theme].placeholder }]}>
                        {new Date(weekStartDate).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                    </Text>
                </View>
            </TouchableOpacity>
            {renderModal()}
        </>
    );
}

const styles = StyleSheet.create({
    card: {
        width: 300,
        height: 220,
        borderRadius: 12,
        marginLeft: 20,
        paddingHorizontal: 3,
        elevation: 5,
        overflow: 'hidden',
        shadowColor: '#ddd',
    },
    previewContainer: {
        width: '100%',
        height: 160,
        position: 'relative',
        borderRadius: 12,
        overflow: 'hidden',
        boxShadow: '0px 3px 3px rgba(0, 0, 0, 0.1)',
    },
    webviewWrapper: {
        flex: 1,
        borderRadius: 12,
    },
    webview: {
        flex: 1,
        opacity: 1,
        width: '110%',
        height: '100%',
        margin: "-5%",
        marginTop: "-19%",
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
    },
    infoContainer: {
        padding: 0,
        justifyContent: 'center',
        height: 65,
    },
    weekText: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    dateText: {
        fontSize: 14,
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
    }
});