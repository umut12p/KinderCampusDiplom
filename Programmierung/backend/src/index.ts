import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import { supabase } from './supabaseClient';
import { authenticateUser } from './middleware/auth';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Routes

// GET / - Test Endpoint
app.get('/', (req: Request, res: Response) => {
    res.json({ message: 'Informationsapp Kindercampus API is running' });
});

// --- Public Routes ---

// GET /posts - Fetch published news
app.get('/posts', async (req: Request, res: Response) => {
    try {
        const { data, error } = await supabase
            .from('news')
            .select('*')
            .eq('is_published', true)
            .order('published_at', { ascending: false });

        if (error) throw error;
        res.json(data);
    } catch (error: any) {
        console.error('Error fetching posts:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// GET /events - List events
app.get('/events', async (req: Request, res: Response) => {
    try {
        const { category_id, date } = req.query;
        let query = supabase.from('events').select('*').order('event_date', { ascending: true });

        if (category_id) {
            query = query.eq('category_id', category_id);
        }
        if (date) {
            query = query.eq('event_date', date);
        }

        const { data, error } = await query;
        if (error) throw error;
        res.json(data);
    } catch (error: any) {
        console.error('Error fetching events:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// GET /meals/current - Get current meal plan
app.get('/meals/current', async (req: Request, res: Response) => {
    try {
        const today = new Date();
        const day = today.getDay();
        const diff = today.getDate() - day + (day === 0 ? -6 : 1);
        const monday = new Date(today.setDate(diff));
        const dateString = monday.toISOString().split('T')[0];

        const { data, error } = await supabase
            .from('meals')
            .select('*')
            .lte('week_start_date', new Date().toISOString())
            .order('week_start_date', { ascending: false })
            .limit(1);

        if (error) throw error;
        res.json(data ? data[0] : null);
    } catch (error: any) {
        console.error('Error fetching meals:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// --- Protected Routes ---

// GET /me - Get Profile
app.get('/me', authenticateUser, async (req: Request, res: Response) => {
    try {
        const userId = "2161a167-caa2-4779-b9b2-46c8896895e8" // req.user!.id;

        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single();

        if (error) throw error;
        res.json(data);
    } catch (error: any) {
        console.error('Error fetching profile:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// PUT /me - Update Profile (Interests)
app.put('/me', authenticateUser, async (req: Request, res: Response) => {
    try {
        const userId = req.user!.id;
        const { interests } = req.body;

        if (!interests) {
            res.status(400).json({ error: 'Missing interests in body' });
            return;
        }

        const { data, error } = await supabase
            .from('profiles')
            .update({ interests })
            .eq('id', userId)
            .select()
            .single();

        if (error) throw error;
        res.json(data);
    } catch (error: any) {
        console.error('Error updating profile:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// GET /me/registrations - Get Event Registrations
app.get('/me/registrations', authenticateUser, async (req: Request, res: Response) => {
    try {
        const userId = req.user!.id;
        const { data, error } = await supabase
            .from('event_registrations')
            .select('*, events(*)')
            .eq('user_id', userId);

        if (error) throw error;
        res.json(data);
    } catch (error: any) {
        console.error('Error fetching registrations:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// GET /me/favorites - Get Favorites (Polymorphic)
app.get('/me/favorites', authenticateUser, async (req: Request, res: Response) => {
    try {
        const userId = req.user!.id;

        // 1. Get all favorites
        const { data: favorites, error: favError } = await supabase
            .from('favorites')
            .select('*')
            .eq('user_id', userId);

        if (favError) throw favError;

        if (!favorites || favorites.length === 0) {
            res.json({ news: [], events: [] });
            return;
        }

        // 2. Separate IDs
        const newsIds = favorites.filter(f => f.news_id).map(f => f.news_id);
        const eventIds = favorites.filter(f => f.event_id).map(f => f.event_id);

        // 3. Fetch details in parallel
        const [newsResult, eventsResult] = await Promise.all([
            newsIds.length > 0 ? supabase.from('news').select('*').in('id', newsIds) : { data: [], error: null },
            eventIds.length > 0 ? supabase.from('events').select('*').in('id', eventIds) : { data: [], error: null }
        ]);

        if (newsResult.error) throw newsResult.error;
        if (eventsResult.error) throw eventsResult.error;

        res.json({
            news: newsResult.data || [],
            events: eventsResult.data || []
        });

    } catch (error: any) {
        console.error('Error fetching favorites:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// POST /me/push-token - Update Push Token
app.post('/me/push-token', authenticateUser, async (req: Request, res: Response) => {
    try {
        const userId = req.user!.id;
        const { push_token } = req.body;

        if (!push_token) {
            res.status(400).json({ error: 'Missing push_token' });
            return;
        }

        const { error } = await supabase
            .from('profiles')
            .update({ push_token })
            .eq('id', userId);

        if (error) throw error;
        res.json({ success: true });
    } catch (error: any) {
        console.error('Error updating push token:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// POST /events/:eventId/registrations - Register for Event
app.post('/events/:eventId/registrations', authenticateUser, async (req: Request, res: Response) => {
    try {
        const userId = req.user!.id;
        const { eventId } = req.params;
        const { status } = req.body; // e.g., 'registered', 'interested'

        const { data, error } = await supabase
            .from('event_registrations')
            .upsert({
                user_id: userId,
                event_id: eventId,
                status: status || 'registered'
            })
            .select()
            .single();

        if (error) throw error;
        res.json(data);
    } catch (error: any) {
        console.error('Error registering for event:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});
