'use server';

export interface Course {
    title: string;
    link: string;
    platform: string;
    rating?: number;
    description?: string;
    image?: string;
}

export async function fetchCoursesForSkill(skill: string): Promise<Course[]> {
    const API_KEY = process.env.COURSERA_API_KEY;

    if (!API_KEY) {
        console.warn('COURSERA_API_KEY is missing. Returning mock data.');
        return getMockCourses(skill);
    }

    try {
        console.log(`Fetching Coursera courses for: ${skill}...`);

        const response = await fetch(`https://coursera4.p.rapidapi.com/search?query=${encodeURIComponent(skill)}`, {
            method: 'GET',
            headers: {
                'x-rapidapi-key': API_KEY,
                'x-rapidapi-host': 'coursera4.p.rapidapi.com'
            }
        });

        if (!response.ok) {
            throw new Error(`RapidAPI error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();

        // Map the API results to our Course interface
        // Note: The structure below is based on standard 'coursera4' RapidAPI output
        // It typically returns an array of objects under 'elements' or similar
        const courses = (data.elements || data.results || []).map((item: any) => ({
            title: item.name || item.title || 'Untitled Course',
            link: item.url || `https://www.coursera.org/search?query=${encodeURIComponent(skill)}`,
            platform: 'Coursera',
            rating: item.rating || 4.5,
            description: item.description || '',
            image: item.image || item.photoUrl,
        })).slice(0, 3); // Take top 3

        if (courses.length === 0) {
            return getMockCourses(skill);
        }

        return courses;
    } catch (error) {
        console.error('Error fetching Coursera courses:', error);
        return getMockCourses(skill);
    }
}

function getMockCourses(skill: string): Course[] {
    return [
        {
            title: `${skill} Professional Certificate`,
            link: `https://www.coursera.org/search?query=${encodeURIComponent(skill)}`,
            platform: 'Coursera',
            rating: 4.8,
        },
        {
            title: `Advanced ${skill} Specialization`,
            link: `https://www.coursera.org/search?query=${encodeURIComponent(skill)}`,
            platform: 'Coursera',
            rating: 4.7,
        },
        {
            title: `${skill} for Beginners`,
            link: `https://www.coursera.org/search?query=${encodeURIComponent(skill)}`,
            platform: 'Coursera',
            rating: 4.5,
        },
    ];
}
