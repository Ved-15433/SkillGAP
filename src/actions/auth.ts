'use server';

import { createClient } from '@/utils/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function login(formData: FormData) {
    try {
        const supabase = await createClient();

        const data = {
            email: formData.get('email') as string,
            password: formData.get('password') as string,
        };

        const { error } = await supabase.auth.signInWithPassword(data);

        if (error) {
            return { error: error.message };
        }

        revalidatePath('/', 'layout');
        redirect('/analyze');
    } catch (err: any) {
        if (err.message === 'NEXT_REDIRECT') throw err;
        console.error('Login crash:', err);
        return { error: err.message || 'An unexpected error occurred during login' };
    }
}

export async function signInWithOAuth(provider: 'google' | 'github') {
    const supabase = await createClient();

    // Create site's origin URL for the redirect
    const { headers } = await import('next/headers');
    const headerList = await headers();
    const origin = headerList.get('origin') || headerList.get('host') || '';
    const protocol = origin.includes('localhost') ? 'http' : 'https';
    const absoluteOrigin = origin.startsWith('http') ? origin : `${protocol}://${origin}`;

    const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
            redirectTo: `${absoluteOrigin}/auth/callback`,
        },
    });

    if (error) {
        console.error(`${provider} login error:`, error.message);
        return { error: error.message };
    }

    if (data.url) {
        redirect(data.url);
    }
}

export async function signup(formData: FormData) {
    try {
        const supabase = await createClient();

        const email = formData.get('email') as string;
        const password = formData.get('password') as string;

        if (!email || !password) {
            return { error: 'Email and password are required' };
        }

        const { data, error } = await supabase.auth.signUp({
            email,
            password,
        });

        if (error) {
            console.error('Signup error:', error.message);
            return { error: error.message };
        }

        // If email confirmation is turned off in Supabase, data.session will be present
        if (data?.session) {
            revalidatePath('/', 'layout');
            redirect('/analyze');
        }

        return { success: 'OTP sent! Please check your email.', showOtp: true, email };
    } catch (err: any) {
        if (err.message === 'NEXT_REDIRECT') throw err; // Allow Next.js redirects to work
        console.error('Signup crash:', err);
        return { error: err.message || 'An unexpected error occurred during signup' };
    }
}

export async function verifyOtp(email: string, token: string, type: any = 'signup') {
    try {
        const supabase = await createClient();

        const { error } = await supabase.auth.verifyOtp({
            email,
            token,
            type: type,
        });

        if (error) {
            return { error: error.message };
        }

        revalidatePath('/', 'layout');
        redirect('/analyze');
    } catch (err: any) {
        if (err.message === 'NEXT_REDIRECT') throw err;
        console.error('Verify OTP crash:', err);
        return { error: err.message || 'An unexpected error occurred during verification' };
    }
}

export async function signOut() {
    try {
        const supabase = await createClient();
        const { error } = await supabase.auth.signOut();

        if (error) {
            console.error('Error signing out:', error);
        }
    } catch (err) {
        console.error('Sign out crash:', err);
    } finally {
        revalidatePath('/', 'layout');
        redirect('/');
    }
}

export async function getUser() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    return user;
}
