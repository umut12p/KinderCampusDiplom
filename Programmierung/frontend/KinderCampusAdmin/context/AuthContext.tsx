import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { Profile } from '../types/supabase';

// ============================================
// HARDCODED ADMIN LOGIN - NUR FÜR ENTWICKLUNG
// ============================================
const HARDCODED_ADMIN = {
    email: 'admin@kindercampus.de',
    password: 'admin123',
};

const MOCK_PROFILE: Profile = {
    id: 'dev-admin-001',
    email: 'admin@kindercampus.de',
    full_name: 'Admin User',
    avatar_url: null,
    interests: null,
    push_token: null,
    is_admin: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
};
// ============================================

interface AuthContextType {
    session: Session | null;
    user: User | null;
    profile: Profile | null;
    isLoggedIn: boolean;
    isAdmin: boolean;
    loading: boolean;
    signIn: (email: string, password: string) => Promise<{ error: string | null }>;
    signOut: () => Promise<void>;
    refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [session, setSession] = useState<Session | null>(null);
    const [user, setUser] = useState<User | null>(null);
    const [profile, setProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);
    const [isHardcodedLogin, setIsHardcodedLogin] = useState(false);

    const fetchProfile = async (userId: string) => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single();

            if (error) throw error;
            setProfile(data);
        } catch (error) {
            console.error('Error fetching profile:', error);
            setProfile(null);
        }
    };

    useEffect(() => {
        // Check if hardcoded login already active
        const checkHardcodedLogin = async () => {
            // Für Entwicklung: direkt laden ohne Session-Check
            setLoading(false);
        };

        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setUser(session?.user ?? null);
            if (session?.user) {
                fetchProfile(session.user.id);
            }
            setLoading(false);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (!isHardcodedLogin) {
                setSession(session);
                setUser(session?.user ?? null);
                if (session?.user) {
                    fetchProfile(session.user.id);
                } else {
                    setProfile(null);
                }
            }
        });

        return () => subscription.unsubscribe();
    }, [isHardcodedLogin]);

    const signIn = async (email: string, password: string) => {
        // HARDCODED LOGIN CHECK
        if (email === HARDCODED_ADMIN.email && password === HARDCODED_ADMIN.password) {
            console.log('🔓 Hardcoded Admin Login erfolgreich!');
            setIsHardcodedLogin(true);
            setProfile(MOCK_PROFILE);
            setUser({ id: MOCK_PROFILE.id, email: MOCK_PROFILE.email } as User);
            setSession({ user: { id: MOCK_PROFILE.id, email: MOCK_PROFILE.email } } as Session);
            return { error: null };
        }

        // Normal Supabase Login
        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) {
                return { error: error.message };
            }

            if (data.user) {
                await fetchProfile(data.user.id);
            }

            return { error: null };
        } catch (error: any) {
            return { error: error.message };
        }
    };

    const signOut = async () => {
        if (isHardcodedLogin) {
            setIsHardcodedLogin(false);
            setProfile(null);
            setUser(null);
            setSession(null);
            return;
        }
        await supabase.auth.signOut();
        setProfile(null);
    };

    const refreshProfile = async () => {
        if (user) {
            await fetchProfile(user.id);
        }
    };

    const value = {
        session,
        user,
        profile,
        isLoggedIn: !!session,
        isAdmin: profile?.is_admin ?? false,
        loading,
        signIn,
        signOut,
        refreshProfile,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
