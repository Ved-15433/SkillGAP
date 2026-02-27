'use client';

import { motion } from 'framer-motion';
import { ExternalLink, Briefcase, MapPin, Calendar, Loader2, Info } from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchLinkedInJobs, LinkedInJob } from '@/actions/linkedin';

interface JobRecommendationsProps {
    matchedSkills: string[];
}

export default function JobRecommendations({ matchedSkills }: JobRecommendationsProps) {
    const [jobsBySkill, setJobsBySkill] = useState<{ [key: string]: LinkedInJob[] }>({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadRecommendations() {
            setLoading(true);
            const results: { [key: string]: LinkedInJob[] } = {};

            // Limit to top 3 matched skills to provide targeted job paths
            const skillsToFetch = (matchedSkills || []).slice(0, 3);

            if (skillsToFetch.length === 0) {
                setLoading(false);
                return;
            }

            await Promise.all(
                skillsToFetch.map(async (skill) => {
                    // Search for each skill specifically
                    const jobs = await fetchLinkedInJobs([skill]);
                    results[skill] = jobs;
                })
            );

            setJobsBySkill(results);
            setLoading(false);
        }

        loadRecommendations();
    }, [matchedSkills]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
                <Loader2 className="w-10 h-10 text-primary animate-spin" />
                <p className="text-white/60 animate-pulse">Analyzing the job market for your skillset...</p>
            </div>
        );
    }

    const hasAnyJobs = Object.values(jobsBySkill).some(jobs => jobs.length > 0);

    if (!hasAnyJobs) {
        return (
            <div className="text-center py-20 glass border border-white/5 rounded-3xl">
                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
                    <Briefcase className="w-8 h-8 text-white/20" />
                </div>
                <h3 className="text-xl font-bold mb-2">No direct matches found</h3>
                <p className="text-white/40 max-w-md mx-auto px-6">
                    We couldn't find exact matches for your specific skill combination right now. Try refining your resume or checking back later!
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-16">
            <div className="flex items-center justify-between mb-8">
                <div className="space-y-1">
                    <h2 className="text-2xl font-bold flex items-center gap-3">
                        <Briefcase className="w-7 h-7 text-primary" />
                        Targeted Career Opportunities
                    </h2>
                    <p className="text-white/40 text-sm">Real-time roles matching your verified expertise</p>
                </div>
                <div className="hidden sm:flex items-center gap-2 px-4 py-1.5 bg-white/5 rounded-full border border-white/10 text-[10px] text-white/40 uppercase font-bold tracking-widest">
                    <Info className="w-3 h-3 text-primary" /> Powered by LinkedIn Intelligence
                </div>
            </div>

            {Object.entries(jobsBySkill).map(([skill, jobs], skillIdx) => (
                jobs.length > 0 && (
                    <div key={skill} className="space-y-6">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center border border-primary/20">
                                <Briefcase className="w-4 h-4 text-primary" />
                            </div>
                            <h3 className="text-xl font-semibold">Roles for <span className="text-primary font-bold">{skill}</span></h3>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {jobs.map((job, i) => (
                                <motion.a
                                    key={`${skill}-${job.id}-${i}`}
                                    href={job.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.1 + skillIdx * 0.2 }}
                                    whileHover={{ y: -8, scale: 1.02 }}
                                    className="group glass p-7 border border-white/5 hover:border-primary/50 transition-all duration-500 flex flex-col justify-between h-full relative overflow-hidden"
                                >
                                    {/* Abstract background glow */}
                                    <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-colors" />

                                    <div className="space-y-5 relative z-10">
                                        <div className="flex items-center justify-between">
                                            <div className="px-3 py-1 bg-primary/10 border border-primary/20 rounded-full text-[10px] font-bold text-primary uppercase tracking-tighter">
                                                Active Search
                                            </div>

                                            {/* Circular Progress Bar with Label */}
                                            <div className="flex items-center gap-3">
                                                <span className="text-[10px] text-white/40 uppercase font-bold tracking-widest leading-none">compatibility</span>
                                                <div className="relative w-12 h-12 flex items-center justify-center">
                                                    <svg className="w-full h-full -rotate-90">
                                                        <circle
                                                            cx="24"
                                                            cy="24"
                                                            r="20"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            strokeWidth="3"
                                                            className="text-white/5"
                                                        />
                                                        <motion.circle
                                                            cx="24"
                                                            cy="24"
                                                            r="20"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            strokeWidth="3"
                                                            strokeDasharray={125.6}
                                                            initial={{ strokeDashoffset: 125.6 }}
                                                            animate={{ strokeDashoffset: 125.6 - (job.match_score / 100) * 125.6 }}
                                                            transition={{ duration: 2, delay: 0.5 + i * 0.1 }}
                                                            className="text-primary"
                                                            strokeLinecap="round"
                                                        />
                                                    </svg>
                                                    <div className="absolute inset-0 flex items-center justify-center">
                                                        <span className="text-[10px] font-bold text-white">{job.match_score}%</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div>
                                            <h4 className="font-bold text-xl leading-tight group-hover:text-primary transition-colors line-clamp-2 mb-2">
                                                {job.title}
                                            </h4>
                                            <div className="space-y-2">
                                                <div className="flex items-center gap-2 text-white/60 text-sm">
                                                    <Briefcase className="w-4 h-4 text-primary/60" />
                                                    <span className="font-medium">{job.company}</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-white/40 text-sm">
                                                    <MapPin className="w-4 h-4" />
                                                    <span>{job.location}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-between relative z-10">
                                        <span className="text-xs text-white/30 font-medium">Posted {job.post_date}</span>
                                        <div className="flex items-center gap-2 text-primary text-sm font-bold group/btn">
                                            View Details
                                            <motion.div
                                                animate={{ x: [0, 5, 0] }}
                                                transition={{ repeat: Infinity, duration: 1.5 }}
                                            >
                                                <ExternalLink className="w-4 h-4" />
                                            </motion.div>
                                        </div>
                                    </div>
                                </motion.a>
                            ))}
                        </div>
                    </div>
                )
            ))}
        </div>
    );
}
