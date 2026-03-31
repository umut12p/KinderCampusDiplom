import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

export function useFavorites() {
    const { user } = useAuth();
    const [favorites, setFavorites] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user) {
            fetchFavorites();
        } else {
            setFavorites([]);
        }
    }, [user]);

    const fetchFavorites = async () => {
        if (!user) return;
        try {
            const { data, error } = await supabase
                .from('favorites')
                .select('event_id, news_id')
                .eq('user_id', user.id);

            if (error) throw error;

            const favs = data?.map(item => item.event_id || item.news_id).filter(id => id !== null) as string[];
            setFavorites(favs || []);
        } catch (error) {
            console.error('Error fetching favorites:', error);
        }
    };

    const isFavorited = (itemId: string) => {
        return favorites.includes(itemId);
    };

    const toggleFavorite = async (itemId: string, type: 'event' | 'info') => {
        if (!user) return;

        const isCurrentlyFavorited = isFavorited(itemId);
        const newFavorites = isCurrentlyFavorited
            ? favorites.filter(id => id !== itemId)
            : [...favorites, itemId];

        setFavorites(newFavorites);

        try {
            if (isCurrentlyFavorited) {
                const column = type === 'event' ? 'event_id' : 'news_id';
                const { error } = await supabase
                    .from('favorites')
                    .delete()
                    .eq('user_id', user.id)
                    .eq(column, itemId);

                if (error) throw error;
            } else {
                const column = type === 'event' ? 'event_id' : 'news_id';
                const { error } = await supabase
                    .from('favorites')
                    .insert({
                        user_id: user.id,
                        [column]: itemId
                    });

                if (error) throw error;
            }
        } catch (error) {
            console.error('Error toggling favorite:', error);
            setFavorites(favorites);
            alert('Fehler beim Speichern des Favoriten.');
        }
    };

    return {
        favorites,
        toggleFavorite,
        isFavorited,
        loading
    };
}
