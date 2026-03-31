
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Database } from '../types/supabase';

type Meal = Database['public']['Tables']['meals']['Row'];

export function useMeals() {
    const [meals, setMeals] = useState<Meal[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchMeals = async () => {
        setLoading(true);
        setError(null);
        try {
            const { data, error } = await supabase
                .from('meals')
                .select('*')
                .order('week_start_date', { ascending: true });

            if (error) throw error;
            setMeals(data || []);
        } catch (err: any) {
            console.error('Error fetching meals:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMeals();
    }, []);

    return {
        meals,
        loading,
        error,
        refetch: fetchMeals,
    };
}
