import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '../lib/supabase';

// --- 1. TYPE DEFINITIONS ---

export interface NewsItem {
    id: string;
    title: string;
    content: any;
    image_url: string | null;
    published_at: string;
    is_published: boolean;
    created_at: string;
}

export interface EventItem {
    id: string;
    title: string;
    content: any;
    image_url: string | null;
    location: string | null;
    event_start: string;
    event_end: string | null;
    contact_person: string | null;
    max_participants: number | null;
    is_cancelled: boolean;
    created_at: string;
}

export interface SearchResult {
    id: string;
    type: 'news' | 'event';
    match_score: number;
    data: NewsItem | EventItem;
}

export type FilterType = 'all' | 'news' | 'event';


export function useSearch() {
    // Inputs
    const [query, setQuery] = useState('');
    const [filterType, setFilterType] = useState<FilterType>('all');
    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

    // Outputs
    const [results, setResults] = useState<SearchResult[]>([]);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);

    // Pagination Refs
    const offsetRef = useRef(0);
    const LIMIT = 20;

    // --- SEARCH LOGIC ---
    const fetchResults = useCallback(async (isLoadMore = false) => {
        // 1. Safety Checks
        if (loading) return;
        if (isLoadMore && !hasMore) return;

        setLoading(true);

        try {
            // 2. Reset offset on fresh search
            if (!isLoadMore) {
                offsetRef.current = 0;
            }

            // 3. Call Supabase RPC
            const { data, error } = await supabase.rpc('search_content', {
                search_query: query,
                filter_type: filterType,
                filter_category_ids: selectedCategories.length > 0 ? selectedCategories : null,
                limit_results: LIMIT,
                offset_results: offsetRef.current
            });

            if (error) throw error;

            // 4. Cast Data
            const newResults = data as SearchResult[];

            // 5. Update State
            if (isLoadMore) {
                setResults(prev => [...prev, ...newResults]);
            } else {
                setResults(newResults);
            }

            // 6. Handle Pagination State
            if (newResults.length < LIMIT) {
                setHasMore(false);
            } else {
                setHasMore(true);
                offsetRef.current += LIMIT;
            }

        } catch (err) {
            console.error('Search Error:', err);
        } finally {
            setLoading(false);
        }
    }, [query, filterType, selectedCategories]);


    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchResults(false);
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [query, filterType, selectedCategories]);

    // --- PUBLIC METHODS ---
    const loadMore = () => {
        if (hasMore && !loading) {
            fetchResults(true);
        }
    };

    const refresh = () => {
        setHasMore(true);
        fetchResults(false);
    };

    return {
        query, setQuery,
        filterType, setFilterType,
        selectedCategories, setSelectedCategories,
        results,
        loading,
        hasMore,
        loadMore,
        refresh
    };
}