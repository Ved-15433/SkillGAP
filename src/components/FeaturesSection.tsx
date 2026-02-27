'use client';

import { motion } from 'framer-motion';
import { Target, TrendingUp, ShieldCheck, Zap } from 'lucide-react';

const features = [
    {
        title: 'LLM-Powered Precision',
        description: 'Our advanced AI models analyze every line of your resume against specific job requirements with human-like understanding.',
        icon: Target,
        color: 'text-primary',
        bg: 'bg-primary/10',
    },
    {
        title: 'Smart Upskilling',
        description: 'Get direct recommendations for Coursera professional certificates that precisely fill your identified skill gaps.',
        icon: TrendingUp,
        color: 'text-secondary',
        bg: 'bg-secondary/10',
    },
    {
        title: 'Privacy Focused',
        description: 'Your data is encrypted and stored securely. We use unique hashes to ensure your privacy while optimizing analysis speed.',
        icon: ShieldCheck,
        color: 'text-complementary',
        bg: 'bg-complementary/10',
    },
    {
        title: 'Instant Results',
        description: 'No more waiting for manual feedback. Get a comprehensive skill gap score and learning roadmap in seconds.',
        icon: Zap,
        color: 'text-accent',
        bg: 'bg-accent/10',
    },
];

export default function FeaturesSection() {
    return (
        <section id="features" className="py-24 px-6">
            <div className="max-w-7xl mx-auto space-y-16">
                <div className="text-center space-y-4 max-w-2xl mx-auto">
                    <h2 className="text-3xl md:text-4xl font-bold">Engineered for your success</h2>
                    <p className="text-white/60">
                        Stop guessing what recruiters want. Our platform gives you the direct competitive advantage you need.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {features.map((feature, i) => (
                        <motion.div
                            key={feature.title}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            viewport={{ once: true }}
                            className="glass p-8 space-y-6 group hover:border-white/20 transition-all duration-300"
                        >
                            <div className={`w-12 h-12 rounded-2xl ${feature.bg} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                                <feature.icon className={`w-6 h-6 ${feature.color}`} />
                            </div>
                            <div className="space-y-3">
                                <h3 className="text-xl font-semibold">{feature.title}</h3>
                                <p className="text-sm text-white/40 leading-relaxed">
                                    {feature.description}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
