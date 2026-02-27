'use server';

import { openai } from '@/lib/openai';

export interface LinkedInJob {
    id: string;
    title: string;
    company: string;
    location: string;
    link: string;
    post_date: string;
    match_score: number;
}

/**
 * Uses LLM to expand a list of skills into semantic job titles and search variations with estimated match scores.
 */
async function getSemanticJobQueries(skills: string[]): Promise<Array<{ title: string, score: number }>> {
    try {
        const response = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                {
                    role: "system",
                    content: "Convert the following skills into 5 distinct, highly relevant job titles for LinkedIn. For each title, estimate a 'Match Score' (0-100) based on how well the provided skills fit that specific role. Return only a JSON object like: { \"roles\": [{ \"title\": \"Software Engineer\", \"score\": 95 }] }"
                },
                {
                    role: "user",
                    content: `Skills: ${skills.join(', ')}`
                }
            ],
            response_format: { type: "json_object" }
        });

        const content = response.choices[0].message.content;
        const data = JSON.parse(content || '{}');
        return data.roles || data.queries || [];
    } catch (error) {
        console.error('Semantic expansion failed:', error);
        return [{ title: skills.slice(0, 2).join(' '), score: 80 }];
    }
}

export async function fetchLinkedInJobs(skills: string[]): Promise<LinkedInJob[]> {
    let apiKey = process.env.LINKEDIN_API_KEY;

    // Fallback to Coursera key
    if (!apiKey || apiKey === 'your_rapidapi_linkedin_key_here') {
        apiKey = process.env.COURSERA_API_KEY;
    }

    if (!apiKey || apiKey === 'your_rapidapi_linkedin_key_here') {
        console.warn('No valid API key found for LinkedIn search.');
        return [];
    }

    const semanticRoles = await getSemanticJobQueries(skills);
    const primaryQuery = semanticRoles[0]?.title || skills.slice(0, 2).join(' ');

    try {
        // console.log(`Searching LinkedIn for: "${primaryQuery}" (Semantic variations available: ${queries.length})`); // Removed as per edit

        const response = await fetch('https://linkedin-jobs-search.p.rapidapi.com/', {
            method: 'POST',
            headers: {
                'x-rapidapi-key': apiKey,
                'x-rapidapi-host': 'linkedin-jobs-search.p.rapidapi.com',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                search_terms: primaryQuery,
                location: 'Remote',
                page: '1'
            })
        });

        // If the API fails with Forbidden (common on free tiers), generate semantic fallback links
        if (response.status === 403 || response.status === 401) {
            console.warn('LinkedIn API Restricted. Generating semantic search variations.');

            return semanticRoles.slice(0, 5).map((role, idx) => ({
                id: `semantic-${idx}`,
                title: role.title,
                company: 'Market Opportunity',
                location: 'Remote / Global',
                link: `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(role.title)}&location=Remote`,
                post_date: 'Active',
                match_score: role.score || 85
            }));
        }

        if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
        }

        const data = await response.json();
        const jobs = Array.isArray(data) ? data : (data.results || data.jobs || []);

        if (!Array.isArray(jobs) || jobs.length === 0) {
            // Even if API works but returns nothing, offer semantic variations
            return semanticRoles.slice(0, 3).map((role, idx) => ({
                id: `empty-fallback-${idx}`,
                title: role.title,
                company: 'LinkedIn Search',
                location: 'Remote',
                link: `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(role.title)}&location=Remote`,
                post_date: 'Live Now',
                match_score: role.score || 80
            }));
        }

        return jobs.map((job: any, idx: number) => ({
            id: job.id?.toString() || Math.random().toString(),
            title: job.job_title || job.title || 'Tech Role',
            company: job.company_name || job.company || 'Tech Sector',
            location: job.location || 'Remote',
            link: job.linkedin_url || job.url || `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(primaryQuery)}`,
            post_date: job.posted_date || job.date || 'Recent',
            match_score: semanticRoles.find(r => r.title === (job.job_title || job.title))?.score || (90 - idx * 5)
        })).slice(0, 6);

    } catch (error) {
        console.error('LinkedIn fetch error:', error);
        return [];
    }
}
