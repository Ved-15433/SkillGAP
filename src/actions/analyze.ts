'use server';

import { openai } from '@/lib/openai';
import { computeHash } from '@/lib/utils';
import { createClient } from '@/utils/supabase/server';

export interface ParsedResume {
    full_name: string;
    email: string;
    years_of_experience: number;
    education_details: Array<{
        degree: string;
        institution: string;
        year: string;
    }>;
    technical_skills: string[];
    soft_skills: string[];
}

export interface ParsedJD {
    job_title: string;
    company_name: string;
    required_skills: string[];
    preferred_skills: string[];
}

export interface SkillGapResult {
    matched_skills: string[];
    missing_skills: string[];
    priority_missing_skills: string[];
    skill_gap_score: number;
    estimated_learning_time: string;
    core_skills_match: number;
    secondary_skills_match: number;
    soft_skills_match: number;
    experience_compatibility: number;
}

export async function processAnalysis(formData: {
    name?: string;
    email?: string;
    jobTitle?: string;
    company?: string;
    resumeText: string;
    jdText: string;
}) {
    const supabase = await createClient();

    // 1. Get Authenticated User
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
        throw new Error('Authentication required to perform analysis');
    }

    const userId = user.id;

    // 2. Parse/Cache Resume
    const resumeHash = computeHash(formData.resumeText);
    let { data: resumeRecord } = await supabase
        .from('resumes')
        .select('*')
        .eq('user_id', userId)
        .eq('full_text_hash', resumeHash)
        .maybeSingle();

    const needsResumeParsing = !resumeRecord ||
        !Array.isArray(resumeRecord.extracted_skills) ||
        resumeRecord.extracted_skills.length === 0;

    if (needsResumeParsing) {
        const parsedResume = await parseResumeLLM(formData.resumeText);
        const extractedSkills = [
            ...(Array.isArray(parsedResume.technical_skills) ? parsedResume.technical_skills : []),
            ...(Array.isArray(parsedResume.soft_skills) ? parsedResume.soft_skills : [])
        ];

        if (resumeRecord) {
            // Update existing
            const { data: updatedResume, error: resumeError } = await supabase
                .from('resumes')
                .update({
                    extracted_skills: extractedSkills,
                    years_of_experience: parsedResume.years_of_experience,
                    education_details: parsedResume.education_details,
                })
                .eq('id', resumeRecord.id)
                .select('*')
                .single();
            if (resumeError) throw resumeError;
            resumeRecord = updatedResume;
        } else {
            // Insert new
            const { data: newResume, error: resumeError } = await supabase
                .from('resumes')
                .insert([{
                    user_id: userId,
                    full_text: formData.resumeText,
                    full_text_hash: resumeHash,
                    extracted_skills: extractedSkills,
                    years_of_experience: parsedResume.years_of_experience,
                    education_details: parsedResume.education_details,
                }])
                .select('*')
                .single();
            if (resumeError) throw resumeError;
            resumeRecord = newResume;
        }
    }

    // 3. Parse/Cache JD
    const jdHash = computeHash(formData.jdText);
    let { data: jdRecord } = await supabase
        .from('job_descriptions')
        .select('*')
        .eq('user_id', userId)
        .eq('full_text_hash', jdHash)
        .maybeSingle();

    const needsJDParsing = !jdRecord ||
        !Array.isArray(jdRecord.extracted_required_skills) ||
        jdRecord.extracted_required_skills.length === 0;

    if (needsJDParsing) {
        const parsedJD = await parseJDLLM(formData.jdText);
        const updateData = {
            job_title: formData.jobTitle || parsedJD.job_title,
            company_name: formData.company || parsedJD.company_name,
            extracted_required_skills: Array.isArray(parsedJD.required_skills) ? parsedJD.required_skills : [],
            extracted_preferred_skills: Array.isArray(parsedJD.preferred_skills) ? parsedJD.preferred_skills : [],
        };

        if (jdRecord) {
            const { data: updatedJD, error: jdError } = await supabase
                .from('job_descriptions')
                .update(updateData)
                .eq('id', jdRecord.id)
                .select('*')
                .single();
            if (jdError) throw jdError;
            jdRecord = updatedJD;
        } else {
            const { data: newJD, error: jdError } = await supabase
                .from('job_descriptions')
                .insert([{
                    ...updateData,
                    user_id: userId,
                    full_text: formData.jdText,
                    full_text_hash: jdHash,
                }])
                .select('*')
                .single();
            if (jdError) throw jdError;
            jdRecord = newJD;
        }
    }

    // 4. Check/Compute Skill Gap
    let { data: analysisRecord } = await supabase
        .from('skill_gap_analyses')
        .select('*')
        .eq('resume_id', resumeRecord!.id)
        .eq('job_description_id', jdRecord!.id)
        .maybeSingle();

    const needsAnalysis = !analysisRecord ||
        !Array.isArray(analysisRecord.matched_skills) ||
        (analysisRecord.matched_skills.length === 0 && analysisRecord.missing_skills.length === 0) ||
        analysisRecord.core_skills_match === 0 ||
        analysisRecord.secondary_skills_match === 0 ||
        analysisRecord.soft_skills_match === 0 ||
        analysisRecord.experience_compatibility === 0;

    if (needsAnalysis) {
        const analysisResult = await analyzeSkillGapLLM(
            formData.resumeText,
            formData.jdText,
            resumeRecord!.extracted_skills,
            jdRecord!.extracted_required_skills,
            resumeRecord!.years_of_experience
        );

        const updateData = {
            matched_skills: Array.isArray(analysisResult.matched_skills) ? analysisResult.matched_skills : [],
            missing_skills: Array.isArray(analysisResult.missing_skills) ? analysisResult.missing_skills : [],
            priority_missing_skills: Array.isArray(analysisResult.priority_missing_skills) ? analysisResult.priority_missing_skills : [],
            skill_gap_score: analysisResult.skill_gap_score ?? 0,
            estimated_learning_time: analysisResult.estimated_learning_time ?? 'N/A',
            core_skills_match: analysisResult.core_skills_match ?? 0,
            secondary_skills_match: analysisResult.secondary_skills_match ?? 0,
            soft_skills_match: analysisResult.soft_skills_match ?? 0,
            experience_compatibility: analysisResult.experience_compatibility ?? 0,
        };

        if (analysisRecord) {
            const { data: updatedAnalysis, error: analysisError } = await supabase
                .from('skill_gap_analyses')
                .update(updateData)
                .eq('id', analysisRecord.id)
                .select('*')
                .single();
            if (analysisError) throw analysisError;
            analysisRecord = updatedAnalysis;
        } else {
            const { data: newAnalysis, error: analysisError } = await supabase
                .from('skill_gap_analyses')
                .insert([{
                    ...updateData,
                    user_id: userId,
                    resume_id: resumeRecord!.id,
                    job_description_id: jdRecord!.id,
                }])
                .select('*')
                .single();
            if (analysisError) throw analysisError;
            analysisRecord = newAnalysis;
        }
    }

    return analysisRecord;
}

