import type { PortfolioItem, Application, UserProfile } from './store';

const SYSTEM_PROMPT = `You are PlaceMe AI, a career assistant that helps students and job seekers build their professional portfolio, generate tailored resumes, and draft cold emails. Be concise, helpful, and professional.`;

async function callAI(messages: { role: string; content: string }[]): Promise<string> {
  const res = await fetch('/api/ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages] }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`AI request failed: ${text}`);
  }
  const data = await res.json();
  return data.content;
}

export async function extractPortfolioItem(
  category: string,
  userMessage: string
): Promise<{ title: string; subtitle?: string; description: string; details: Record<string, string> }> {
  const prompt = `Extract structured portfolio data from the user's message about their ${category}.
Return ONLY valid JSON with these fields:
- title: main title (e.g., degree name, company name, project name, skill name, certification name)
- subtitle: secondary info (e.g., university name, role title, tech stack)
- description: 2-3 sentence professional description
- details: object with relevant key-value pairs (e.g., {"duration": "2022-2024", "gpa": "3.8", "location": "San Francisco"})

User message: "${userMessage}"`;

  const result = await callAI([{ role: 'user', content: prompt }]);
  try {
    const cleaned = result.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return { title: userMessage.slice(0, 50), description: userMessage, details: {} };
  }
}

export async function generateResume(
  profile: UserProfile,
  portfolio: PortfolioItem[],
  jobDescription: string
): Promise<{ resume: string; matchScore: number }> {
  const portfolioSummary = portfolio.map(p =>
    `[${p.category}] ${p.title}${p.subtitle ? ` - ${p.subtitle}` : ''}: ${p.description}`
  ).join('\n');

  const prompt = `Generate a tailored resume and match score for this candidate.

CANDIDATE:
Name: ${profile.name}
Target Role: ${profile.targetRole}
Bio: ${profile.bio}

PORTFOLIO:
${portfolioSummary}

JOB DESCRIPTION:
${jobDescription}

Return ONLY valid JSON:
{
  "resume": "Full resume in markdown format, tailored to highlight relevant experience for this job",
  "matchScore": 75
}

The matchScore should be 0-100 representing how well the candidate's portfolio matches the job requirements. Be realistic.`;

  const result = await callAI([{ role: 'user', content: prompt }]);
  try {
    const cleaned = result.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return { resume: result, matchScore: 50 };
  }
}

export async function generateColdEmail(
  profile: UserProfile,
  application: Application,
  portfolio: PortfolioItem[]
): Promise<{ draft: string; humanized: string; changes: string[] }> {
  const relevantItems = portfolio.slice(0, 5).map(p =>
    `${p.title}${p.subtitle ? ` (${p.subtitle})` : ''}: ${p.description}`
  ).join('\n');

  const prompt = `Draft a cold email and then humanize it.

CANDIDATE: ${profile.name}, targeting ${profile.targetRole}
Bio: ${profile.bio}
COMPANY: ${application.company}, ROLE: ${application.role}
JOB DESCRIPTION: ${application.jobDescription || 'Not provided'}

RELEVANT EXPERIENCE:
${relevantItems}

Step 1: Write a professional cold email to a hiring manager.
Step 2: Humanize it by:
- Removing overused phrases ("I am writing to express my interest", "I believe", "leverage", "synergy", "passionate about", "excited about the opportunity")
- Varying sentence length (mix short punchy sentences with longer ones)
- Adding one specific detail that shows research about the company
- Making it sound like a real person wrote it, not ChatGPT
- Keeping it under 150 words

Return ONLY valid JSON:
{
  "draft": "The original AI-generated email",
  "humanized": "The humanized version",
  "changes": ["List of specific changes made during humanization"]
}`;

  const result = await callAI([{ role: 'user', content: prompt }]);
  try {
    const cleaned = result.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return { draft: result, humanized: result, changes: [] };
  }
}

export async function chatWithAI(messages: { role: string; content: string }[]): Promise<string> {
  return callAI(messages);
}
