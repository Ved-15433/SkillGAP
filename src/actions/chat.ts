'use server';

import { openai } from '@/lib/openai';
import { createClient } from '@/utils/supabase/server';

export async function createGanaChat(title: string) {
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) throw new Error('Unauthorized');

        const { data, error } = await supabase
            .from('gana_chats')
            .insert({ user_id: user.id, title })
            .select()
            .single();

        if (error) {
            console.error('Database error in createGanaChat:', error.message);
            return null;
        }
        return data;
    } catch (err) {
        console.error('Fatal error in createGanaChat:', err);
        return null;
    }
}

export async function saveGanaMessage(chatId: string, role: 'user' | 'assistant', content: string) {
    const supabase = await createClient();
    const { error } = await supabase
        .from('gana_messages')
        .insert({ chat_id: chatId, role, content });

    if (error) throw error;
}

export async function getGanaChats() {
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) return [];

        const { data, error } = await supabase
            .from('gana_chats')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Database error in getGanaChats:', error.message);
            return [];
        }
        return data || [];
    } catch (err) {
        console.error('Fatal error in getGanaChats:', err);
        return [];
    }
}

export async function getGanaMessages(chatId: string) {
    try {
        const supabase = await createClient();
        const { data, error } = await supabase
            .from('gana_messages')
            .select('*')
            .eq('chat_id', chatId)
            .order('created_at', { ascending: true });

        if (error) {
            console.error('Database error in getGanaMessages:', error.message);
            return [];
        }
        return data || [];
    } catch (err) {
        console.error('Fatal error in getGanaMessages:', err);
        return [];
    }
}

export async function chatWithGana(
    messages: { role: 'user' | 'assistant' | 'system', content: string }[],
    context?: string,
    chatId?: string
) {
    let aiResponse = "";
    try {
        const response = await openai.chat.completions.create({
            model: "openai/gpt-4o",
            messages: [
                {
                    role: "system",
                    content: `You are Gana, an expert career AI assistant for SkillGap. Your goal is to help users understand their skill gaps, suggest learning strategies, and provide career advice. 
                    Context about the user's current analysis: ${context || 'No specific analysis context provided.'}
                    Be encouraging, professional, and concise. Format your responses with markdown.`
                },
                ...messages
            ],
            temperature: 0.7,
            max_tokens: 500
        });

        aiResponse = response.choices[0].message.content || "";

        // Attempt to save to DB if chatId is provided, but don't crash if it fails
        if (chatId && aiResponse) {
            try {
                const userMsg = messages[messages.length - 1];
                if (userMsg.role === 'user') {
                    await saveGanaMessage(chatId, 'user', userMsg.content);
                }
                await saveGanaMessage(chatId, 'assistant', aiResponse);
            } catch (dbError: any) {
                console.error('Soft failure: Could not save Gana message to database:', dbError.message);
                // We don't throw here, so the user still gets the response
            }
        }

        return aiResponse;
    } catch (error: any) {
        console.error('Hard failure in Gana chat:', error);
        // If it's an OpenAI error or something else that prevents a response
        throw new Error(error.message || 'Failed to get response from Gana.');
    }
}
