import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { News } from '../types/supabase';

export function useNews() {
    const [news, setNews] = useState<News[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchNews = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const { data, error } = await supabase
                .from('news')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setNews(data || []);
        } catch (err: any) {
            console.error('Error fetching news:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    const createNews = async (newsData: {
        title: string;
        content?: any;
        image_url?: string;
        is_published?: boolean;
    }) => {
        try {
            const { data, error } = await supabase
                .from('news')
                .insert({
                    title: newsData.title,
                    content: newsData.content || null,
                    image_url: newsData.image_url || null,
                    is_published: newsData.is_published ?? false,
                    published_at: newsData.is_published ? new Date().toISOString() : null,
                })
                .select()
                .single();

            if (error) throw error;
            await fetchNews();
            return { data, error: null };
        } catch (err: any) {
            return { data: null, error: err.message };
        }
    };

    const updateNews = async (id: string, newsData: {
        title?: string;
        content?: any;
        image_url?: string;
        is_published?: boolean;
    }) => {
        try {
            const updateData: any = { ...newsData };
            if (newsData.is_published !== undefined && newsData.is_published) {
                updateData.published_at = new Date().toISOString();
            }

            const { data, error } = await supabase
                .from('news')
                .update(updateData)
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            await fetchNews();
            return { data, error: null };
        } catch (err: any) {
            return { data: null, error: err.message };
        }
    };

    const deleteNews = async (id: string) => {
        try {
            const { error } = await supabase
                .from('news')
                .delete()
                .eq('id', id);

            if (error) throw error;
            await fetchNews();
            return { error: null };
        } catch (err: any) {
            return { error: err.message };
        }
    };

    return {
        news,
        loading,
        error,
        fetchNews,
        createNews,
        updateNews,
        deleteNews,
    };
}
