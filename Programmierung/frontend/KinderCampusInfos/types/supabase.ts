export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
    public: {
        Tables: {
            categories: {
                Row: {
                    id: string
                    name: string
                    created_at: string
                }
                Insert: {
                    id?: string
                    name: string
                    created_at?: string
                }
                Update: {
                    id?: string
                    name?: string
                    created_at?: string
                }
            }
            events: {
                Row: {
                    id: string
                    title: string
                    content: Json | null
                    image_url: string | null
                    location: string | null
                    event_start: string
                    event_end: string | null
                    contact_person: string | null
                    max_participants: number | null
                    is_cancelled: boolean | null
                    created_at: string
                }
                Insert: {
                    id?: string
                    title: string
                    content?: Json | null
                    image_url?: string | null
                    location?: string | null
                    event_start: string
                    event_end?: string | null
                    contact_person?: string | null
                    max_participants?: number | null
                    is_cancelled?: boolean | null
                    created_at?: string
                }
                Update: {
                    id?: string
                    title?: string
                    content?: Json | null
                    image_url?: string | null
                    location?: string | null
                    event_start?: string
                    event_end?: string | null
                    contact_person?: string | null
                    max_participants?: number | null
                    is_cancelled?: boolean | null
                    created_at?: string
                }
            }
            news: {
                Row: {
                    id: string
                    title: string
                    content: Json | null
                    image_url: string | null
                    is_published: boolean | null
                    published_at: string | null
                    created_at: string
                }
                Insert: {
                    id?: string
                    title: string
                    content?: Json | null
                    image_url?: string | null
                    is_published?: boolean | null
                    published_at?: string | null
                    created_at?: string
                }
                Update: {
                    id?: string
                    title?: string
                    content?: Json | null
                    image_url?: string | null
                    is_published?: boolean | null
                    published_at?: string | null
                    created_at?: string
                }
            }
            meals: {
                Row: {
                    id: string
                    file_url: string
                    week_start_date: string
                    created_at: string
                }
                Insert: {
                    id?: string
                    file_url: string
                    week_start_date: string
                    created_at?: string
                }
                Update: {
                    id?: string
                    file_url?: string
                    week_start_date?: string
                    created_at?: string
                }
            }
        }
    }
}
