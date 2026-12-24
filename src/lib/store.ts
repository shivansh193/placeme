export interface UserProfile {
  name: string;
  targetRole: string;
  bio: string;
  onboarded: boolean;
}

export interface PortfolioItem {
  id: string;
  category: 'education' | 'experience' | 'project' | 'skill' | 'certification';
  title: string;
  subtitle?: string;
  description: string;
  details: Record<string, string>;
  date?: string;
  raw: string;
}

export interface Application {
  id: string;
  company: string;
  role: string;
  status: 'applied' | 'interview' | 'offer' | 'rejected';
  dateApplied: string;
  lastUpdated: string;
  notes: string;
  jobDescription?: string;
  generatedResume?: string;
  matchScore?: number;
  coldEmail?: string;
}

export interface AppState {
  profile: UserProfile;
  portfolio: PortfolioItem[];
  applications: Application[];
}

const DEFAULT_STATE: AppState = {
  profile: { name: '', targetRole: '', bio: '', onboarded: false },
  portfolio: [],
  applications: [],
};

const STORAGE_KEY = 'placeme_state';

export function loadState(): AppState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveState(state: AppState): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function updateState(updater: (state: AppState) => AppState): AppState {
  const current = loadState();
  const next = updater(current);
  saveState(next);
  return next;
}
