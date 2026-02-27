'use client';

import { motion } from 'framer-motion';

const stats = [
    { label: 'Skills Analyzed', value: '1.5M+', color: 'text-primary' },
    { label: 'Job Matches Found', value: '500k+', color: 'text-secondary' },
    { label: 'Active Learners', value: '60k+', color: 'text-complementary' },
    { label: 'Course Enrolments', value: '120k+', color: 'text-accent' },
];

export default function StatsSection() {
    return (
        <section id="stats" className="py-24 relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                    {stats.map((stat, i) => (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            viewport={{ once: true }}
                            className="text-center space-y-2"
                        >
                            <div className={`text-4xl lg:text-5xl font-bold tracking-tighter ${stat.color}`}>
                                {stat.value}
                            </div>
                            <div className="text-sm font-medium text-white/40 uppercase tracking-widest leading-none">
                                {stat.label}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>

            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[1px] bg-gradient-to-r from-transparent via-white/5 to-transparent z-0" />
        </section>
    );
}
