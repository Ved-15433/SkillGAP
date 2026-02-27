'use server';

import { openai } from '@/lib/openai';

export interface YouTubeVideo {
    id: string;
    title: string;
    description: string;
    thumbnail: string;
    channelTitle: string;
    link: string;
    viewCount?: string;
    publishedTime?: string;
}

/**
 * Uses LLM to generate an optimized YouTube search query for a skill.
 */
async function getSemanticYouTubeQuery(skill: string): Promise<string> {
    try {
        const response = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                {
                    role: "system",
                    content: "Create a highly effective YouTube search query to find the best, most comprehensive tutorial or course for the given skill. Return only the search string. Focus on 'best of' and 'complete' guides."
                },
                {
                    role: "user",
                    content: `Skill: ${skill}`
                }
            ],
            max_tokens: 50
        });

        return response.choices[0].message.content?.trim() || `${skill} full tutorial for beginners`;
    } catch (error) {
        console.error('Semantic YouTube expansion failed:', error);
        return `${skill} full tutorial for beginners`;
    }
}

/**
 * Fetches YouTube tutorials for a specific skill using RapidAPI.
 */
export async function fetchYouTubeTutorials(skill: string): Promise<YouTubeVideo[]> {
    let apiKey = process.env.YOUTUBE_API_KEY;

    // Fallback to Coursera key
    if (!apiKey || apiKey === 'your_rapidapi_youtube_key_here') {
        apiKey = process.env.COURSERA_API_KEY;
    }

    if (!apiKey || apiKey === 'your_rapidapi_youtube_key_here') {
        console.warn('No valid YouTube API key found. Returning mock results.');
        return getMockVideos(skill);
    }

    // Get optimized semantic query
    const semanticQuery = await getSemanticYouTubeQuery(skill);

    try {
        console.log(`Searching YouTube for: "${semanticQuery}"...`);

        const response = await fetch(`https://youtube-search-results.p.rapidapi.com/search?q=${encodeURIComponent(semanticQuery)}`, {
            method: 'GET',
            headers: {
                'x-rapidapi-key': apiKey,
                'x-rapidapi-host': 'youtube-search-results.p.rapidapi.com'
            }
        });

        if (!response.ok) {
            if (response.status === 403 || response.status === 401) {
                console.warn('YouTube API Restricted. Falling back to semantic search links.');
                return getSemanticFallbacks(skill, semanticQuery);
            }
            throw new Error(`YouTube API error: ${response.status}`);
        }

        const data = await response.json();
        const items = data.items || data.videos || [];

        if (!Array.isArray(items) || items.length === 0) {
            return getSemanticFallbacks(skill, semanticQuery);
        }

        return items.map((video: any) => ({
            id: video.id?.videoId || video.id || Math.random().toString(),
            title: video.title || 'Untitled Tutorial',
            description: video.description || video.descriptionSnippet || 'Comprehensive guide.',
            thumbnail: video.thumbnail?.url || video.thumbnails?.[0]?.url || '',
            channelTitle: video.author?.name || video.channelTitle || 'Expert Instructor',
            link: video.link || `https://www.youtube.com/watch?v=${video.id?.videoId || video.id}`,
            viewCount: video.views || video.viewCountText || 'N/A',
            publishedTime: video.uploadedAt || video.publishedTimeText || 'Recent'
        })).slice(0, 3);

    } catch (error) {
        console.error('YouTube fetch error:', error);
        return getMockVideos(skill);
    }
}

function getSemanticFallbacks(skill: string, query: string): YouTubeVideo[] {
    return [
        {
            id: 'fallback-1',
            title: `Best ${skill} Tutorials for 2024`,
            description: `Click here to see the most highly rated courses and guides for ${skill} on YouTube.`,
            thumbnail: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&q=80&w=600',
            channelTitle: 'YouTube Intelligence',
            link: `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
            viewCount: 'Top Rated',
            publishedTime: 'Live'
        },
        {
            id: 'fallback-2',
            title: `${skill} Mastery: Essential Guide`,
            description: `A direct link to expert tutorials that will help you master ${skill} quickly.`,
            thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=600',
            channelTitle: 'Skill Explorer',
            link: `https://www.youtube.com/results?search_query=${encodeURIComponent(skill + ' comprehensive course')}`,
            viewCount: 'Verified',
            publishedTime: 'Recent'
        }
    ];
}

function getMockVideos(skill: string): YouTubeVideo[] {
    return [
        {
            id: 'mock-1',
            title: `${skill} Full Course for Beginners [Updated]`,
            description: `Master ${skill} from scratch in this comprehensive tutorial. Perfect for beginners entering the field.`,
            thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=600',
            channelTitle: 'Tech Academy',
            link: `https://www.youtube.com/results?search_query=${encodeURIComponent(skill + ' tutorial')}`,
            viewCount: '1.2M views',
            publishedTime: '2 months ago'
        },
        {
            id: 'mock-2',
            title: `Advance your ${skill} knowledge: Complete Roadmap`,
            description: `A deep dive into advanced concepts and industry best practices for ${skill} development.`,
            thumbnail: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&q=80&w=600',
            channelTitle: 'Code Master',
            link: `https://www.youtube.com/results?search_query=${encodeURIComponent(skill + ' course')}`,
            viewCount: '850K views',
            publishedTime: '5 months ago'
        }
    ];
}
