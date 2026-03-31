import React from 'react';
import { Text, View, StyleSheet, TouchableOpacity, useColorScheme } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../../context/AuthContext";
import { Colors } from "../../constants/Colors";

import { Ionicons } from "@expo/vector-icons";
import { useSettings } from '../../context/SettingsContext';

interface RouteItem {
    label: string;
    icon: React.ComponentProps<typeof Ionicons>['name'];
    color?: string;
    borderColor?: string;
    backgroundColor?: string;
    action?: () => void;
    show?: (isLoggedIn: boolean) => boolean;
}

export default function More() {
    const { isLoggedIn, signOut } = useAuth();
    const router = useRouter();
    const colorScheme = useColorScheme();
    const { theme: settingsTheme } = useSettings();

    const theme = settingsTheme === 'system' ? (colorScheme ?? 'light') : settingsTheme;

    const routes: RouteItem[] = [
        {
            label: "Speiseplan",
            icon: "restaurant-outline",
            action: () => router.push("/meals"),
            color: Colors[theme].text,
            borderColor: Colors[theme].gridItemBorder,
        },
        {
            label: "Kategorien",
            icon: "pricetags-outline",
            action: () => router.push("/categories"),
            color: Colors[theme].text,
            borderColor: Colors[theme].gridItemBorder,
        },
        {
            label: "Benutzer",
            icon: "people-outline",
            action: () => router.push("/users"),
            color: Colors[theme].text,
            borderColor: Colors[theme].gridItemBorder,
        },
        {
            label: "Einstellungen",
            icon: "settings-outline",
            action: () => router.push("/settings"),
            color: Colors[theme].text,
            borderColor: Colors[theme].gridItemBorder,
        },
        {
            label: "Abmelden",
            icon: "log-out-outline",
            action: signOut,
            show: (loggedIn) => loggedIn,
            color: '#FF3B30',
            borderColor: '#b33029',
        },
    ];

    return (
        <View style={[styles.container, { backgroundColor: Colors[theme].background }]}>
            {routes.map((route, index) => {
                if (route.show && !route.show(isLoggedIn)) {
                    return null;
                }

                return (
                    <TouchableOpacity
                        key={index}
                        style={[
                            styles.gridItem,
                            {
                                backgroundColor: route.backgroundColor ?? Colors[theme].gridItemBg,
                                borderColor: route.borderColor,
                            }
                        ]}
                        onPress={route.action}
                        activeOpacity={0.7}
                    >
                        <Ionicons name={route.icon} size={36} color={route.color} />
                        <Text style={[styles.text, { color: route.color }]}>{route.label}</Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: "row",
        flexWrap: "wrap",
        padding: 20,
        marginTop: 60,
        gap: 20,
        justifyContent: "flex-start",
        alignContent: "flex-start",
    },
    gridItem: {
        width: "47%",
        maxWidth: 180,
        aspectRatio: 1,
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: 30,
        gap: 16,
        borderWidth: 1,
        borderRadius: 16,
    },
    text: {
        fontSize: 16,
        fontWeight: "400",
        textAlign: "center",
    },
});
