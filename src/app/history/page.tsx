'use client';

import { useEffect, useState } from 'react';
import { History, Search, ArrowRight, ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { createClient } from '@/utils/supabase/client';

interface HistoryItem {
    id: string;
    job_title: string;
    company_name: string;
    skill_gap_score: number;
    created_at: string;
}

export default function HistoryPage() {
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [loading, setLoading] = useState(true);
    const supabase = createClient();

    useEffect(() => {
        async function fetchHistory() {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                setLoading(false);
                return;
            }

            const { data, error } = await supabase
                .from('skill_gap_analyses')
                .select(`
                    id,
                    skill_gap_score,
                    created_at,
                    job_descriptions (
                        job_title,
                        company_name
                    )
                `)
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            if (error) {
                console.error('Error fetching history:', error);
            } else if (data) {
                const items: HistoryItem[] = data.map((item: any) => ({
                    id: item.id,
                    job_title: item.job_descriptions?.job_title || 'Unknown Role',
                    company_name: item.job_descriptions?.company_name || 'Unknown Company',
                    skill_gap_score: item.skill_gap_score,
                    created_at: new Date(item.created_at).toLocaleDateString(),
                }));
                setHistory(items);
            }
            setLoading(false);
        }
        fetchHistory();
    }, []);

    return (
        <div className="max-w-5xl mx-auto py-12 px-6">
            <div className="flex items-center justify-between mb-12">
                <div className="space-y-1">
                    <h1 className="text-3xl font-bold flex items-center gap-3">
                        <History className="text-primary w-8 h-8" /> Analysis History
                    </h1>
                    <p className="text-white/60">Review your past skill gap reports and track your progress.</p>
                </div>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                    <input
                        type="text"
                        placeholder="Search roles..."
                        className="bg-white/5 border border-white/10 rounded-full pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-primary transition-colors"
                    />
                </div>
            </div>

            <div className="space-y-4">
                {history.length === 0 ? (
                    <div className="glass p-12 text-center space-y-4">
                        <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto">
                            <History className="w-8 h-8 text-white/20" />
                        </div>
                        <p className="text-white/60">No analysis history found. Start your first analysis today!</p>
                        <Link href="/" className="inline-block text-primary hover:underline">Go to Home</Link>
                    </div>
                ) : (
                    history.map((item, i) => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="glass p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 group hover:border-primary/50 transition-colors"
                        >
                            <div className="space-y-1">
                                <h3 className="text-lg font-semibold group-hover:text-primary transition-colors">{item.job_title}</h3>
                                <div className="flex items-center gap-3 text-sm text-white/40">
                                    <span>{item.company_name}</span>
                                    <span>•</span>
                                    <span>{item.created_at}</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-8">
                                <div className="text-right">
                                    <div className="text-sm text-white/40 mb-1">Match Score</div>
                                    <div className={`text-xl font-bold ${item.skill_gap_score >= 80 ? 'text-secondary' : 'text-accent'}`}>
                                        {item.skill_gap_score}%
                                    </div>
                                </div>
                                <Link
                                    href={`/results?id=${item.id}`}
                                    className="p-3 bg-white/5 rounded-full group-hover:bg-primary group-hover:text-white transition-all"
                                >
                                    <ArrowRight className="w-5 h-5" />
                                </Link>
                            </div>
                        </motion.div>
                    ))
                )}
            </div>
        </div>
    );
}
