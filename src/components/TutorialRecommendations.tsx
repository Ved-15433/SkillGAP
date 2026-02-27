'use client';

import { motion } from 'framer-motion';
import { Youtube, ExternalLink, Play, Clock, Eye, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchYouTubeTutorials, YouTubeVideo } from '@/actions/youtube';

interface TutorialRecommendationsProps {
    missingSkills: string[];
}

export default function TutorialRecommendations({ missingSkills }: TutorialRecommendationsProps) {
    const [tutorialsBySkill, setTutorialsBySkill] = useState<{ [key: string]: YouTubeVideo[] }>({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadTutorials() {
            setLoading(true);
            const results: { [key: string]: YouTubeVideo[] } = {};

            // Focus on top 2 missing skills to keep the list focused
            const skillsToFetch = (missingSkills || []).slice(0, 2);

            if (skillsToFetch.length === 0) {
                setLoading(false);
                return;
            }

            await Promise.all(
                skillsToFetch.map(async (skill) => {
                    const videos = await fetchYouTubeTutorials(skill);
                    results[skill] = videos;
                })
            );

            setTutorialsBySkill(results);
            setLoading(false);
        }

        loadTutorials();
    }, [missingSkills]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-10 space-y-4">
                <Loader2 className="w-8 h-8 text-rose-500 animate-spin" />
                <p className="text-white/40 text-sm">Curating expert YouTube tutorials...</p>
            </div>
        );
    }

    const hasAnyTutorials = Object.values(tutorialsBySkill).some(v => v.length > 0);
    if (!hasAnyTutorials) return null;

    return (
        <div className="space-y-12 mt-16">
            <div className="flex items-center gap-3 border-b border-white/5 pb-4">
                <div className="w-10 h-10 rounded-xl bg-rose-500/10 flex items-center justify-center">
                    <Youtube className="w-6 h-6 text-rose-500" />
                </div>
                <div>
                    <h2 className="text-xl font-bold">Quick-Start Tutorials</h2>
                    <p className="text-sm text-white/40">Free expert guides to bridge your initial gaps</p>
                </div>
            </div>

            {Object.entries(tutorialsBySkill).map(([skill, videos], skillIdx) => (
                videos.length > 0 && (
                    <div key={skill} className="space-y-6">
                        <h3 className="text-lg font-semibold flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                            Master <span className="text-rose-400">{skill}</span>
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {videos.map((video, i) => (
                                <motion.a
                                    key={`${skill}-${video.id}-${i}`}
                                    href={video.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.1 + skillIdx * 0.2 }}
                                    whileHover={{ scale: 1.02 }}
                                    className="group glass border border-white/5 hover:border-rose-500/30 overflow-hidden transition-all duration-300 flex flex-col"
                                >
                                    <div className="aspect-video w-full relative overflow-hidden bg-white/5">
                                        {video.thumbnail ? (
                                            <img
                                                src={video.thumbnail}
                                                alt={video.title}
                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-rose-500/5">
                                                <Youtube className="w-10 h-10 text-rose-500/20" />
                                            </div>
                                        )}
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <div className="w-12 h-12 rounded-full bg-rose-500 flex items-center justify-center shadow-xl shadow-rose-500/40">
                                                <Play className="w-6 h-6 text-white fill-white" />
                                            </div>
                                        </div>
                                        <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/80 backdrop-blur-md rounded text-[10px] font-bold text-white">
                                            TUTORIAL
                                        </div>
                                    </div>

                                    <div className="p-5 flex-1 flex flex-col justify-between">
                                        <div className="space-y-3">
                                            <span className="text-[10px] text-rose-400 uppercase font-bold tracking-widest leading-none">
                                                {video.channelTitle}
                                            </span>
                                            <h4 className="font-bold text-sm leading-tight group-hover:text-rose-400 transition-colors line-clamp-2">
                                                {video.title}
                                            </h4>
                                        </div>

                                        <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between text-[11px] text-white/40">
                                            <div className="flex items-center gap-3">
                                                <span className="flex items-center gap-1">
                                                    <Eye className="w-3 h-3" /> {video.viewCount}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Clock className="w-3 h-3" /> {video.publishedTime}
                                                </span>
                                            </div>
                                            <ExternalLink className="w-3 h-3 group-hover:text-rose-400" />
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
