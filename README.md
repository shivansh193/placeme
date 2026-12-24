# PlaceMe — AI-Powered Career Assistant

> Build your portfolio, generate tailored resumes, draft humanized cold emails, and track your job applications — all in one place.

**PlaceMe** helps students and job seekers take control of their career journey with AI-powered tools that go beyond simple automation. Instead of generating generic content, PlaceMe learns from your unique portfolio to create personalized, human-sounding outputs.

## Features

### 1. Smart Onboarding
Enter your name, target role, and a quick bio — PlaceMe personalizes everything from there.

### 2. Chat-Based Portfolio Builder
- Pick a category (Education, Experience, Projects, Skills, Certifications)
- Describe your experience in natural language: *"I interned at Google on the Search team for 3 months..."*
- AI extracts structured data and updates your portfolio in real-time
- Live preview panel shows your portfolio as you build it

### 3. AI Resume Generator
- Paste any job description → get a tailored resume pulling from YOUR portfolio
- **Match Score** shows how well your profile fits the role (0-100%)
- One-click copy, auto-saved to your tracker
- Highlights relevant experience based on JD requirements

### 4. Application Tracker
- Track company, role, status (Applied → Interview → Offer/Rejected)
- Filter and search across all applications
- Inline notes editing
- Status badges with color coding
- Auto-populated from resume generation

### 5. Cold Email Drafter with Humanization
The standout feature — PlaceMe doesn't just draft cold emails, it **humanizes** them:

- Select a tracked application → AI drafts a personalized cold email
- **Humanization pass** removes AI patterns:
  - Bans overused phrases ("I am writing to express my interest", "leverage", "synergy")
  - Varies sentence length (mix short punchy with longer ones)
  - Adds specific company research details
  - Makes it sound like a real person wrote it
- **Before/After toggle** shows both versions
- **Change log** explains every humanization decision

### 6. Dashboard
Stats at a glance — total applications, response rate, interviews, offers, plus portfolio summary and quick actions.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript (strict)
- **Styling**: Tailwind CSS v4 + Framer Motion animations
- **AI**: OpenAI GPT-4o-mini (with smart fallback for demo without API key)
- **Storage**: localStorage (no backend needed)
- **Deployment**: Vercel

## Design — "Obsidian"

A custom design system built for clarity and polish:

- **Indigo/Violet gradient** accent palette — distinctive, premium feel
- **Glass-morphism cards** with backdrop blur in dark mode
- **Deep navy dark theme** (#0B1120) with subtle radial gradient ambient glow
- **Gradient icon badges** on stat cards, nav items, and action buttons
- **Floating & hover-lift animations** — purposeful, smooth micro-interactions
- **Active nav indicator** with gradient bar for spatial clarity
- Full dark mode with system preference detection
- Responsive sidebar navigation (desktop) + drawer (mobile)
- Consistent utility classes: `glass-card`, `btn-primary`, `gradient-text`, `stat-card`

## Getting Started

```bash
# Clone the repo
git clone https://github.com/shivansh193/placeme.git
cd placeme

# Install dependencies
npm install

# Run dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Environment Variables (Optional)

```env
OPENAI_API_KEY=your-openai-api-key
```

The app works without an API key using intelligent fallback responses. With an API key, you get full GPT-4o-mini powered portfolio extraction, resume generation, and cold email humanization.

## Problem Statement

Job seekers, especially students, face a fragmented career management experience:
- Portfolio information is scattered across LinkedIn, resumes, and notes
- Each application requires manual resume tailoring
- Cold emails sound robotic and generic
- No unified way to track application progress

PlaceMe solves this by providing a single AI-powered workspace that connects your portfolio → resume generation → email outreach → application tracking in one seamless flow.

## AI Use

PlaceMe uses AI substantively, not as a wrapper:

1. **Natural Language Processing**: Extracts structured portfolio data from conversational input — you don't fill forms, you just talk
2. **Contextual Resume Generation**: Cross-references your entire portfolio against job descriptions to highlight the most relevant experience
3. **Email Humanization**: A novel two-pass system that first generates a professional draft, then actively removes AI-detectable patterns using a banned phrases list, sentence length analysis, and specificity scoring
4. **Match Scoring**: Analyzes semantic overlap between portfolio items and JD requirements

## Real-World Impact

- **Time saved**: Students typically spend 30-45 minutes tailoring each application. PlaceMe reduces this to under 5 minutes.
- **Higher response rates**: Humanized cold emails avoid AI detection, leading to more genuine connections
- **Better self-awareness**: The match score helps candidates target roles they're actually qualified for
- **Organized job search**: Everything in one place instead of spreadsheets, docs, and email drafts

## Architecture

```
src/
├── app/
│   ├── api/ai/        # AI route handler with OpenAI + fallback
│   ├── dashboard/     # Stats dashboard
│   ├── portfolio/     # Chat-based portfolio builder
│   ├── generate/      # Resume generator with match scoring
│   ├── tracker/       # Application tracker with filters
│   └── cold-email/    # Email drafter with humanization
├── components/
│   └── Shell.tsx      # App shell with sidebar navigation
└── lib/
    ├── store.ts       # localStorage state management
    └── ai.ts          # AI integration layer
```

## License

MIT

---

Built for [ForgeHacks December 2026](https://forgehacks-december-2026.devpost.com/) — Open Innovation Track
