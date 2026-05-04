import { generateWithQwen } from '@/utils/qwen';

interface GenerateProfileInput {
  name: string;
  occupation?: string;
  interests?: string[];
}

interface GeneratedProfile {
  tags: string[];
  interests: string[];
  skills: string[];
  accomplishments: Array<{
    title: string;
    description: string;
  }>;
}

export async function generateProfileContent(input: GenerateProfileInput): Promise<GeneratedProfile> {
  const prompt = `Generate a professional profile in JSON format for ${input.name}${
    input.occupation ? ` who works as a ${input.occupation}` : ''
  }${
    input.interests?.length
      ? ` and is interested in ${input.interests.join(', ')}`
      : ''
  }. Include:
  1. A list of relevant professional tags
  2. A list of professional interests
  3. A list of skills
  4. A list of notable accomplishments with titles and descriptions
  
  Format the response as a JSON object with the following structure:
  {
    "tags": ["tag1", "tag2", ...],
    "interests": ["interest1", "interest2", ...],
    "skills": ["skill1", "skill2", ...],
    "accomplishments": [
      {
        "title": "Accomplishment Title",
        "description": "Detailed description"
      },
      ...
    ]
  }`;

  try {
    const response = await generateWithQwen(prompt, {
      temperature: 0.8,
      maxTokens: 1500,
    });

    const content = JSON.parse(response.text);
    return {
      tags: content.tags || [],
      interests: content.interests || [],
      skills: content.skills || [],
      accomplishments: content.accomplishments || [],
    };
  } catch (error) {
    console.error('Failed to generate profile content:', error);
    throw new Error('Failed to generate profile content');
  }
} 