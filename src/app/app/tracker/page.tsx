'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, X, Search, Building2, Calendar, MessageSquare, Trash2,
} from 'lucide-react';
import Shell from '@/components/Shell';
import { loadState, saveState, type AppState, type Application } from '@/lib/store';
import { v4 as uuid } from 'uuid';

type Status = Application['status'];
const STATUSES: Status[] = ['applied', 'interview', 'offer', 'rejected'];

const statusColor = (s: string) =>
  s === 'offer' ? 'var(--green)' : s === 'interview' ? 'var(--amber)' : s === 'rejected' ? 'var(--red)' : 'var(--accent)';

const fadeUp = { hidden: { opacity: 0, y: 8 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } };
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.06 } } };

export default function TrackerPage() {
  const router = useRouter();
  const [state, setState] = useState<AppState | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Status | 'all'>('all');
  const [newApp, setNewApp] = useState({ company: '', role: '', notes: '' });
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    const s = loadState();
    if (!s.profile.onboarded) { router.replace('/app'); return; }
    setState(s);
  }, [router]);

  if (!state) return null;

  const apps = state.applications
    .filter(a => filter === 'all' || a.status === filter)
    .filter(a => a.company.toLowerCase().includes(search.toLowerCase()) || a.role.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime());

  const addApp = () => {
    if (!newApp.company.trim() || !newApp.role.trim()) return;
    const app: Application = {
      id: uuid(), company: newApp.company, role: newApp.role, status: 'applied',
      dateApplied: new Date().toISOString().split('T')[0], lastUpdated: new Date().toISOString(), notes: newApp.notes,
    };
    const updated = { ...state, applications: [...state.applications, app] };
    saveState(updated); setState(updated);
    setNewApp({ company: '', role: '', notes: '' }); setShowAdd(false);
  };

  const updateStatus = (id: string, status: Status) => {
    const updated = { ...state, applications: state.applications.map(a => a.id === id ? { ...a, status, lastUpdated: new Date().toISOString() } : a) };
    saveState(updated); setState(updated);
  };

  const updateNotes = (id: string, notes: string) => {
    const updated = { ...state, applications: state.applications.map(a => a.id === id ? { ...a, notes, lastUpdated: new Date().toISOString() } : a) };
    saveState(updated); setState(updated);
  };

  const removeApp = (id: string) => {
    const updated = { ...state, applications: state.applications.filter(a => a.id !== id) };
    saveState(updated); setState(updated);
  };

  return (
    <Shell>
      <div className="max-w-[720px] mx-auto px-6 md:px-12 py-12">
        <motion.div variants={stagger} initial="hidden" animate="visible">
          <motion.div variants={fadeUp} className="flex items-end justify-between mb-10">
            <h1 className="display text-4xl" style={{ color: 'var(--fg)' }}>Applications</h1>
            <button onClick={() => setShowAdd(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium cursor-pointer"
              style={{ background: 'var(--btn-bg)', color: 'var(--btn-fg)', borderRadius: 0, border: 'none' }}>
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </motion.div>

          {/* Search + filter */}
          <motion.div variants={fadeUp} className="flex gap-3 flex-wrap mb-6 pb-6 border-b" style={{ borderColor: 'var(--border)' }}>
            <div className="flex-1 min-w-[180px] relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--fg-muted)' }} />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..."
                className="w-full pl-9 pr-3 py-2 border text-sm outline-none"
                style={{ borderColor: 'var(--border)', background: 'var(--bg)', color: 'var(--fg)', borderRadius: 0 }} />
            </div>
            <div className="flex gap-0">
              {(['all', ...STATUSES] as const).map(s => (
                <button key={s} onClick={() => setFilter(s)}
                  className="px-3 py-2 text-[12px] font-medium capitalize border transition-colors"
                  style={{
                    color: filter === s ? 'var(--fg)' : 'var(--fg-muted)',
                    background: filter === s ? 'var(--surface)' : 'transparent',
                    borderColor: 'var(--border)',
                    borderRadius: 0,
                    marginLeft: '-1px',
                  }}>
                  {s}
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>

        {/* Modal */}
        <AnimatePresence>
          {showAdd && (
            <>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black/40" onClick={() => setShowAdd(false)} />
              <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }}
                className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm z-50 p-5 border"
                style={{ background: 'var(--bg)', borderColor: 'var(--border)', borderRadius: '4px' }}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="display text-xl" style={{ color: 'var(--fg)' }}>Add application</h3>
                  <button onClick={() => setShowAdd(false)} style={{ color: 'var(--fg-muted)' }}><X className="w-4 h-4" /></button>
                </div>
                <div className="space-y-3 mb-4">
                  <input value={newApp.company} onChange={e => setNewApp({ ...newApp, company: e.target.value })}
                    placeholder="Company" className="w-full px-3 py-2.5 border text-sm outline-none"
                    style={{ borderColor: 'var(--border)', background: 'var(--bg)', color: 'var(--fg)', borderRadius: 0 }} />
                  <input value={newApp.role} onChange={e => setNewApp({ ...newApp, role: e.target.value })}
                    placeholder="Role" className="w-full px-3 py-2.5 border text-sm outline-none"
                    style={{ borderColor: 'var(--border)', background: 'var(--bg)', color: 'var(--fg)', borderRadius: 0 }} />
                  <textarea value={newApp.notes} onChange={e => setNewApp({ ...newApp, notes: e.target.value })}
                    rows={3} placeholder="Notes (optional)" className="w-full px-3 py-2.5 border text-sm outline-none resize-none"
                    style={{ borderColor: 'var(--border)', background: 'var(--bg)', color: 'var(--fg)', borderRadius: 0 }} />
                </div>
                <button onClick={addApp} disabled={!newApp.company.trim() || !newApp.role.trim()}
                  className="w-full py-3 text-sm font-medium cursor-pointer disabled:opacity-40"
                  style={{ background: 'var(--btn-bg)', color: 'var(--btn-fg)', borderRadius: 0, border: 'none' }}>Add</button>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* List */}
        {apps.length === 0 ? (
          <div className="py-20 text-center">
            {search || filter !== 'all' ? (
              <p className="text-sm" style={{ color: 'var(--fg-muted)' }}>No matches.</p>
            ) : (
              <>
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" className="mx-auto mb-4" style={{ opacity: 0.2 }}>
                  <rect x="3" y="3" width="18" height="18" rx="1" stroke="var(--fg)" strokeWidth="1"/>
                  <path d="M8 10h8M8 14h5" stroke="var(--fg)" strokeWidth="1" strokeLinecap="round"/>
                  <circle cx="17" cy="17" r="4" fill="var(--bg)" stroke="var(--fg)" strokeWidth="1"/>
                  <path d="M17 15v4M15 17h4" stroke="var(--fg)" strokeWidth="1" strokeLinecap="round"/>
                </svg>
                <p className="text-[15px] mb-1" style={{ color: 'var(--fg-muted)' }}>No applications yet</p>
                <p className="text-[13px] mb-6" style={{ color: 'var(--fg-muted)', opacity: 0.6 }}>
                  Track your job applications, interviews, and offers
                </p>
                <button onClick={() => setShowAdd(true)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 text-[13px] font-medium cursor-pointer"
                  style={{ background: 'var(--btn-bg)', color: 'var(--btn-fg)', borderRadius: 0, border: 'none' }}>
                  <Plus className="w-3.5 h-3.5" /> Add your first application
                </button>
              </>
            )}
          </div>
        ) : (
          <div>
            {apps.map(app => (
              <motion.div key={app.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="py-4 border-b group" style={{ borderColor: 'var(--border)' }}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <Building2 className="w-4 h-4 mt-0.5 shrink-0" style={{ color: 'var(--fg-muted)' }} />
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium truncate" style={{ color: 'var(--fg)' }}>{app.company}</p>
                      <p className="text-[12px]" style={{ color: 'var(--fg-muted)' }}>{app.role}</p>
                      <div className="flex items-center gap-3 mt-1 text-[11px]" style={{ color: 'var(--fg-muted)' }}>
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{app.dateApplied}</span>
                        {app.matchScore !== undefined && <span>Match {app.matchScore}%</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select value={app.status} onChange={e => updateStatus(app.id, e.target.value as Status)}
                      className="text-[11px] font-medium px-2 py-1 border-none outline-none cursor-pointer capitalize appearance-none"
                      style={{ background: 'transparent', color: statusColor(app.status) }}>
                      {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <button onClick={() => removeApp(app.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 transition-opacity" style={{ color: 'var(--red)' }}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                {editingId === app.id ? (
                  <div className="mt-2 ml-7">
                    <textarea defaultValue={app.notes}
                      onBlur={e => { updateNotes(app.id, e.target.value); setEditingId(null); }}
                      autoFocus rows={2}
                      className="w-full px-3 py-2 border text-[12px] outline-none resize-none"
                      style={{ borderColor: 'var(--border)', background: 'var(--bg)', color: 'var(--fg)', borderRadius: 0 }} />
                  </div>
                ) : (
                  <button onClick={() => setEditingId(app.id)}
                    className="mt-1.5 ml-7 flex items-center gap-1.5 text-[12px]" style={{ color: 'var(--fg-muted)' }}>
                    <MessageSquare className="w-3 h-3" /> {app.notes || 'Add notes...'}
                  </button>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </Shell>
  );
}
