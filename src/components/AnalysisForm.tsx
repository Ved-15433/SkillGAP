'use client';

import { useEffect, useState } from 'react';
import { Upload, FileText, Send, User, Mail, Briefcase, Building2, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { processAnalysis } from '@/actions/analyze';
import { createClient } from '@/utils/supabase/client';
import { extractTextFromPDFClient } from '@/utils/pdf-client';

export default function AnalysisForm() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [parsing, setParsing] = useState(false);
    const [parsingJD, setParsingJD] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        jobTitle: '',
        company: '',
        resumeText: '',
        jdText: '',
    });

    const supabase = createClient();

    useEffect(() => {
        const checkUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                setUser(user);
                setFormData(prev => ({
                    ...prev,
                    name: user.user_metadata?.full_name || user.email?.split('@')[0] || '',
                    email: user.email || '',
                }));
            }
        };
        checkUser();
    }, [supabase.auth]);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, target: 'resumeText' | 'jdText') => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (target === 'resumeText') setParsing(true);
        else setParsingJD(true);

        try {
            if (file.type === 'application/pdf') {
                const text = await extractTextFromPDFClient(file);
                setFormData(prev => ({ ...prev, [target]: text }));
            } else {
                const text = await file.text();
                setFormData(prev => ({ ...prev, [target]: text }));
            }
        } catch (error) {
            console.error('Extraction failed:', error);
            alert('Failed to extract text from file. Please paste it manually.');
        } finally {
            if (target === 'resumeText') setParsing(false);
            else setParsingJD(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!user) {
            router.push('/auth');
            return;
        }

        setLoading(true);

        try {
            const analysis = await processAnalysis(formData);
            localStorage.setItem('lastAnalysis', JSON.stringify(analysis));
            router.push('/results');
        } catch (error) {
            console.error('Analysis failed:', error);
            alert('Analysis failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto py-12 px-6">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-12"
            >
                <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                    Analyze Your Skill Gap
                </h1>
                <p className="text-white/60">Upload your documents or paste the text to get started.</p>
            </motion.div>

            <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <h2 className="text-lg font-semibold flex items-center gap-2">
                            <User className="w-5 h-5 text-primary" /> Personal Information
                        </h2>
                        <div className="glass p-6 space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm text-white/60">Full Name</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-primary transition-colors"
                                    placeholder="John Doe"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm text-white/60">Email Address</label>
                                <input
                                    type="email"
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-primary transition-colors"
                                    placeholder="john@example.com"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-lg font-semibold flex items-center gap-2">
                            <Briefcase className="w-5 h-5 text-secondary" /> Job Details
                        </h2>
                        <div className="glass p-6 space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm text-white/60">Job Title (Optional)</label>
                                <input
                                    type="text"
                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-secondary transition-colors"
                                    placeholder="Senior Software Engineer"
                                    value={formData.jobTitle}
                                    onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm text-white/60">Company Name (Optional)</label>
                                <input
                                    type="text"
                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-secondary transition-colors"
                                    placeholder="Google"
                                    value={formData.company}
                                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <h2 className="text-lg font-semibold flex items-center gap-2">
                            <FileText className="w-5 h-5 text-primary" /> Resume
                        </h2>
                        <div className="glass p-6 h-64 flex flex-col relative">
                            <textarea
                                className="flex-1 bg-transparent border-none resize-none focus:outline-none text-sm"
                                placeholder="Paste your resume content here..."
                                value={formData.resumeText}
                                onChange={(e) => setFormData({ ...formData, resumeText: e.target.value })}
                            />
                            {parsing && (
                                <div className="absolute inset-0 bg-background/50 backdrop-blur-sm flex items-center justify-center rounded-lg z-10">
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
                                        <span className="text-xs font-medium text-white/60">Extracting resume...</span>
                                    </div>
                                </div>
                            )}
                            <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                                <span className="text-xs text-white/40">Or upload PDF/Text</span>
                                <label className="text-sm flex items-center gap-2 text-primary hover:text-primary/80 transition-colors cursor-pointer">
                                    <Upload className="w-4 h-4" /> Upload
                                    <input type="file" accept=".txt,.pdf" className="hidden" onChange={(e) => handleFileUpload(e, 'resumeText')} />
                                </label>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-lg font-semibold flex items-center gap-2">
                            <Briefcase className="w-5 h-5 text-secondary" /> Job Description
                        </h2>
                        <div className="glass p-6 h-64 flex flex-col relative">
                            <textarea
                                className="flex-1 bg-transparent border-none resize-none focus:outline-none text-sm"
                                placeholder="Paste the job requirements here..."
                                value={formData.jdText}
                                onChange={(e) => setFormData({ ...formData, jdText: e.target.value })}
                            />
                            {parsingJD && (
                                <div className="absolute inset-0 bg-background/50 backdrop-blur-sm flex items-center justify-center rounded-lg z-10">
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="w-8 h-8 border-4 border-secondary/20 border-t-secondary rounded-full animate-spin" />
                                        <span className="text-xs font-medium text-white/60">Extracting JD...</span>
                                    </div>
                                </div>
                            )}
                            <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                                <span className="text-xs text-white/40">Or upload PDF/Text</span>
                                <label className="text-sm flex items-center gap-2 text-secondary hover:text-secondary/80 transition-colors cursor-pointer">
                                    <Upload className="w-4 h-4" /> Upload
                                    <input type="file" accept=".txt,.pdf" className="hidden" onChange={(e) => handleFileUpload(e, 'jdText')} />
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-center pt-8">
                    <button
                        type="submit"
                        disabled={loading}
                        className="glow-button bg-primary text-white px-12 py-4 rounded-full font-bold flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <span className="flex items-center gap-2">
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Analyzing...
                            </span>
                        ) : (
                            <>
                                <Send className="w-5 h-5" /> Start Analysis
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
