'use client';

import { CheckCircle2, XCircle, AlertCircle, Clock, ExternalLink, ArrowLeft, Star, BookOpen, Briefcase, MapPin, Calendar, Loader2, Bot } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { fetchCoursesForSkill, Course } from '@/actions/coursera';
import { fetchLinkedInJobs } from '@/actions/linkedin';
import CourseRecommendations from './CourseRecommendations';
import JobRecommendations from './JobRecommendations';
import TutorialRecommendations from './TutorialRecommendations';
import GanaChat from './GanaChat';
import { LayoutGroup } from 'framer-motion';

interface ResultsDashboardProps {
    data: {
        matched_skills: string[];
        missing_skills: string[];
        priority_missing_skills: string[];
        skill_gap_score: number;
        estimated_learning_time: string;
        core_skills_match?: number;
        secondary_skills_match?: number;
        soft_skills_match?: number;
        experience_compatibility?: number;
        job_title?: string;
    };
}

export default function ResultsDashboard({ data }: ResultsDashboardProps) {
    const [activeTab, setActiveTab] = useState<'analysis' | 'learning' | 'jobs' | 'gana'>('analysis');
    const [courses, setCourses] = useState<{ [key: string]: Course[] }>({});
    const [loadingCourses, setLoadingCourses] = useState(true);

    const score = data.skill_gap_score || 0;
    const radius = 88;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;

    useEffect(() => {
        async function getCourses() {
            const results: { [key: string]: Course[] } = {};
            await Promise.all(
                data.priority_missing_skills.map(async (skill) => {
                    const fetched = await fetchCoursesForSkill(skill);
                    results[skill] = fetched;
                })
            );
            setCourses(results);
            setLoadingCourses(false);
        }
        getCourses();
    }, [data.priority_missing_skills]);

    return (
        <div className="max-w-6xl mx-auto py-12 px-6 space-y-8">
            <div className="flex items-center justify-between">
                <Link href="/" className="flex items-center gap-2 text-white/60 hover:text-white transition-colors">
                    <ArrowLeft className="w-4 h-4" /> Back to Analysis
                </Link>
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2 text-white/60">
                        <Clock className="w-4 h-4" />
                        <span className="text-sm">Learning Time: {data.estimated_learning_time}</span>
                    </div>
                </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex items-center gap-1 p-1 bg-white/5 rounded-2xl w-fit">
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setActiveTab('analysis')}
                    className={`px-6 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-2 ${activeTab === 'analysis' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-white/40 hover:text-white/60'}`}
                >
                    <Star className="w-4 h-4" /> Skill Analysis
                </motion.button>
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setActiveTab('learning')}
                    className={`px-6 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-2 ${activeTab === 'learning' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-white/40 hover:text-white/60'}`}
                >
                    <BookOpen className="w-4 h-4" /> Learning Path
                </motion.button>
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setActiveTab('jobs')}
                    className={`px-6 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-2 ${activeTab === 'jobs' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-white/40 hover:text-white/60'}`}
                >
                    <Briefcase className="w-4 h-4" /> Job Match
                </motion.button>
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setActiveTab('gana')}
                    className={`px-6 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-2 ${activeTab === 'gana' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-white/40 hover:text-white/60'}`}
                >
                    <Bot className="w-4 h-4" /> Gana
                </motion.button>
            </div>

            <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
            >
                {activeTab === 'analysis' ? (
                    <div className="space-y-8">
                        {/* ... existing analysis content ... */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            {[
                                { label: 'Core Skills', value: data.core_skills_match, color: 'text-primary', border: 'hover:border-primary/30', bg: 'bg-primary/10' },
                                { label: 'Secondary Skills', value: data.secondary_skills_match, color: 'text-secondary', border: 'hover:border-secondary/30', bg: 'bg-secondary/10' },
                                { label: 'Soft Skills', value: data.soft_skills_match, color: 'text-emerald-500', border: 'hover:border-emerald-500/30', bg: 'bg-emerald-500/10' },
                                { label: 'Experience Match', value: data.experience_compatibility, color: 'text-amber-500', border: 'hover:border-amber-500/30', bg: 'bg-amber-500/10' },
                            ].map((item, idx) => (
                                <motion.div
                                    key={item.label}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    whileHover={{ y: -5, scale: 1.02, backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
                                    transition={{ delay: idx * 0.1 }}
                                    className={`glass p-6 text-center border border-white/5 transition-colors duration-300 ${item.border} cursor-default group`}
                                >
                                    <span className="text-sm text-white/40 block mb-1 group-hover:text-white/60 transition-colors">{item.label}</span>
                                    <div className={`text-2xl font-bold ${item.color}`}>
                                        {item.value || 0}%
                                    </div>
                                    <div className="mt-2 w-full h-1 bg-white/5 rounded-full overflow-hidden">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${item.value || 0}%` }}
                                            transition={{ duration: 1, delay: 0.5 + idx * 0.1 }}
                                            className={`h-full ${item.bg.replace('/10', '')} bg-current`}
                                            style={{ backgroundColor: 'currentColor' }}
                                        />
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <motion.div
                                whileHover={{ scale: 1.01 }}
                                className="glass p-8 flex flex-col items-center justify-center text-center space-y-4 border border-white/5 hover:border-primary/20 transition-colors duration-500"
                            >
                                <h2 className="text-xl font-semibold">Overall Match Score</h2>
                                <div className="relative w-48 h-48 flex items-center justify-center">
                                    <svg className="w-full h-full -rotate-90 overflow-visible">
                                        <circle
                                            cx="96"
                                            cy="96"
                                            r={radius}
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="8"
                                            className="text-white/5"
                                        />
                                        <motion.circle
                                            cx="96"
                                            cy="96"
                                            r={radius}
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="8"
                                            strokeDasharray={circumference}
                                            initial={{ strokeDashoffset: circumference }}
                                            animate={{ strokeDashoffset: offset }}
                                            transition={{ duration: 1.5, ease: "easeOut" }}
                                            className="text-primary"
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                                        <motion.span
                                            initial={{ scale: 0.5, opacity: 0 }}
                                            animate={{ scale: 1, opacity: 1 }}
                                            transition={{ delay: 0.5, type: 'spring' }}
                                            className="text-5xl font-bold tracking-tighter"
                                        >
                                            {score}%
                                        </motion.span>
                                        <span className="text-[10px] text-white/40 uppercase font-bold tracking-widest mt-1">Ready</span>
                                    </div>
                                </div>
                                <p className="text-white/60 text-sm">
                                    Your profile matches {score}% of the target requirements.
                                </p>
                            </motion.div>

                            <div className="lg:col-span-2 glass p-8 space-y-6 border border-white/5">
                                <div className="flex items-center gap-2 text-accent">
                                    <AlertCircle className="w-6 h-6" />
                                    <h2 className="text-xl font-semibold">Priority Missing Skills</h2>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {(data.priority_missing_skills || []).map((skill, i) => {
                                        const skillName = typeof skill === 'object' ? JSON.stringify(skill) : String(skill);
                                        return (
                                            <motion.div
                                                key={`priority-${skillName}-${i}`}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                whileHover={{ x: 5, backgroundColor: 'rgba(234, 179, 8, 0.15)' }}
                                                transition={{ delay: i * 0.1 }}
                                                className="flex items-center gap-3 p-4 bg-accent/10 border border-accent/20 rounded-xl cursor-default transition-colors duration-200"
                                            >
                                                <div className="w-2 h-2 rounded-full bg-accent" />
                                                <span className="font-medium text-accent">{skillName}</span>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                                <p className="text-sm text-white/40 italic">
                                    Focus on these critical skills first to maximize your chances of getting hired.
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="glass p-8 space-y-6 border border-white/5">
                                <div className="flex items-center gap-2 text-secondary">
                                    <CheckCircle2 className="w-6 h-6" />
                                    <h2 className="text-xl font-semibold">Matched Skills</h2>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {(data.matched_skills || []).map((skill, i) => {
                                        const skillName = typeof skill === 'object' ? JSON.stringify(skill) : String(skill);
                                        return (
                                            <motion.span
                                                key={`matched-${skillName}-${i}`}
                                                whileHover={{ scale: 1.1, backgroundColor: 'rgba(56, 189, 248, 0.2)' }}
                                                className="px-3 py-1 bg-secondary/10 border border-secondary/20 rounded-full text-sm text-secondary cursor-default transition-colors duration-200"
                                            >
                                                {skillName}
                                            </motion.span>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="glass p-8 space-y-6 border border-white/5">
                                <div className="flex items-center gap-2 text-rose-500">
                                    <XCircle className="w-6 h-6" />
                                    <h2 className="text-xl font-semibold">Other Missing Skills</h2>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {(data.missing_skills || []).map((skill, i) => {
                                        const skillName = typeof skill === 'object' ? JSON.stringify(skill) : String(skill);
                                        return (
                                            <motion.span
                                                key={`missing-${skillName}-${i}`}
                                                whileHover={{ scale: 1.1, backgroundColor: 'rgba(244, 63, 94, 0.2)' }}
                                                className="px-3 py-1 bg-rose-500/10 border border-rose-500/20 rounded-full text-sm text-rose-500 cursor-default transition-colors duration-200"
                                            >
                                                {skillName}
                                            </motion.span>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>
                ) : activeTab === 'learning' ? (
                    <div className="space-y-16">
                        <CourseRecommendations missingSkills={data.priority_missing_skills} />
                        <TutorialRecommendations missingSkills={data.priority_missing_skills} />
                    </div>
                ) : activeTab === 'jobs' ? (
                    <JobRecommendations matchedSkills={data.matched_skills} />
                ) : (
                    <GanaChat analysisContext={{
                        matched_skills: data.matched_skills,
                        missing_skills: data.missing_skills,
                        job_title: data.job_title
                    }} />
                )}
            </motion.div>
        </div>
    );
}
