import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { Meal } from '../types/supabase';

export function useMeals() {
    const [meals, setMeals] = useState<Meal[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchMeals = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const { data, error } = await supabase
                .from('meals')
                .select('*')
                .order('week_start_date', { ascending: false });

            if (error) throw error;
            setMeals(data || []);
        } catch (err: any) {
            console.error('Error fetching meals:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    const createMeal = async (mealData: {
        file_url: string;
        week_start_date: string;
    }) => {
        try {
            const { data, error } = await supabase
                .from('meals')
                .insert({
                    file_url: mealData.file_url,
                    week_start_date: mealData.week_start_date,
                })
                .select()
                .single();

            if (error) throw error;
            await fetchMeals();
            return { data, error: null };
        } catch (err: any) {
            return { data: null, error: err.message };
        }
    };

    const updateMeal = async (id: string, mealData: {
        file_url?: string;
        week_start_date?: string;
    }) => {
        try {
            const { data, error } = await supabase
                .from('meals')
                .update(mealData)
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            await fetchMeals();
            return { data, error: null };
        } catch (err: any) {
            return { data: null, error: err.message };
        }
    };

    const deleteMeal = async (id: string) => {
        try {
            const { error } = await supabase
                .from('meals')
                .delete()
                .eq('id', id);

            if (error) throw error;
            await fetchMeals();
            return { error: null };
        } catch (err: any) {
            return { error: err.message };
        }
    };

    const uploadMealFile = async (uri: string, fileName: string) => {
        try {
            const response = await fetch(uri);
            const blob = await response.blob();

            const { data, error } = await supabase.storage
                .from('meals')
                .upload(fileName, blob, {
                    contentType: 'application/pdf',
                    upsert: true,
                });

            if (error) throw error;

            const { data: urlData } = supabase.storage
                .from('meals')
                .getPublicUrl(data.path);

            return { url: urlData.publicUrl, error: null };
        } catch (err: any) {
            return { url: null, error: err.message };
        }
    };

    return {
        meals,
        loading,
        error,
        fetchMeals,
        createMeal,
        updateMeal,
        deleteMeal,
        uploadMealFile,
    };
}
