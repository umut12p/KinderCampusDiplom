import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';

interface SettingsContextType {
    hapticsEnabled: boolean;
    toggleHaptics: () => void;
    theme: 'light' | 'dark' | 'system';
    switchTheme: (newTheme: 'light' | 'dark' | 'system') => void;
    loading: boolean;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [hapticsEnabled, setHapticsEnabled] = useState(true);
    const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('system');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        try {
            const storedHaptics = await AsyncStorage.getItem('settings_haptics');
            if (storedHaptics !== null) {
                setHapticsEnabled(JSON.parse(storedHaptics));
            }

            const storedTheme = await AsyncStorage.getItem('settings_theme');
            if (storedTheme !== null) {
                // Validate that the stored theme is a valid value
                const parsedTheme = JSON.parse(storedTheme);
                if (['light', 'dark', 'system'].includes(parsedTheme)) {
                    setTheme(parsedTheme);
                }
            }
        } catch (e) {
            console.error('Failed to load settings', e);
        } finally {
            setLoading(false);
        }
    };

    const toggleHaptics = async () => {
        try {
            const newValue = !hapticsEnabled;
            setHapticsEnabled(newValue);
            await AsyncStorage.setItem('settings_haptics', JSON.stringify(newValue));
            if (newValue) {
                Haptics.selectionAsync();
            }
        } catch (e) {
            console.error('Failed to save settings', e);
        }
    };

    const switchTheme = async (newTheme: 'light' | 'dark' | 'system') => {
        try {
            setTheme(newTheme);
            await AsyncStorage.setItem('settings_theme', JSON.stringify(newTheme));
            if (hapticsEnabled) {
                Haptics.selectionAsync();
            }
        } catch (e) {
            console.error('Failed to save theme', e);
        }
    };

    return (
        <SettingsContext.Provider value={{ hapticsEnabled, toggleHaptics, theme, switchTheme, loading }}>
            {children}
        </SettingsContext.Provider>
    );
};

export const useSettings = () => {
    const context = useContext(SettingsContext);
    if (context === undefined) {
        throw new Error('useSettings must be used within a SettingsProvider');
    }
    return context;
};
