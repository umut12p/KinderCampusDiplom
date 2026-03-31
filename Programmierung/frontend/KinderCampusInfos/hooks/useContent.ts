import { useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { Database } from '../types/supabase';

type Event = Database['public']['Tables']['events']['Row'];
type News = Database['public']['Tables']['news']['Row'];

const PAGE_SIZE = 10;

export function useContent() {
    const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);
    const [pastEvents, setPastEvents] = useState<Event[]>([]);
    const [news, setNews] = useState<News[]>([]);

    const [hasMoreUpcoming, setHasMoreUpcoming] = useState(true);
    const [hasMorePast, setHasMorePast] = useState(true);
    const [hasMoreNews, setHasMoreNews] = useState(true);

    const [loading, setLoading] = useState(false);
    const [loadingUpcoming, setLoadingUpcoming] = useState(false);
    const [loadingPast, setLoadingPast] = useState(false);
    const [loadingNews, setLoadingNews] = useState(false);

    const [error, setError] = useState<string | null>(null);

    // --- REFRESH / INITIAL FETCH ---
    const refresh = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            await Promise.all([
                fetchInitialUpcoming(),
                fetchInitialPast(),
                fetchInitialNews()
            ]);
        } catch (err: any) {
            console.error('Error refreshing content:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    // --- UPCOMING EVENTS (Ascending: Today -> Future) ---
    const fetchInitialUpcoming = async () => {
        const today = new Date().toISOString();
        const { data, error } = await supabase
            .from('events')
            .select('*')
            .gte('event_start', today)
            .order('event_start', { ascending: true })
            .limit(PAGE_SIZE);

        if (error) throw error;
        setUpcomingEvents(data || []);
        setHasMoreUpcoming((data?.length || 0) >= PAGE_SIZE);
    };

    const loadMoreUpcoming = async () => {
        if (!hasMoreUpcoming || loadingUpcoming || upcomingEvents.length === 0) return;
        setLoadingUpcoming(true);
        try {
            const lastEvent = upcomingEvents[upcomingEvents.length - 1];
            const { data, error } = await supabase
                .from('events')
                .select('*')
                .gte('event_start', lastEvent.event_start)
                .neq('id', lastEvent.id)
                .order('event_start', { ascending: true })
                .limit(PAGE_SIZE);

            if (error) throw error;

            if (data && data.length > 0) {
                // Filter out any duplicates just in case
                setUpcomingEvents(prev => {
                    const existingIds = new Set(prev.map(e => e.id));
                    const newUnique = data.filter(e => !existingIds.has(e.id));
                    return [...prev, ...newUnique];
                });
                if (data.length < PAGE_SIZE) setHasMoreUpcoming(false);
            } else {
                setHasMoreUpcoming(false);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoadingUpcoming(false);
        }
    };

    // --- PAST EVENTS (Descending: Today -> Past) ---
    const fetchInitialPast = async () => {
        const today = new Date().toISOString();
        const { data, error } = await supabase
            .from('events')
            .select('*')
            .lt('event_start', today)
            .order('event_start', { ascending: false })
            .limit(PAGE_SIZE);

        if (error) throw error;
        setPastEvents(data || []);
        setHasMorePast((data?.length || 0) >= PAGE_SIZE);
    };

    const loadMorePast = async () => {
        if (!hasMorePast || loadingPast || pastEvents.length === 0) return;
        setLoadingPast(true);
        try {
            const lastEvent = pastEvents[pastEvents.length - 1];
            const { data, error } = await supabase
                .from('events')
                .select('*')
                .lte('event_start', lastEvent.event_start)
                .neq('id', lastEvent.id)
                .order('event_start', { ascending: false })
                .limit(PAGE_SIZE);

            if (error) throw error;

            if (data && data.length > 0) {
                setPastEvents(prev => {
                    const existingIds = new Set(prev.map(e => e.id));
                    const newUnique = data.filter(e => !existingIds.has(e.id));
                    return [...prev, ...newUnique];
                });
                if (data.length < PAGE_SIZE) setHasMorePast(false);
            } else {
                setHasMorePast(false);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoadingPast(false);
        }
    };

    // --- NEWS (Descending by published_at) ---
    const fetchInitialNews = async () => {
        const { data, error } = await supabase
            .from('news')
            .select('*')
            .eq('is_published', true)
            .order('published_at', { ascending: false })
            .limit(PAGE_SIZE);

        if (error) throw error;
        setNews(data || []);
        setHasMoreNews((data?.length || 0) >= PAGE_SIZE);
    };

    const loadMoreNews = async () => {
        if (!hasMoreNews || loadingNews || news.length === 0) return;
        setLoadingNews(true);
        try {
            const lastItem = news[news.length - 1];
            const { data, error } = await supabase
                .from('news')
                .select('*')
                .eq('is_published', true)
                .lte('published_at', lastItem.published_at) // Older than last
                .neq('id', lastItem.id)
                .order('published_at', { ascending: false })
                .limit(PAGE_SIZE);

            if (error) throw error;

            if (data && data.length > 0) {
                setNews(prev => {
                    const existingIds = new Set(prev.map(n => n.id));
                    const newUnique = data.filter(n => !existingIds.has(n.id));
                    return [...prev, ...newUnique];
                });
                if (data.length < PAGE_SIZE) setHasMoreNews(false);
            } else {
                setHasMoreNews(false);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoadingNews(false);
        }
    };

    // --- PERSONALIZED CONTENT ---
    const [personalizedEvents, setPersonalizedEvents] = useState<Event[]>([]);
    const [personalizedNews, setPersonalizedNews] = useState<News[]>([]);
    const [loadingPersonalized, setLoadingPersonalized] = useState(false);

    const fetchPersonalizedContent = useCallback(async (categoryIds: string[]) => {
        if (!categoryIds || categoryIds.length === 0) {
            setPersonalizedEvents([]);
            setPersonalizedNews([]);
            return;
        }

        setLoadingPersonalized(true);
        try {
            // Fetch personalized Events (Top 3)
            const { data: eventsData, error: eventsError } = await supabase.rpc('search_content', {
                search_query: '',
                filter_type: 'event',
                filter_category_ids: categoryIds,
                limit_results: 3,
                offset_results: 0
            });

            if (eventsError) {
                console.error("Error fetching personalized events:", eventsError);
                throw eventsError;
            }


            const pEvents = (eventsData as any[]).map(item => item.data);
            setPersonalizedEvents(pEvents);

            // Fetch personalized News (Top 3)
            const { data: newsData, error: newsError } = await supabase.rpc('search_content', {
                search_query: '',
                filter_type: 'news',
                filter_category_ids: categoryIds,
                limit_results: 3,
                offset_results: 0
            });

            if (newsError) {
                console.error("Error fetching personalized news:", newsError);
                throw newsError;
            }


            const pNews = (newsData as any[]).map(item => item.data);
            setPersonalizedNews(pNews);

        } catch (err: any) {
            console.error('Error fetching personalized content:', err);
        } finally {
            setLoadingPersonalized(false);
        }
    }, []);

    return {
        upcomingEvents,
        pastEvents,
        news,
        personalizedEvents,
        personalizedNews,
        loading, // Initial loading
        loadingUpcoming,
        loadingPast,
        loadingNews,
        loadingPersonalized,
        hasMoreUpcoming,
        hasMorePast,
        hasMoreNews,
        error,
        refresh,
        loadMoreUpcoming,
        loadMorePast,
        loadMoreNews,
        fetchPersonalizedContent
    };
}