async function parseResumeLLM(text: string): Promise<ParsedResume> {
    const response = await openai.chat.completions.create({
        model: 'openai/gpt-4o',
        messages: [
            {
                role: 'system',
                content: `You are an expert technical recruiter. Parse the provided resume text into a fixed JSON structure.
                
                Expected JSON Schema:
                {
                  "full_name": "string",
                  "email": "string",
                  "years_of_experience": number,
                  "education_details": [{ "degree": "string", "institution": "string", "year": "string" }],
                  "technical_skills": ["string"],
                  "soft_skills": ["string"]
                }
                
                Be thorough. Extract as many relevant skills as possible.`,
            },
            {
                role: 'user',
                content: text,
            },
        ],
        response_format: { type: 'json_object' },
        max_tokens: 2048,
    });

    const content = response.choices[0].message.content || '{}';
    console.log('LLM Resume Parsing Response:', content);
    return JSON.parse(content) as ParsedResume;
}

async function parseJDLLM(text: string): Promise<ParsedJD> {
    const response = await openai.chat.completions.create({
        model: 'openai/gpt-4o',
        messages: [
            {
                role: 'system',
                content: `You are an expert technical recruiter. Parse the provided job description text into a fixed JSON structure.
                
                Expected JSON Schema:
                {
                  "job_title": "string",
                  "company_name": "string",
                  "required_skills": ["string"],
                  "preferred_skills": ["string"]
                }
                
                Extract all technical and soft requirements.`,
            },
            {
                role: 'user',
                content: text,
            },
        ],
        response_format: { type: 'json_object' },
        max_tokens: 2048,
    });

    const content = response.choices[0].message.content || '{}';
    console.log('LLM JD Parsing Response:', content);
    return JSON.parse(content) as ParsedJD;
}

async function analyzeSkillGapLLM(
    resumeText: string,
    jdText: string,
    candidateSkills: string[],
    requiredSkills: string[],
    yearsOfExperience?: number
): Promise<SkillGapResult> {
    const response = await openai.chat.completions.create({
        model: 'openai/gpt-4o',
        messages: [
            {
                role: 'system',
                content: `You are an expert career coach and senior recruiter. 
                Your task is to compare a candidate's resume against a job description and provide a highly detailed skill gap analysis.
                
                You must return a JSON object with the following structure:
                {
                  "matched_skills": ["string"],
                  "missing_skills": ["string"],
                  "priority_missing_skills": ["string"],
                  "skill_gap_score": number (0-100),
                  "estimated_learning_time": "string (e.g. '2 weeks')",
                  "core_skills_match": number (0-100),
                  "secondary_skills_match": number (0-100),
                  "soft_skills_match": number (0-100),
                  "experience_compatibility": number (0-100)
                }
                
                Scoring Criteria:
                1. core_skills_match: How well does the candidate match the essential technical/hard skills required for the role?
                2. secondary_skills_match: Match percentage for preferred, auxiliary, or nice-to-have skills.
                3. soft_skills_match: Match percentage for interpersonal, leadership, and professional traits mentioned in the JD.
                4. experience_compatibility: How well does the candidate's total years of experience and seniority level match the JD requirements?
                5. skill_gap_score: An overall weighted average of the candidate's fit.`,
            },
            {
                role: 'user',
                content: `
                RESUME TEXT:
                ${resumeText}
                
                JOB DESCRIPTION:
                ${jdText}
                
                EXTRACTED CANDIDATE SKILLS:
                ${candidateSkills.join(', ')}
                
                EXTRACTED REQUIRED SKILLS:
                ${requiredSkills.join(', ')}
                
                CANDIDATE YEARS OF EXPERIENCE:
                ${yearsOfExperience || 'Not specified'}
                `,
            },
        ],
        response_format: { type: 'json_object' },
        max_tokens: 2048,
    });

    const content = response.choices[0].message.content || '{}';
    console.log('LLM Skill Gap Analysis Response:', content);
    return JSON.parse(content) as SkillGapResult;
}
