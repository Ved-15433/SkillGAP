'use client';

import { motion, useScroll, useTransform, useSpring, useMotionValue } from 'framer-motion';
import { useRef, useEffect, useState, useTransition } from 'react';
import { ArrowRight, CheckCircle2, Terminal, Share2, LogOut, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { signOut } from '@/actions/auth';

interface CinematicHeroProps {
    user: any;
}

export default function CinematicHero({ user }: CinematicHeroProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const { scrollY } = useScroll();
    const [isPending, startTransition] = useTransition();

    // Mouse Parallax Values
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    // Smooth springing for mouse movement
    const smoothX = useSpring(mouseX, { damping: 50, stiffness: 400 });
    const smoothY = useSpring(mouseY, { damping: 50, stiffness: 400 });

    // Transform mouse position to subtle movement (Parallax)
    const backgroundMoveX = useTransform(smoothX, [-0.5, 0.5], [15, -15]);
    const backgroundMoveY = useTransform(smoothY, [-0.5, 0.5], [15, -15]);
    const contentMoveX = useTransform(smoothX, [-0.5, 0.5], [-25, 25]);
    const contentMoveY = useTransform(smoothY, [-0.5, 0.5], [-25, 25]);

    // Parallax scroll effects
    const backgroundY = useTransform(scrollY, [0, 500], [0, 150]);
    const textY = useTransform(scrollY, [0, 500], [0, -50]);
    const opacity = useTransform(scrollY, [0, 300], [1, 0]);

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!containerRef.current) return;
        const { clientX, clientY } = e;
        const { innerWidth, innerHeight } = window;
        // Normalize mouse position between -0.5 and 0.5
        mouseX.set((clientX / innerWidth) - 0.5);
        mouseY.set((clientY / innerHeight) - 0.5);
    };


    return (
        <section
            ref={containerRef}
            onMouseMove={handleMouseMove}
            className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20"
        >
            {/* Spotlight Glow (Follows Mouse) */}
            <motion.div
                style={{
                    x: useTransform(smoothX, [-0.5, 0.5], ['-50%', '50%']),
                    y: useTransform(smoothY, [-0.5, 0.5], ['-50%', '50%']),
                    left: '50%',
                    top: '50%',
                }}
                className="absolute w-[800px] h-[800px] bg-primary/20 rounded-full blur-[160px] pointer-events-none z-[1]"
            />

            {/* Cinematic Background Image */}
            <motion.div
                style={{
                    y: backgroundY,
                    x: backgroundMoveX,
                    translateY: backgroundMoveY
                } as any}
                className="absolute inset-0 z-0"
            >
                <div className="absolute inset-0 bg-gradient-to-b from-background/20 via-background/60 to-background z-10" />
                <img
                    src="/hero-bg.png"
                    alt="Futuristic Digital City"
                    className="w-full h-[120%] object-cover scale-110"
                />
            </motion.div>

            {/* Data Streams / Particles (SVG Overlay) */}
            <div className="absolute inset-0 z-0 opacity-30 pointer-events-none">
                <svg className="w-full h-full">
                    <defs>
                        <linearGradient id="stream-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="transparent" />
                            <stop offset="50%" stopColor="var(--color-primary)" />
                            <stop offset="100%" stopColor="transparent" />
                        </linearGradient>
                    </defs>
                    {[...Array(10)].map((_, i) => (
                        <motion.path
                            key={i}
                            d={`M -100 ${200 + i * 100} Q ${400} ${150 + i * 100} ${1200} ${250 + i * 100} T 2400 ${200 + i * 100}`}
                            stroke="url(#stream-grad)"
                            strokeWidth="1"
                            fill="none"
                            initial={{ pathLength: 0, opacity: 0 }}
                            animate={{
                                pathLength: [0, 1, 0],
                                opacity: [0, 0.5, 0],
                                x: ([-200, 200] as any)
                            }}
                            transition={{
                                duration: 10 + i * 2,
                                repeat: Infinity,
                                ease: "linear",
                                delay: i * 1
                            }}
                        />
                    ))}
                </svg>
            </div>

            {/* Main Hero Content */}
            <div className="relative z-20 max-w-7xl mx-auto px-6 text-center">
                <motion.div
                    style={{
                        y: textY,
                        opacity,
                        x: contentMoveX,
                        translateY: contentMoveY
                    } as any}
                    className="space-y-10"
                >
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="space-y-6 max-w-4xl mx-auto"
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm font-medium text-primary mb-4 backdrop-blur-md">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                            </span>
                            Next-Gen AI Analysis
                        </div>

                        <h1 className="text-6xl md:text-8xl lg:text-9xl font-bold tracking-tighter leading-[0.9]">
                            FUTURE OF <br />
                            <span className="bg-gradient-to-r from-primary via-secondary to-complementary bg-clip-text text-transparent">CAREERS.</span>
                        </h1>

                        <p className="text-xl md:text-2xl text-white/60 max-w-2xl mx-auto leading-relaxed font-medium">
                            The most advanced skill gap engine ever built. <br />
                            <span className="text-white/40">Bridge the distance between where you are and where you belong.</span>
                        </p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4, duration: 0.8 }}
                        className="flex flex-col sm:flex-row items-center justify-center gap-6"
                    >
                        {user ? (
                            <div className="flex flex-col sm:flex-row items-center gap-6">
                                <Link
                                    href="/analyze"
                                    className="glow-button bg-primary text-white px-12 py-5 rounded-full font-bold text-lg flex items-center gap-3 w-full sm:w-auto justify-center transition-transform hover:scale-105"
                                >
                                    Start Analyzing <ArrowRight className="w-5 h-5" />
                                </Link>
                                <div className="flex items-center gap-4 bg-white/5 border border-white/10 px-8 py-5 rounded-full backdrop-blur-xl">
                                    <div className="flex flex-col items-start mr-4 border-r border-white/10 pr-6">
                                        <span className="text-[10px] text-white/40 uppercase font-bold tracking-widest leading-none mb-1">Signed in as</span>
                                        <span className="text-sm text-primary font-bold leading-none">{user.email}</span>
                                    </div>
                                    <button
                                        onClick={() => startTransition(() => signOut())}
                                        disabled={isPending}
                                        className={`text-white/60 hover:text-rose-500 transition-colors flex items-center gap-2 text-sm font-bold ${isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    >
                                        {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />}
                                        {isPending ? 'Leaving...' : 'Logout'}
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <Link
                                    href="/auth"
                                    className="glow-button bg-primary text-white px-12 py-5 rounded-full font-bold text-lg flex items-center gap-3 w-full sm:w-auto justify-center transition-transform hover:scale-105"
                                >
                                    Join the Future <ArrowRight className="w-5 h-5" />
                                </Link>
                                <a
                                    href="#features"
                                    className="bg-white/5 hover:bg-white/10 border border-white/10 text-white px-12 py-5 rounded-full font-bold text-lg transition-all duration-300 w-full sm:w-auto text-center backdrop-blur-xl"
                                >
                                    Explore Intelligence
                                </a>
                            </>
                        )}
                    </motion.div>

                    {/* Features Badges */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.8, duration: 1 }}
                        className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6 pt-16"
                    >
                        {[
                            { icon: Terminal, label: 'Deep Scanning' },
                            { icon: Share2, label: 'Market Sync' },
                            { icon: CheckCircle2, label: 'Verified Paths' }
                        ].map((item, idx) => (
                            <div key={idx} className="flex items-center gap-3 text-white/40 text-xs font-bold uppercase tracking-[0.2em]">
                                <item.icon className="w-5 h-5 text-primary/60" /> {item.label}
                            </div>
                        ))}
                    </motion.div>
                </motion.div>
            </div>

            {/* Scroll Indicator */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5, duration: 1 }}
                className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20"
            >
                <div className="w-6 h-10 rounded-full border-2 border-white/10 flex justify-center p-2">
                    <motion.div
                        animate={{ y: [0, 15, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="w-1 h-2 bg-primary rounded-full"
                    />
                </div>
            </motion.div>
        </section>
    );
}
