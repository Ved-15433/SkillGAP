'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, ArrowRight, UserPlus, LogIn, Github, Chrome } from 'lucide-react';
import { login, signup, signInWithOAuth, verifyOtp } from '@/actions/auth';
import Navbar from '@/components/Navbar';

export default function AuthPage() {
    const [mode, setMode] = useState<'login' | 'signup'>('login');
    const [showOtp, setShowOtp] = useState(false);
    const [userEmail, setUserEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [message, setMessage] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setMessage(null);

        const formData = new FormData(e.currentTarget);

        if (showOtp) {
            const otpCode = formData.get('otp') as string;
            const result = await verifyOtp(userEmail, otpCode, mode === 'signup' ? 'signup' : 'login');
            if (result && 'error' in result) {
                setError(result.error);
            }
        } else {
            const result = mode === 'login' ? await login(formData) : await signup(formData);

            if (result && 'error' in result && result.error) {
                setError(result.error);
            } else if (result && 'success' in result && result.success) {
                setMessage(result.success);
                // @ts-ignore - response from server action includes extra fields
                if (result.showOtp) {
                    setShowOtp(true);
                    // @ts-ignore
                    setUserEmail(result.email || '');
                }
            }
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-6 relative overflow-hidden">
            <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-primary/20 blur-[120px] -z-10 animate-pulse" />
            <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-secondary/10 blur-[120px] -z-10" />

            <Navbar />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md space-y-8"
            >
                <div className="text-center space-y-2">
                    <h1 className="text-3xl font-bold tracking-tight">
                        {showOtp ? 'Verify Account' : (mode === 'login' ? 'Welcome Back' : 'Get Started')}
                    </h1>
                    <p className="text-white/40 text-sm">
                        {showOtp
                            ? `Enter the 6-digit code sent to ${userEmail}`
                            : (mode === 'login'
                                ? 'Enter your credentials to access your career insights.'
                                : 'Create an account to start tracking your skill gaps.')}
                    </p>
                </div>

                <div className="glass p-8 space-y-6">
                    {!showOtp && (
                        <div className="flex p-1 bg-white/5 rounded-xl">
                            <button
                                onClick={() => { setMode('login'); setError(null); setMessage(null); }}
                                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-300 flex items-center justify-center gap-2 ${mode === 'login' ? 'bg-primary text-white shadow-lg' : 'text-white/40 hover:text-white/60'}`}
                            >
                                <LogIn className="w-4 h-4" /> Login
                            </button>
                            <button
                                onClick={() => { setMode('signup'); setError(null); setMessage(null); }}
                                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-300 flex items-center justify-center gap-2 ${mode === 'signup' ? 'bg-primary text-white shadow-lg' : 'text-white/40 hover:text-white/60'}`}
                            >
                                <UserPlus className="w-4 h-4" /> Sign Up
                            </button>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <AnimatePresence mode="wait">
                            {!showOtp ? (
                                <motion.div
                                    key="auth-fields"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    className="space-y-4"
                                >
                                    <div className="space-y-2">
                                        <label className="text-xs font-semibold text-white/60 uppercase tracking-wider">Email Address</label>
                                        <div className="relative group">
                                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-primary transition-colors" />
                                            <input
                                                name="email"
                                                type="email"
                                                required
                                                placeholder="name@example.com"
                                                className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-primary transition-all duration-300"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs font-semibold text-white/60 uppercase tracking-wider">Password</label>
                                        <div className="relative group">
                                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-primary transition-colors" />
                                            <input
                                                name="password"
                                                type="password"
                                                required
                                                placeholder="••••••••"
                                                className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-primary transition-all duration-300"
                                            />
                                        </div>
                                    </div>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="otp-field"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="space-y-4 text-center"
                                >
                                    <div className="space-y-2">
                                        <label className="text-xs font-semibold text-white/60 uppercase tracking-wider">Verification Code</label>
                                        <input
                                            name="otp"
                                            type="text"
                                            required
                                            maxLength={6}
                                            placeholder="000000"
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-center text-3xl font-mono tracking-[0.5em] focus:outline-none focus:border-primary transition-all duration-300"
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setShowOtp(false)}
                                        className="text-xs text-white/40 hover:text-white transition-colors"
                                    >
                                        Wrong email? Go back
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {error && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-medium"
                            >
                                {error}
                            </motion.div>
                        )}

                        {message && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-medium"
                            >
                                {message}
                            </motion.div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="glow-button w-full bg-primary text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 mt-4 disabled:opacity-50"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    {showOtp ? 'Verify OTP' : (mode === 'login' ? 'Sign In' : 'Create Account')}
                                    <ArrowRight className="w-4 h-4" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="relative py-4">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-white/10"></div>
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-background px-2 text-white/20">Or continue with</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <button
                            type="button"
                            onClick={() => signInWithOAuth('github')}
                            className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all duration-300 text-sm font-medium"
                        >
                            <Github className="w-4 h-4" /> GitHub
                        </button>
                        <button
                            type="button"
                            onClick={() => signInWithOAuth('google')}
                            className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all duration-300 text-sm font-medium"
                        >
                            <Chrome className="w-4 h-4" /> Google
                        </button>
                    </div>
                </div>

                <div className="text-center">
                    <button
                        onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
                        className="text-white/40 hover:text-primary text-sm font-medium transition-colors"
                    >
                        {mode === 'login'
                            ? "Don't have an account? Sign up"
                            : "Already have an account? Sign in"}
                    </button>
                </div>
            </motion.div>
        </div>
    );
}
