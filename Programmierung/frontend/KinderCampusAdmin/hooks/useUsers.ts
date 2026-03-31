import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { Profile } from '../types/supabase';

export function useUsers() {
    const [users, setUsers] = useState<Profile[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setUsers(data || []);
        } catch (err: any) {
            console.error('Error fetching users:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    const updateUser = async (id: string, userData: {
        full_name?: string;
        is_admin?: boolean;
    }) => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .update({
                    ...userData,
                    updated_at: new Date().toISOString(),
                })
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            await fetchUsers();
            return { data, error: null };
        } catch (err: any) {
            return { data: null, error: err.message };
        }
    };

    const toggleAdminStatus = async (id: string, isAdmin: boolean) => {
        return updateUser(id, { is_admin: isAdmin });
    };

    return {
        users,
        loading,
        error,
        fetchUsers,
        updateUser,
        toggleAdminStatus,
    };
}
