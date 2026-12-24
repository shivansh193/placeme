'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, X, Search,
  Building2, Briefcase, Calendar, MessageSquare, Trash2,
} from 'lucide-react';
import Shell from '@/components/Shell';
import { loadState, saveState, type AppState, type Application } from '@/lib/store';
import { v4 as uuid } from 'uuid';

type Status = Application['status'];

const STATUS_OPTIONS: { value: Status; label: string; color: string; bg: string }[] = [
  { value: 'applied', label: 'Applied', color: '#059669', bg: 'var(--accent-subtle)' },
  { value: 'interview', label: 'Interview', color: '#D97706', bg: 'var(--warning-subtle)' },
  { value: 'offer', label: 'Offer', color: '#059669', bg: 'var(--success-subtle)' },
  { value: 'rejected', label: 'Rejected', color: '#DC2626', bg: 'var(--danger-subtle)' },
];

export default function TrackerPage() {
  const router = useRouter();
  const [state, setState] = useState<AppState | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<Status | 'all'>('all');
  const [newApp, setNewApp] = useState({ company: '', role: '', notes: '' });
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    const s = loadState();
    if (!s.profile.onboarded) { router.replace('/'); return; }
    setState(s);
  }, [router]);

  if (!state) return null;

  const filteredApps = state.applications
    .filter(a => filterStatus === 'all' || a.status === filterStatus)
    .filter(a =>
      a.company.toLowerCase().includes(search.toLowerCase()) ||
      a.role.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime());

  const addApp = () => {
    if (!newApp.company.trim() || !newApp.role.trim()) return;
    const app: Application = {
      id: uuid(),
      company: newApp.company,
      role: newApp.role,
      status: 'applied',
      dateApplied: new Date().toISOString().split('T')[0],
      lastUpdated: new Date().toISOString(),
      notes: newApp.notes,
    };
    const updated: AppState = { ...state, applications: [...state.applications, app] };
    saveState(updated);
    setState(updated);
    setNewApp({ company: '', role: '', notes: '' });
    setShowAdd(false);
  };

  const updateStatus = (id: string, status: Status) => {
    const updated: AppState = {
      ...state,
      applications: state.applications.map(a =>
        a.id === id ? { ...a, status, lastUpdated: new Date().toISOString() } : a
      ),
    };
    saveState(updated);
    setState(updated);
  };

  const updateNotes = (id: string, notes: string) => {
    const updated: AppState = {
      ...state,
      applications: state.applications.map(a =>
        a.id === id ? { ...a, notes, lastUpdated: new Date().toISOString() } : a
      ),
    };
    saveState(updated);
    setState(updated);
  };

  const removeApp = (id: string) => {
    const updated: AppState = {
      ...state,
      applications: state.applications.filter(a => a.id !== id),
    };
    saveState(updated);
    setState(updated);
  };

  const statusObj = (s: Status) => STATUS_OPTIONS.find(o => o.value === s)!;

  return (
    <Shell>
      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-end justify-between"
        >
          <div>
            <p className="eyebrow mb-2" style={{ color: 'var(--accent)' }}>Tracker</p>
            <h1 className="display text-3xl md:text-4xl">Applications</h1>
          </div>
          <button
            onClick={() => setShowAdd(true)}
            className="btn-primary"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </motion.div>

        {/* Search and filter */}
        <div className="flex gap-3 flex-wrap">
          <div className="flex-1 min-w-[200px] relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--fg-tertiary)' }} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search applications..."
              className="input pl-10"
            />
          </div>
          <div className="flex gap-1.5">
            {[{ value: 'all' as const, label: 'All' }, ...STATUS_OPTIONS].map(opt => (
              <button key={opt.value}
                onClick={() => setFilterStatus(opt.value)}
                className="px-3 py-2 rounded-lg text-[12px] font-semibold border transition-all"
                style={{
                  background: filterStatus === opt.value ? ('color' in opt ? opt.bg : 'var(--accent-subtle)') : 'transparent',
                  color: filterStatus === opt.value ? ('color' in opt ? opt.color : 'var(--accent)') : 'var(--fg-tertiary)',
                  borderColor: filterStatus === opt.value ? ('color' in opt ? opt.color : 'var(--accent)') : 'var(--border)',
                }}>
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Add modal */}
        <AnimatePresence>
          {showAdd && (
            <>
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="fixed inset-0 z-50"
                style={{ background: 'rgba(0,0,0,0.5)' }}
                onClick={() => setShowAdd(false)}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md z-50 card p-6 space-y-5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="display text-xl">Add Application</h3>
                  <button onClick={() => setShowAdd(false)} className="p-1.5 rounded-lg" style={{ color: 'var(--fg-tertiary)' }}>
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="eyebrow mb-2 block">Company</label>
                    <input
                      value={newApp.company}
                      onChange={e => setNewApp({ ...newApp, company: e.target.value })}
                      placeholder="Company name"
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="eyebrow mb-2 block">Role</label>
                    <input
                      value={newApp.role}
                      onChange={e => setNewApp({ ...newApp, role: e.target.value })}
                      placeholder="Role title"
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="eyebrow mb-2 block">Notes</label>
                    <textarea
                      value={newApp.notes}
                      onChange={e => setNewApp({ ...newApp, notes: e.target.value })}
                      rows={3}
                      placeholder="Notes (optional)"
                      className="input resize-none"
                    />
                  </div>
                </div>
                <button
                  onClick={addApp}
                  disabled={!newApp.company.trim() || !newApp.role.trim()}
                  className="btn-primary w-full justify-center"
                  style={{ padding: '14px' }}
                >
                  Add Application
                </button>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Applications list */}
        {filteredApps.length === 0 ? (
          <div className="text-center py-16 card">
            <Briefcase className="w-8 h-8 mx-auto mb-3" style={{ color: 'var(--fg-tertiary)' }} />
            <p className="text-[13px]" style={{ color: 'var(--fg-secondary)' }}>
              {search || filterStatus !== 'all' ? 'No matching applications' : 'No applications yet'}
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredApps.map(app => {
              const st = statusObj(app.status);
              return (
                <motion.div
                  key={app.id}
                  layout
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="card p-4 group"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                          style={{ background: 'var(--surface-hover)' }}>
                          <Building2 className="w-4 h-4" style={{ color: 'var(--fg-tertiary)' }} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold truncate">{app.company}</p>
                          <p className="text-[12px]" style={{ color: 'var(--fg-tertiary)' }}>{app.role}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-[11px] mt-2 ml-11" style={{ color: 'var(--fg-tertiary)' }}>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {app.dateApplied}
                        </span>
                        {app.matchScore !== undefined && (
                          <span className="font-medium" style={{ color: 'var(--accent)' }}>Match: {app.matchScore}%</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={app.status}
                        onChange={e => updateStatus(app.id, e.target.value as Status)}
                        className="pill cursor-pointer border-none outline-none appearance-none"
                        style={{ background: st.bg, color: st.color }}
                      >
                        {STATUS_OPTIONS.map(opt => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                      <button
                        onClick={() => removeApp(app.id)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg transition-opacity"
                        style={{ color: '#DC2626' }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {editingId === app.id ? (
                    <div className="mt-3 ml-11">
                      <textarea
                        defaultValue={app.notes}
                        onBlur={e => { updateNotes(app.id, e.target.value); setEditingId(null); }}
                        autoFocus
                        rows={2}
                        className="input text-[12px] resize-none"
                      />
                    </div>
                  ) : (
                    <button
                      onClick={() => setEditingId(app.id)}
                      className="mt-2 ml-11 flex items-center gap-1.5 text-[12px] transition-colors"
                      style={{ color: 'var(--fg-tertiary)' }}
                    >
                      <MessageSquare className="w-3 h-3" />
                      {app.notes || 'Add notes...'}
                    </button>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </Shell>
  );
}
