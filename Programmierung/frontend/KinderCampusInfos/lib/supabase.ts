
import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const LargeSecureStore = {
    getItem: async (key: string) => {
        return await SecureStore.getItemAsync(key);
    },
    setItem: async (key: string, value: string) => {
        return await SecureStore.setItemAsync(key, value);
    },
    removeItem: async (key: string) => {
        return await SecureStore.deleteItemAsync(key);
    },
};

const SUPABASE_URL = 'https://mcekunqheysvhqxmhhwx.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1jZWt1bnFoZXlzdmhxeG1oaHd4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA2NTYyMzUsImV4cCI6MjA3NjIzMjIzNX0.fj52vWux6Jf-EQVTcb5_OPrFQ2h8p8YLieWvN5En4sk';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
        storage: Platform.OS === 'web' ? undefined : LargeSecureStore,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
    },
});
