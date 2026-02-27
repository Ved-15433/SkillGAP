'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Send, CheckCircle2 } from 'lucide-react';
import { createClient } from '@/utils/supabase/client';
import StatsSection from './StatsSection';
import FeaturesSection from './FeaturesSection';
import CinematicHero from './CinematicHero';

export default function LandingPage() {
    const [user, setUser] = useState<any>(null);
    const supabase = createClient();

    useEffect(() => {
        const checkUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            setUser(user);
        };
        checkUser();
    }, [supabase.auth]);

    return (
        <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
            <CinematicHero user={user} />

            <StatsSection />

            <FeaturesSection />


            {/* Footer */}
            <footer className="py-12 px-6 border-t border-white/5 text-center">
                <div className="max-w-7xl mx-auto flex flex-col items-center gap-6">
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg bg-primary/20 flex items-center justify-center">
                            <Send className="w-3 h-3 text-primary" />
                        </div>
                        <span className="text-sm font-bold tracking-tight">SkillGap Analyzer</span>
                    </div>
                    <p className="text-xs text-white/20">
                        © {new Date().getFullYear()} SkillGap Analyzer. Built with Next.js, OpenAI, and Supabase.
                    </p>
                </div>
            </footer>
        </div>
    );
}
