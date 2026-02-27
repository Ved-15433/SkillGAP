'use client';

import { motion, AnimatePresence } from 'framer-motion';
import {
    Send, User, Bot, Loader2, Sparkles, Command,
    Search, Plus, LayoutGrid, MessageSquare,
    Paperclip, Globe, Mic, Keyboard, ChevronRight,
    MoreHorizontal, Share2, PanelLeft
} from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { chatWithGana, createGanaChat, getGanaChats, getGanaMessages } from '@/actions/chat';

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

interface GanaChatProps {
    analysisContext: {
        matched_skills: string[];
        missing_skills: string[];
        job_title?: string;
    };
}

export default function GanaChat({ analysisContext }: GanaChatProps) {
    const [messages, setMessages] = useState<Message[]>([
        { role: 'assistant', content: "Hello! I'm Gana, your AI career navigator. I've analyzed your profile based on your resume—how can I help you bridge your skill gaps or prepare for your next role today?" }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [currentChatId, setCurrentChatId] = useState<string | null>(null);
    const [chatHistory, setChatHistory] = useState<any[]>([]);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Fetch chat history on mount
    useEffect(() => {
        const fetchHistory = async () => {
            const history = await getGanaChats();
            setChatHistory(history);
        };
        fetchHistory();
    }, []);

    // Auto-scroll to bottom
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isLoading]);

    const loadChat = async (chat: any) => {
        setIsLoading(true);
        try {
            const historyMessages = await getGanaMessages(chat.id);
            setMessages(historyMessages.length > 0 ? historyMessages : [
                { role: 'assistant', content: `Resuming: ${chat.title}` }
            ]);
            setCurrentChatId(chat.id);
        } catch (error) {
            console.error('Error loading chat:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const startNewChat = () => {
        setMessages([{ role: 'assistant', content: "Hello! I'm Gana, your AI career navigator. I've analyzed your profile based on your resume—how can I help you bridge your skill gaps or prepare for your next role today?" }]);
        setCurrentChatId(null);
    };

    const getOrCreateChatId = async (firstMessage: string) => {
        if (currentChatId) return currentChatId;
        try {
            const title = firstMessage.length > 30 ? firstMessage.substring(0, 27) + '...' : firstMessage;
            const newChat = await createGanaChat(title);
            if (newChat) {
                setCurrentChatId(newChat.id);
                setChatHistory([newChat, ...chatHistory]);
                return newChat.id;
            }
        } catch (error) {
            console.error('Failed to create chat in DB, continuing in ephemeral mode:', error);
        }
        return null;
    };

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage = input.trim();
        setInput('');
        const newMessages = [...messages, { role: 'user', content: userMessage } as Message];
        setMessages(newMessages);
        setIsLoading(true);

        try {
            const chatId = await getOrCreateChatId(userMessage);
            const contextString = `User is interested in ${analysisContext.job_title || 'a role'}. Matched: ${analysisContext.matched_skills.join(', ')}. Missing: ${analysisContext.missing_skills.join(', ')}.`;

            const response = await chatWithGana(
                newMessages.map(m => ({ role: m.role as 'user' | 'assistant', content: m.content })),
                contextString,
                chatId || undefined
            );

            if (response) {
                setMessages([...newMessages, { role: 'assistant', content: response }]);
            }
        } catch (error: any) {
            console.error('Chat error:', error);
            setMessages([...newMessages, {
                role: 'assistant',
                content: `I'm having trouble connecting right now. Error: ${error.message || 'Unknown network error'}. Please check your connection or API configuration.`
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSkillRoadmap = async () => {
        if (isLoading) return;
        const missing = analysisContext.missing_skills.join(', ');
        const prompt = `Based on my profile, please generate a detailed Skill Roadmap for the following missing skills: ${missing}. Tell me:
        1. All the skills I need to prioritize.
        2. The specific order to learn them (step-by-step).
        3. Estimated time taken for each skill and total duration.
        
        Please format this as a clean, structured roadmap.`;

        setInput(prompt);
        // We can either set input for the user to see, or send it immediately.
        // Let's send it immediately for a better UX.
        const newMessages: Message[] = [...messages, { role: 'user', content: "Generate my Skill Roadmap" }];
        setMessages(newMessages);
        setIsLoading(true);

        try {
            const chatId = await getOrCreateChatId("Skill Roadmap Request");
            const contextString = `User is requesting a roadmap. Matched: ${analysisContext.matched_skills.join(', ')}. Missing: ${analysisContext.missing_skills.join(', ')}.`;
            const response = await chatWithGana(
                [...messages.map(m => ({ role: m.role as 'user' | 'assistant', content: m.content })), { role: 'user', content: prompt }],
                contextString,
                chatId
            );
            if (response) {
                setMessages([...newMessages, { role: 'assistant', content: response }]);
            }
        } catch (error) {
            setMessages([...newMessages, { role: 'assistant', content: "Error generating roadmap. Please try again." }]);
        } finally {
            setIsLoading(false);
            setInput('');
        }
    };

    const handleResumeOptimization = async () => {
        if (isLoading) return;
        const matched = analysisContext.matched_skills.join(', ');
        const missing = analysisContext.missing_skills.join(', ');
        const role = analysisContext.job_title || 'a relevant industry role';

        const prompt = `Based on my current profile analysis, please provide an optimized version of my resume for the role of ${role}.
        
        Confirmed Strengths: ${matched}
        Identified Gaps to Address: ${missing}
        
        Please rewrite:
        1. A high-impact Professional Summary.
        2. Optimized Experience bullet points that highlight these core strengths.
        3. A structured Skills section that balances current expertise with my upskilling goals.
        
        Format it for maximum readability and ATS optimization.`;

        const newMessages: Message[] = [...messages, { role: 'user', content: "Optimize my Resume" }];
        setMessages(newMessages);
        setIsLoading(true);

        try {
            const chatId = await getOrCreateChatId("Resume Optimization");
            const contextString = `User is requesting resume optimization for ${role}. Matched: ${matched}. Missing: ${missing}.`;
            const response = await chatWithGana(
                [...messages.map(m => ({ role: m.role as 'user' | 'assistant', content: m.content })), { role: 'user', content: prompt }],
                contextString,
                chatId
            );
            if (response) {
                setMessages([...newMessages, { role: 'assistant', content: response }]);
            }
        } catch (error) {
            setMessages([...newMessages, { role: 'assistant', content: "Error optimizing resume. Please try again." }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleMarketInsights = async () => {
        if (isLoading) return;
        const role = analysisContext.job_title || 'my target industry';
        const prompt = `Perform a comprehensive Market Analysis for research for the role of: ${role}.
        
        Please provide a detailed report including:
        1. **Demand Outlook**: What is the current job growth rate and market demand for this role in 2026?
        2. **Salary Benchmarks**: Provide estimated salary percentiles (25th, 50th, 75th) for someone with my current skill profile.
        3. **Geographic Hotspots**: Which cities or regions have the highest concentration of these opportunities?
        4. **Skill Competitiveness**: How rare are my matched skills (${analysisContext.matched_skills.join(', ')}) vs. the general candidate pool?
        5. **Emerging Trends**: Mention 2-3 new technologies or methodologies that will impact this role in the next 12-18 months.
        
        Format this as a professional market intelligence briefing.`;

        const newMessages: Message[] = [...messages, { role: 'user', content: `Analyze the market for ${role}` }];
        setMessages(newMessages);
        setIsLoading(true);

        try {
            const chatId = await getOrCreateChatId(`Market Analysis: ${role}`);
            const response = await chatWithGana(
                [...messages.map(m => ({ role: m.role as 'user' | 'assistant', content: m.content })), { role: 'user', content: prompt }],
                `User is requesting deep market insights for ${role}. Context: Matched ${analysisContext.matched_skills.length} skills.`,
                chatId
            );
            if (response) {
                setMessages([...newMessages, { role: 'assistant', content: response }]);
            }
        } catch (error) {
            setMessages([...newMessages, { role: 'assistant', content: "Error fetching market intelligence. Please try again." }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto flex h-[700px] glass border border-white/5 rounded-[32px] overflow-hidden shadow-2xl shadow-black/50">
            {/* Sidebar - Desktop Inspired */}
            <AnimatePresence initial={false}>
                {isSidebarOpen && (
                    <motion.div
                        initial={{ width: 0, opacity: 0 }}
                        animate={{ width: 280, opacity: 1 }}
                        exit={{ width: 0, opacity: 0 }}
                        className="h-full bg-black/40 border-r border-white/5 flex flex-col overflow-hidden"
                    >
                        <div className="p-5 space-y-6 flex-1 overflow-hidden flex flex-col">
                            {/* Browser/Window Controls */}
                            <div className="flex gap-2">
                                <div className="w-3 h-3 rounded-full bg-rose-500/20 border border-rose-500/40" />
                                <div className="w-3 h-3 rounded-full bg-amber-500/20 border border-amber-500/40" />
                                <div className="w-3 h-3 rounded-full bg-emerald-500/20 border border-emerald-500/40" />
                            </div>

                            {/* Sidebar Header */}
                            <div className="relative group">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-primary transition-colors" />
                                <input
                                    type="text"
                                    placeholder="Search chats..."
                                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-xs focus:outline-none focus:border-primary/50 transition-all"
                                />
                            </div>

                            {/* Primary Navigation */}
                            <div className="space-y-1">
                                <button className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-white/40 hover:bg-white/5 transition-colors">
                                    <Bot className="w-4 h-4" />
                                    Gana Chat
                                </button>
                                <button
                                    onClick={handleSkillRoadmap}
                                    className="w-full flex items-center gap-3 px-3 py-2 rounded-xl bg-white/5 text-xs font-medium text-white/80 hover:bg-white/10 transition-colors"
                                >
                                    <LayoutGrid className="w-4 h-4 text-primary" />
                                    Skill Roadmaps
                                </button>
                            </div>

                            <button
                                onClick={startNewChat}
                                className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl border border-dashed border-white/10 text-xs font-medium text-white/40 hover:bg-white/5 hover:border-white/20 transition-all"
                            >
                                <div className="flex items-center gap-3">
                                    <Plus className="w-4 h-4" />
                                    New Analysis
                                </div>
                                <Command className="w-3 h-3 opacity-30" />
                            </button>

                            {/* Recent Conversations */}
                            <div className="space-y-4 pt-4 flex-1 overflow-hidden flex flex-col">
                                <h3 className="px-3 text-[10px] uppercase tracking-widest font-black text-white/20">Chat History</h3>
                                <div className="space-y-1">
                                    <button
                                        onClick={async () => {
                                            if (isLoading) return;
                                            const newMessages: Message[] = [...messages, { role: 'user', content: 'Explain my Skill Gap Analysis' }];
                                            setMessages(newMessages);
                                            setIsLoading(true);
                                            try {
                                                const chatId = await getOrCreateChatId("Skill Gap Explanation");
                                                const prompt = `Based on my current matched skills (${analysisContext.matched_skills.join(', ')}) and missing skills (${analysisContext.missing_skills.join(', ')}), please give me a clear breakdown of where I stand and what I should focus on first.`;
                                                const response = await chatWithGana(
                                                    [...messages.map(m => ({ role: m.role as 'user' | 'assistant', content: m.content })), { role: 'user', content: prompt }],
                                                    "User wants an explanation of their skill analysis.",
                                                    chatId
                                                );
                                                if (response) setMessages([...newMessages, { role: 'assistant', content: response }]);
                                            } catch (error) {
                                                setMessages([...newMessages, { role: 'assistant', content: "Failed to fetch analysis explanation. Please try again." }]);
                                            } finally {
                                                setIsLoading(false);
                                            }
                                        }}
                                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs text-white/40 hover:text-white hover:bg-white/5 transition-all text-left truncate group"
                                    >
                                        <MessageSquare className="w-3.5 h-3.5 opacity-40 group-hover:opacity-100 transition-opacity" />
                                        Skill Gap Analysis
                                    </button>
                                    <button onClick={handleSkillRoadmap} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs text-white/40 hover:text-white hover:bg-white/5 transition-all text-left truncate group">
                                        <MessageSquare className="w-3.5 h-3.5 opacity-40 group-hover:opacity-100 transition-opacity" />
                                        Learning Roadmap
                                    </button>
                                    <button onClick={handleResumeOptimization} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs text-white/40 hover:text-white hover:bg-white/5 transition-all text-left truncate group">
                                        <MessageSquare className="w-3.5 h-3.5 opacity-40 group-hover:opacity-100 transition-opacity" />
                                        Resume Optimization
                                    </button>
                                    <button onClick={handleMarketInsights} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs text-white/40 hover:text-white hover:bg-white/5 transition-all text-left truncate group">
                                        <MessageSquare className="w-3.5 h-3.5 opacity-40 group-hover:opacity-100 transition-opacity" />
                                        Market Insights
                                    </button>
                                </div>
                                <div className="space-y-1 overflow-y-auto flex-1 scrollbar-none">
                                    {chatHistory.length > 0 ? chatHistory.map((chat) => (
                                        <button
                                            key={chat.id}
                                            onClick={() => loadChat(chat)}
                                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs transition-all text-left truncate group ${currentChatId === chat.id ? 'bg-white/5 text-white' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
                                        >
                                            <MessageSquare className={`w-3.5 h-3.5 transition-opacity ${currentChatId === chat.id ? 'opacity-100 text-primary' : 'opacity-40 group-hover:opacity-100'}`} />
                                            <span className="truncate">{chat.title}</span>
                                        </button>
                                    )) : (
                                        <p className="px-3 text-[10px] text-white/10 italic">No previous chats</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Sidebar Footer User */}
                        <div className="mt-auto p-5 border-t border-white/5 bg-black/40">
                            <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 transition-colors cursor-pointer">
                                <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-[10px] font-bold text-primary border border-primary/20">
                                    VM
                                </div>
                                <div className="flex-1 overflow-hidden">
                                    <p className="text-xs font-bold text-white truncate">Vedant Malwar</p>
                                    <p className="text-[10px] text-white/30 truncate">SkillGap Pro</p>
                                </div>
                                < MoreHorizontal className="w-4 h-4 text-white/20" />
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Main Chat Interface */}
            <div className="flex-1 flex flex-col bg-black/20 relative">
                {/* Clean Breadcrumb Header */}
                <div className="h-16 flex items-center justify-between px-6 border-b border-white/5 glass z-20">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                            className="p-2 hover:bg-white/5 rounded-lg text-white/40 hover:text-white transition-all"
                        >
                            <PanelLeft className="w-4 h-4" />
                        </button>
                        <div className="flex items-center text-sm font-medium">
                            <span className="text-white/40 hover:text-white cursor-pointer transition-colors">Gana</span>
                            <ChevronRight className="w-3 h-3 mx-2 text-white/20" />
                            <span className="text-white">Active Analysis</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button className="p-2 hover:bg-white/5 rounded-lg text-white/40 hover:text-white transition-all">
                            <Share2 className="w-4 h-4" />
                        </button>
                        <button className="p-2 hover:bg-white/5 rounded-lg text-white/40 hover:text-white transition-all">
                            <MoreHorizontal className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Chat Scroll Area */}
                <div
                    ref={scrollRef}
                    className="flex-1 overflow-y-auto px-8 py-10 space-y-8 scrollbar-thin scrollbar-thumb-white/10"
                >
                    {messages.map((message, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`flex gap-6 max-w-4xl mx-auto w-full`}
                        >
                            <div className={`w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center border mt-1 ${message.role === 'user'
                                ? 'bg-secondary/20 border-secondary/20'
                                : 'bg-primary/20 border-primary/20'
                                }`}>
                                {message.role === 'user' ? <User className="w-4 h-4 text-secondary" /> : <Bot className="w-4 h-4 text-primary" />}
                            </div>
                            <div className="flex-1 space-y-4">
                                <div className="flex items-center gap-3">
                                    <span className="text-xs font-black uppercase tracking-widest text-white/30">
                                        {message.role === 'assistant' ? 'Gana' : 'You'}
                                    </span>
                                </div>
                                <div className={`text-base leading-relaxed text-white/80 whitespace-pre-wrap ${message.role === 'assistant' ? 'gana-message' : ''
                                    }`}>
                                    {message.content}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                    {isLoading && (
                        <div className="max-w-4xl mx-auto w-full flex gap-6">
                            <div className="w-8 h-8 rounded-lg bg-primary/20 border border-primary/20 flex items-center justify-center animate-pulse">
                                <Bot className="w-4 h-4 text-primary" />
                            </div>
                            <div className="flex items-center gap-2 text-white/40 italic text-sm">
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                {messages[messages.length - 1]?.content.includes('market') || messages[messages.length - 1]?.content.includes('Market')
                                    ? "Gana is querying current career market data..."
                                    : "Gana is synthesizing your career data..."}
                            </div>
                        </div>
                    )}
                </div>

                {/* Input Toolbar Area */}
                <div className="p-8 pt-0 z-20">
                    <div className="max-w-4xl mx-auto glass border border-white/10 rounded-2xl flex flex-col p-4 space-y-3 bg-black/40">
                        <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSend();
                                }
                            }}
                            placeholder="Ask anything about your skill gap..."
                            className="w-full bg-transparent border-none focus:ring-0 text-sm text-white placeholder:text-white/20 resize-none h-12 scrollbar-none"
                        />
                        <div className="flex items-center justify-between border-t border-white/5 pt-3">
                            <div className="flex gap-1">
                                <button className="p-2 hover:bg-white/5 rounded-lg text-white/20 transition-all">
                                    <Paperclip className="w-4 h-4" />
                                </button>
                                <button className="p-2 hover:bg-white/5 rounded-lg text-white/20 transition-all">
                                    <Globe className="w-4 h-4" />
                                </button>
                                <button className="p-2 hover:bg-white/5 rounded-lg text-white/20 transition-all">
                                    <Mic className="w-4 h-4" />
                                </button>
                                <button className="p-2 hover:bg-white/5 rounded-lg text-white/20 transition-all">
                                    <Keyboard className="w-4 h-4" />
                                </button>
                            </div>
                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={handleSend}
                                disabled={isLoading || !input.trim()}
                                className="w-8 h-8 flex items-center justify-center bg-white text-black rounded-full shadow-lg shadow-white/10 disabled:opacity-20 transition-all"
                            >
                                <Send className="w-4 h-4 fill-black text-black" />
                            </motion.button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
