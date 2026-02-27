'use client';

import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import AnalysisForm from '@/components/AnalysisForm';

export default function AnalyzePage() {
    return (
        <main className="min-h-screen bg-background relative overflow-hidden">
            {/* Background Decor */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 blur-[120px] -z-10" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-secondary/10 blur-[120px] -z-10" />

            <Navbar />

            <div className="pt-24 pb-12">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                >
                    <AnalysisForm />
                </motion.div>
            </div>

            {/* Simple Footer for this page */}
            <footer className="py-8 px-6 border-t border-white/5 text-center">
                <p className="text-xs text-white/20">
                    © {new Date().getFullYear()} SkillGap Analyzer. Secure & AI-Powered Document Analysis.
                </p>
            </footer>
        </main>
    );
}
