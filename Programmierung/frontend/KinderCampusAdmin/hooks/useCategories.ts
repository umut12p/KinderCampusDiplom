import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { Category } from '../types/supabase';

export function useCategories() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchCategories = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const { data, error } = await supabase
                .from('categories')
                .select('*')
                .order('name', { ascending: true });

            if (error) throw error;
            setCategories(data || []);
        } catch (err: any) {
            console.error('Error fetching categories:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    const createCategory = async (name: string) => {
        try {
            const { data, error } = await supabase
                .from('categories')
                .insert({ name })
                .select()
                .single();

            if (error) throw error;
            await fetchCategories();
            return { data, error: null };
        } catch (err: any) {
            return { data: null, error: err.message };
        }
    };

    const updateCategory = async (id: string, name: string) => {
        try {
            const { data, error } = await supabase
                .from('categories')
                .update({ name })
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            await fetchCategories();
            return { data, error: null };
        } catch (err: any) {
            return { data: null, error: err.message };
        }
    };

    const deleteCategory = async (id: string) => {
        try {
            const { error } = await supabase
                .from('categories')
                .delete()
                .eq('id', id);

            if (error) throw error;
            await fetchCategories();
            return { error: null };
        } catch (err: any) {
            return { error: err.message };
        }
    };

    return {
        categories,
        loading,
        error,
        fetchCategories,
        createCategory,
        updateCategory,
        deleteCategory,
    };
}
