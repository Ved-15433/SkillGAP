'use client';

import { useEffect, useState } from 'react';
import ResultsDashboard from '@/components/ResultsDashboard';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';

export default function ResultsPage() {
    const [data, setData] = useState<any>(null);
    const router = useRouter();
    const searchParams = useSearchParams();
    const id = searchParams.get('id');
    const supabase = createClient();

    useEffect(() => {
        async function fetchData() {
            const { data: { user } } = await supabase.auth.getUser();

            if (id) {
                const query = supabase
                    .from('skill_gap_analyses')
                    .select('*')
                    .eq('id', id);

                if (user) {
                    query.eq('user_id', user.id);
                }

                const { data: analysis, error } = await query.single();

                if (analysis) {
                    setData(analysis);
                    return;
                }
            }

            const cached = localStorage.getItem('lastAnalysis');
            if (!cached) {
                router.push('/');
                return;
            }
            setData(JSON.parse(cached));
        }
        fetchData();
    }, [id, router]);

    if (!data) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
        </div>
    );

    return (
        <div className="min-h-screen bg-background text-foreground">
            <ResultsDashboard data={data} />
        </div>
    );
}
