import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { content: generateFallbackResponse(messages) },
        { status: 200 }
      );
    }

    const geminiMessages = messages.map((m: { role: string; content: string }) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    const systemInstruction = messages.find((m: { role: string }) => m.role === 'system');
    const chatMessages = geminiMessages.filter((m: { role: string }) => m.role !== 'model' || true).filter((_: unknown, i: number) => messages[i]?.role !== 'system');

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: chatMessages,
          ...(systemInstruction ? { systemInstruction: { parts: [{ text: systemInstruction.content }] } } : {}),
          generationConfig: { maxOutputTokens: 2000, temperature: 0.7 },
        }),
      }
    );

    if (!res.ok) {
      const error = await res.text();
      console.error('Gemini error:', error);
      return NextResponse.json(
        { content: generateFallbackResponse(messages) },
        { status: 200 }
      );
    }

    const data = await res.json();
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text || generateFallbackResponse(messages);
    return NextResponse.json({ content });
  } catch (error) {
    console.error('AI route error:', error);
    return NextResponse.json(
      { content: 'Sorry, something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}

function generateFallbackResponse(messages: { role: string; content: string }[]): string {
  const lastMessage = messages[messages.length - 1]?.content || '';

  if (lastMessage.includes('Extract structured portfolio data')) {
    const category = lastMessage.match(/about their (\w+)/)?.[1] || 'experience';
    const userInput = lastMessage.match(/User message: "(.+?)"/)?.[1] || '';
    return JSON.stringify(generatePortfolioFallback(category, userInput));
  }

  if (lastMessage.includes('Generate a tailored resume')) {
    return JSON.stringify(generateResumeFallback(lastMessage));
  }

  if (lastMessage.includes('Draft a cold email')) {
    return JSON.stringify(generateEmailFallback(lastMessage));
  }

  return "I'm here to help with your career journey! You can add items to your portfolio, generate tailored resumes, or draft cold emails. What would you like to do?";
}

function generatePortfolioFallback(category: string, input: string): object {
  const words = input.split(' ').filter(Boolean);
  const title = words.slice(0, 4).join(' ') || `My ${category}`;

  const templates: Record<string, object> = {
    education: {
      title: extractBetween(input, ['at ', 'from '], words.slice(0, 3).join(' ')),
      subtitle: extractFirst(input, ['university', 'college', 'institute', 'school']) || 'University',
      description: `Pursued studies with focus on ${words.slice(-3).join(' ')}. ${input.length > 50 ? input.slice(0, 100) + '...' : input}`,
      details: { type: 'Education', year: extractYear(input) || '2024' },
    },
    experience: {
      title: extractFirst(input, ['engineer', 'developer', 'intern', 'analyst', 'manager', 'designer']) || title,
      subtitle: extractAfter(input, ['at ', 'with ', 'for ']) || 'Company',
      description: input.length > 20 ? input.slice(0, 200) : `Professional experience in ${category}. ${input}`,
      details: { type: 'Experience', duration: extractYear(input) || 'Recent' },
    },
    project: {
      title: words.slice(0, 5).join(' ') || 'Project',
      subtitle: extractFirst(input, ['react', 'python', 'javascript', 'typescript', 'node', 'next', 'rust', 'go']) || 'Tech Project',
      description: input.length > 20 ? input.slice(0, 200) : `A project involving ${input}`,
      details: { type: 'Project', tech: extractTech(input) },
    },
    skill: {
      title: words.slice(0, 3).join(' ') || 'Skill',
      subtitle: 'Technical Skill',
      description: `Proficient in ${input}`,
      details: { type: 'Skill', level: 'Proficient' },
    },
    certification: {
      title: words.slice(0, 6).join(' ') || 'Certification',
      subtitle: extractAfter(input, ['from ', 'by ', 'through ']) || 'Issuing Organization',
      description: `Certified: ${input}`,
      details: { type: 'Certification', year: extractYear(input) || '2024' },
    },
  };

  return templates[category] || templates.experience;
}

function generateResumeFallback(prompt: string): object {
  const nameMatch = prompt.match(/Name: (.+)/);
  const roleMatch = prompt.match(/Target Role: (.+)/);
  const name = nameMatch?.[1]?.trim() || 'Candidate';
  const role = roleMatch?.[1]?.trim() || 'Software Engineer';

  return {
    resume: `# ${name}\n\n**${role}**\n\n## Summary\nMotivated professional seeking ${role} positions. Bringing a diverse skill set and hands-on experience to deliver impactful results.\n\n## Experience\n*Portfolio items would be tailored to match the job description here.*\n\n## Skills\n*Relevant skills highlighted based on JD requirements.*\n\n---\n*Connect an AI API key for fully tailored resume generation.*`,
    matchScore: 65,
  };
}

function generateEmailFallback(prompt: string): object {
  const companyMatch = prompt.match(/COMPANY: (.+?),/);
  const roleMatch = prompt.match(/ROLE: (.+)/);
  const nameMatch = prompt.match(/CANDIDATE: (.+?),/);
  const company = companyMatch?.[1]?.trim() || 'the company';
  const role = roleMatch?.[1]?.trim() || 'the role';
  const name = nameMatch?.[1]?.trim() || 'Candidate';

  const draft = `Subject: ${role} Application - ${name}\n\nDear Hiring Manager,\n\nI am writing to express my interest in the ${role} position at ${company}. I believe my experience and skills make me a strong candidate for this role.\n\nI would welcome the opportunity to discuss how I can contribute to your team.\n\nBest regards,\n${name}`;

  const humanized = `Subject: Quick note about the ${role} opening\n\nHi,\n\nI saw the ${role} posting at ${company} and it caught my eye. My background in this space lines up well with what you're building.\n\nWould love to chat about it if you have 15 minutes this week.\n\nCheers,\n${name}`;

  return {
    draft,
    humanized,
    changes: [
      'Removed "I am writing to express my interest" — overused opener',
      'Replaced "I believe" with concrete statement',
      'Shortened subject line to feel casual',
      'Added specific time ask (15 minutes) instead of vague "opportunity to discuss"',
      'Changed sign-off from "Best regards" to "Cheers" for warmth',
    ],
  };
}

function extractYear(text: string): string | null {
  const match = text.match(/20\d{2}/);
  return match ? match[0] : null;
}

function extractFirst(text: string, keywords: string[]): string | null {
  const lower = text.toLowerCase();
  for (const kw of keywords) {
    const idx = lower.indexOf(kw);
    if (idx !== -1) {
      return text.slice(idx, idx + kw.length + 20).split(/[,.\n]/)[0].trim();
    }
  }
  return null;
}

function extractAfter(text: string, prefixes: string[]): string | null {
  const lower = text.toLowerCase();
  for (const prefix of prefixes) {
    const idx = lower.indexOf(prefix);
    if (idx !== -1) {
      const start = idx + prefix.length;
      return text.slice(start, start + 40).split(/[,.\n]/)[0].trim();
    }
  }
  return null;
}

function extractBetween(text: string, prefixes: string[], fallback: string): string {
  return extractAfter(text, prefixes) || fallback;
}

function extractTech(text: string): string {
  const techs = ['react', 'python', 'javascript', 'typescript', 'node', 'next.js', 'rust', 'go', 'java', 'c++', 'swift', 'kotlin', 'vue', 'angular', 'django', 'flask', 'express', 'mongodb', 'postgresql', 'aws', 'docker', 'kubernetes'];
  const found = techs.filter(t => text.toLowerCase().includes(t));
  return found.length > 0 ? found.join(', ') : 'Various technologies';
}
