import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { Event } from '../types/supabase';

export function useEvents() {
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchEvents = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const { data, error } = await supabase
                .from('events')
                .select('*')
                .order('event_start', { ascending: false });

            if (error) throw error;
            setEvents(data || []);
        } catch (err: any) {
            console.error('Error fetching events:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    const createEvent = async (eventData: {
        title: string;
        content?: any;
        image_url?: string;
        location?: string;
        event_start: string;
        event_end?: string;
        contact_person?: string;
        max_participants?: number;
        is_cancelled?: boolean;
    }) => {
        try {
            const { data, error } = await supabase
                .from('events')
                .insert({
                    title: eventData.title,
                    content: eventData.content || null,
                    image_url: eventData.image_url || null,
                    location: eventData.location || null,
                    event_start: eventData.event_start,
                    event_end: eventData.event_end || null,
                    contact_person: eventData.contact_person || null,
                    max_participants: eventData.max_participants || null,
                    is_cancelled: eventData.is_cancelled ?? false,
                })
                .select()
                .single();

            if (error) throw error;
            await fetchEvents();
            return { data, error: null };
        } catch (err: any) {
            return { data: null, error: err.message };
        }
    };

    const updateEvent = async (id: string, eventData: {
        title?: string;
        content?: any;
        image_url?: string;
        location?: string;
        event_start?: string;
        event_end?: string;
        contact_person?: string;
        max_participants?: number;
        is_cancelled?: boolean;
    }) => {
        try {
            const { data, error } = await supabase
                .from('events')
                .update(eventData)
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            await fetchEvents();
            return { data, error: null };
        } catch (err: any) {
            return { data: null, error: err.message };
        }
    };

    const deleteEvent = async (id: string) => {
        try {
            const { error } = await supabase
                .from('events')
                .delete()
                .eq('id', id);

            if (error) throw error;
            await fetchEvents();
            return { error: null };
        } catch (err: any) {
            return { error: err.message };
        }
    };

    return {
        events,
        loading,
        error,
        fetchEvents,
        createEvent,
        updateEvent,
        deleteEvent,
    };
}
