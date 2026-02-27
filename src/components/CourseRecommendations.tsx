'use client';

import { motion } from 'framer-motion';
import { ExternalLink, BookOpen, Star, Clock, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchCoursesForSkill, Course } from '@/actions/coursera';

interface CourseRecommendationsProps {
    missingSkills: string[];
}

export default function CourseRecommendations({ missingSkills }: CourseRecommendationsProps) {
    const [coursesBySkill, setCoursesBySkill] = useState<{ [key: string]: Course[] }>({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadRecommendations() {
            setLoading(true);
            const results: { [key: string]: Course[] } = {};

            // Limit to top 3 missing skills to avoid API spam
            const skillsToFetch = missingSkills.slice(0, 3);

            await Promise.all(
                skillsToFetch.map(async (skill) => {
                    const courses = await fetchCoursesForSkill(skill);
                    results[skill] = courses;
                })
            );

            setCoursesBySkill(results);
            setLoading(false);
        }

        if (missingSkills.length > 0) {
            loadRecommendations();
        } else {
            setLoading(false);
        }
    }, [missingSkills]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
                <Loader2 className="w-10 h-10 text-primary animate-spin" />
                <p className="text-white/60">Finding the best courses for you...</p>
            </div>
        );
    }

    if (Object.keys(coursesBySkill).length === 0) {
        return (
            <div className="text-center py-20 glass">
                <p className="text-white/40 italic">No course recommendations found for current missing skills.</p>
            </div>
        );
    }

    return (
        <div className="space-y-12">
            {Object.entries(coursesBySkill).map(([skill, courses], skillIdx) => (
                <div key={skill} className="space-y-6">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                            <BookOpen className="w-4 h-4 text-primary" />
                        </div>
                        <h3 className="text-xl font-semibold">Upskill in <span className="text-primary">{skill}</span></h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {courses.map((course, i) => (
                            <motion.a
                                key={`${skill}-${i}`}
                                href={course.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 + skillIdx * 0.2 }}
                                className="group glass p-6 hover:border-primary/50 transition-all duration-300 flex flex-col justify-between h-full"
                            >
                                <div className="space-y-4">
                                    <div className="aspect-video w-full rounded-lg bg-white/5 overflow-hidden relative">
                                        {course.image ? (
                                            <img src={course.image} alt={course.title} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-secondary/10">
                                                <BookOpen className="w-8 h-8 text-white/20" />
                                            </div>
                                        )}
                                        <div className="absolute top-2 right-2 px-2 py-1 bg-black/60 backdrop-blur-md rounded text-[10px] font-bold text-white uppercase">
                                            {course.platform}
                                        </div>
                                    </div>

                                    <h4 className="font-semibold text-lg line-clamp-2 group-hover:text-primary transition-colors">
                                        {course.title}
                                    </h4>

                                    {course.description && (
                                        <p className="text-sm text-white/40 line-clamp-3">
                                            {course.description}
                                        </p>
                                    )}
                                </div>

                                <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between">
                                    <div className="flex items-center gap-1.5 text-complementary">
                                        <Star className="w-4 h-4 fill-complementary" />
                                        <span className="text-sm font-medium">{course.rating}</span>
                                    </div>
                                    <div className="flex items-center gap-1 text-primary text-sm font-medium">
                                        View Course <ExternalLink className="w-3 h-3" />
                                    </div>
                                </div>
                            </motion.a>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}
