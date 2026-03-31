import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { User, UserInterests, UserPushSettings } from '../types/user';
import { useAuth } from '../context/AuthContext';

export function useUserProfile() {
    const { user: authUser } = useAuth();
    const [userProfile, setUserProfile] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (authUser) {
            fetchUserProfile();
        } else {
            setLoading(false);
            setUserProfile(null);
        }
    }, [authUser]);

    const fetchUserProfile = async () => {
        try {
            setLoading(true);
            if (!authUser) return;

            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', authUser.id)
                .single();

            if (error) {
                throw error;
            }

            setUserProfile(data);
        } catch (err: any) {
            console.error('Error fetching user profile:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const updateInterests = async (newInterests: UserInterests) => {
        try {
            setLoading(true);
            if (!authUser) throw new Error('No user logged in');

            const { data, error } = await supabase
                .from('profiles')
                .update({ interests: newInterests })
                .eq('id', authUser.id)
                .select()
                .single();

            if (error) throw error;

            setUserProfile(data);
            return data;
        } catch (err: any) {
            console.error('Error updating interests:', err);
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const updatePushSettings = async (newSettings: UserPushSettings) => {
        try {
            setLoading(true);
            if (!authUser) throw new Error('No user logged in');

            const { data, error } = await supabase
                .from('profiles')
                .update({ push_settings: newSettings })
                .eq('id', authUser.id)
                .select()
                .single();

            if (error) throw error;

            setUserProfile(data);
            return data;
        } catch (err: any) {
            console.error('Error updating push settings:', err);
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return {
        userProfile,
        loading,
        error,
        refetch: fetchUserProfile,
        updateInterests,
        updatePushSettings
    };
}
