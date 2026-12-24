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
    if (!s.profile.onboarded) { router.replace('/'); return; }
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
      <div className="max-w-3xl mx-auto px-6 py-10">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex items-end justify-between mb-8">
          <h1 className="display text-4xl">Applications</h1>
          <button onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[13px] font-medium text-white cursor-pointer"
            style={{ background: 'var(--accent)' }}>
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </motion.div>

        {/* Search + filter */}
        <div className="flex gap-3 flex-wrap mb-6">
          <div className="flex-1 min-w-[180px] relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--fg-3)' }} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..."
              className="w-full pl-9 pr-3 py-2 rounded-md border text-sm outline-none"
              style={{ borderColor: 'var(--border)', background: 'var(--bg)', color: 'var(--fg)' }} />
          </div>
          <div className="flex gap-1">
            {(['all', ...STATUSES] as const).map(s => (
              <button key={s} onClick={() => setFilter(s)}
                className="px-2.5 py-1.5 rounded-md text-[12px] font-medium capitalize transition-colors"
                style={{
                  color: filter === s ? 'var(--fg)' : 'var(--fg-3)',
                  background: filter === s ? 'var(--surface)' : 'transparent',
                }}>
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Modal */}
        <AnimatePresence>
          {showAdd && (
            <>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black/40" onClick={() => setShowAdd(false)} />
              <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }}
                className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm z-50 p-5 rounded-lg border"
                style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="display text-xl">Add application</h3>
                  <button onClick={() => setShowAdd(false)} style={{ color: 'var(--fg-3)' }}><X className="w-4 h-4" /></button>
                </div>
                <div className="space-y-3 mb-4">
                  <input value={newApp.company} onChange={e => setNewApp({ ...newApp, company: e.target.value })}
                    placeholder="Company" className="w-full px-3 py-2 rounded-md border text-sm outline-none"
                    style={{ borderColor: 'var(--border)', background: 'var(--bg)', color: 'var(--fg)' }} />
                  <input value={newApp.role} onChange={e => setNewApp({ ...newApp, role: e.target.value })}
                    placeholder="Role" className="w-full px-3 py-2 rounded-md border text-sm outline-none"
                    style={{ borderColor: 'var(--border)', background: 'var(--bg)', color: 'var(--fg)' }} />
                  <textarea value={newApp.notes} onChange={e => setNewApp({ ...newApp, notes: e.target.value })}
                    rows={3} placeholder="Notes (optional)" className="w-full px-3 py-2 rounded-md border text-sm outline-none resize-none"
                    style={{ borderColor: 'var(--border)', background: 'var(--bg)', color: 'var(--fg)' }} />
                </div>
                <button onClick={addApp} disabled={!newApp.company.trim() || !newApp.role.trim()}
                  className="w-full px-4 py-2.5 rounded-md text-sm font-medium text-white cursor-pointer disabled:opacity-40"
                  style={{ background: 'var(--accent)' }}>Add</button>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* List */}
        {apps.length === 0 ? (
          <p className="text-sm py-16 text-center" style={{ color: 'var(--fg-3)' }}>
            {search || filter !== 'all' ? 'No matches.' : 'No applications yet.'}
          </p>
        ) : (
          <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
            {apps.map(app => (
              <motion.div key={app.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-4 group">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <Building2 className="w-4 h-4 mt-0.5 shrink-0" style={{ color: 'var(--fg-3)' }} />
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium truncate">{app.company}</p>
                      <p className="text-[12px]" style={{ color: 'var(--fg-3)' }}>{app.role}</p>
                      <div className="flex items-center gap-3 mt-1 text-[11px]" style={{ color: 'var(--fg-3)' }}>
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{app.dateApplied}</span>
                        {app.matchScore !== undefined && <span>Match {app.matchScore}%</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select value={app.status} onChange={e => updateStatus(app.id, e.target.value as Status)}
                      className="text-[11px] font-medium px-2 py-1 rounded-md border-none outline-none cursor-pointer capitalize appearance-none"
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
                      className="w-full px-3 py-2 rounded-md border text-[12px] outline-none resize-none"
                      style={{ borderColor: 'var(--border)', background: 'var(--bg)', color: 'var(--fg)' }} />
                  </div>
                ) : (
                  <button onClick={() => setEditingId(app.id)}
                    className="mt-1.5 ml-7 flex items-center gap-1.5 text-[12px]" style={{ color: 'var(--fg-3)' }}>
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
