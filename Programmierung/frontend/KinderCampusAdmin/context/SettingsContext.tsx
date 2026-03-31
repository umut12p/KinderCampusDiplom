import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type ThemeType = 'light' | 'dark' | 'system';

interface SettingsContextType {
    theme: ThemeType;
    setTheme: (theme: ThemeType) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const SETTINGS_STORAGE_KEY = '@kindercampus_admin_settings';

export function SettingsProvider({ children }: { children: ReactNode }) {
    const [theme, setThemeState] = useState<ThemeType>('system');

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        try {
            const storedSettings = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
            if (storedSettings) {
                const parsed = JSON.parse(storedSettings);
                if (parsed.theme) {
                    setThemeState(parsed.theme);
                }
            }
        } catch (error) {
            console.error('Error loading settings:', error);
        }
    };

    const setTheme = async (newTheme: ThemeType) => {
        setThemeState(newTheme);
        try {
            const storedSettings = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
            const settings = storedSettings ? JSON.parse(storedSettings) : {};
            settings.theme = newTheme;
            await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
        } catch (error) {
            console.error('Error saving settings:', error);
        }
    };

    return (
        <SettingsContext.Provider value={{ theme, setTheme }}>
            {children}
        </SettingsContext.Provider>
    );
}

export function useSettings() {
    const context = useContext(SettingsContext);
    if (context === undefined) {
        throw new Error('useSettings must be used within a SettingsProvider');
    }
    return context;
}
