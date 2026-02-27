'use client';

import { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Briefcase, History, Send, LogOut, User, Loader2, ArrowRight } from 'lucide-react';
import { createClient } from '@/utils/supabase/client';
import { signOut } from '@/actions/auth';

export default function Navbar() {
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isPending, startTransition] = useTransition();
    const supabase = createClient();

    useEffect(() => {
        const checkUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            setUser(user);
            setLoading(false);
        };
        checkUser();

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
            setLoading(false);
        });

        return () => subscription.unsubscribe();
    }, [supabase.auth]);

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-background/80 backdrop-blur-xl">
            <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                <Link href="/" className="flex items-center gap-2 group">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-primary/20">
                        <Send className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">SkillGap</span>
                        <span className="text-sm block text-primary font-medium leading-none">Analyzer</span>
                    </div>
                </Link>

                <div className="hidden md:flex items-center gap-8">
                    <Link href="/#features" className="text-sm font-medium text-white/60 hover:text-white transition-colors">Features</Link>
                    <Link href="/#stats" className="text-sm font-medium text-white/60 hover:text-white transition-colors">Impact</Link>
                    <AnimatePresence>
                        {user && (
                            <motion.div
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -10 }}
                            >
                                <Link href="/history" className="text-sm font-medium text-white/60 hover:text-white transition-colors flex items-center gap-2">
                                    <History className="w-4 h-4" /> History
                                </Link>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <div className="flex items-center gap-4">
                    {!loading && (
                        user ? (
                            <div className="flex items-center gap-4">
                                <div className="flex flex-col items-end mr-2">
                                    <span className="text-[10px] text-white/40 uppercase font-bold tracking-widest leading-none mb-1">Operator ID</span>
                                    <span className="text-sm text-primary font-bold leading-none truncate max-w-[200px]">{user.email}</span>
                                </div>
                                <button
                                    onClick={() => startTransition(() => signOut())}
                                    disabled={isPending}
                                    className={`flex items-center gap-2 px-6 py-2.5 rounded-full border border-rose-500/20 bg-rose-500/10 text-rose-500 text-sm font-bold transition-all duration-300 ${isPending ? 'opacity-50 cursor-not-allowed' : 'hover:bg-rose-500 hover:text-white hover:shadow-lg hover:shadow-rose-500/20'}`}
                                >
                                    {isPending ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <LogOut className="w-4 h-4" />
                                    )}
                                    <span>{isPending ? 'Exiting...' : 'Logout'}</span>
                                </button>
                            </div>
                        ) : (
                            <Link
                                href="/auth"
                                className="bg-primary text-white px-8 py-2.5 rounded-full text-sm font-bold hover:glow-button transition-all duration-300 shadow-lg shadow-primary/20 flex items-center gap-2"
                            >
                                <span>Get Started</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        )
                    )}
                </div>
            </div>
        </nav>
    );
}
