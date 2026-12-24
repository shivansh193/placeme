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
  { value: 'applied', label: 'Applied', color: 'var(--color-accent)', bg: 'var(--accent-bg)' },
  { value: 'interview', label: 'Interview', color: 'var(--color-warning)', bg: 'var(--warning-bg)' },
  { value: 'offer', label: 'Offer', color: 'var(--color-success)', bg: 'var(--success-bg)' },
  { value: 'rejected', label: 'Rejected', color: 'var(--color-danger)', bg: 'var(--danger-bg)' },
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
      <div className="max-w-4xl mx-auto p-6 md:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Applications</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
              Track your job applications in one place.
            </p>
          </div>
          <button
            onClick={() => setShowAdd(true)}
            className="btn-primary flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </div>

        {/* Search and filter */}
        <div className="flex gap-3 flex-wrap">
          <div className="flex-1 min-w-[200px] relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--muted-2)' }} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search applications..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm outline-none transition-all"
              style={{ background: 'var(--card)', borderColor: 'var(--border-color)', color: 'var(--foreground)' }}
            />
          </div>
          <div className="flex gap-1.5">
            <button
              onClick={() => setFilterStatus('all')}
              className="px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-all"
              style={{
                background: filterStatus === 'all' ? 'var(--accent-bg)' : 'var(--card)',
                color: filterStatus === 'all' ? 'var(--color-accent)' : 'var(--muted)',
                borderColor: filterStatus === 'all' ? 'var(--color-accent)' : 'var(--border-color)',
              }}>
              All
            </button>
            {STATUS_OPTIONS.map(opt => (
              <button key={opt.value}
                onClick={() => setFilterStatus(opt.value)}
                className="px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-all"
                style={{
                  background: filterStatus === opt.value ? opt.bg : 'var(--card)',
                  color: filterStatus === opt.value ? opt.color : 'var(--muted)',
                  borderColor: filterStatus === opt.value ? opt.color : 'var(--border-color)',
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
                style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
                onClick={() => setShowAdd(false)}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md z-50 glass-card p-6 space-y-5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-bold">Add Application</h3>
                  <button onClick={() => setShowAdd(false)} className="p-1.5 rounded-lg transition-colors" style={{ color: 'var(--muted)' }}>
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-3">
                  <input
                    value={newApp.company}
                    onChange={e => setNewApp({ ...newApp, company: e.target.value })}
                    placeholder="Company name"
                    className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all"
                    style={{ background: 'var(--background)', borderColor: 'var(--border-color)', color: 'var(--foreground)' }}
                  />
                  <input
                    value={newApp.role}
                    onChange={e => setNewApp({ ...newApp, role: e.target.value })}
                    placeholder="Role"
                    className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all"
                    style={{ background: 'var(--background)', borderColor: 'var(--border-color)', color: 'var(--foreground)' }}
                  />
                  <textarea
                    value={newApp.notes}
                    onChange={e => setNewApp({ ...newApp, notes: e.target.value })}
                    rows={3}
                    placeholder="Notes (optional)"
                    className="w-full px-4 py-3 rounded-xl border text-sm outline-none resize-none transition-all"
                    style={{ background: 'var(--background)', borderColor: 'var(--border-color)', color: 'var(--foreground)' }}
                  />
                </div>
                <button
                  onClick={addApp}
                  disabled={!newApp.company.trim() || !newApp.role.trim()}
                  className="btn-primary w-full py-3 rounded-xl text-sm font-medium"
                >
                  <span>Add Application</span>
                </button>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Applications list */}
        {filteredApps.length === 0 ? (
          <div className="text-center py-16 glass-card">
            <div className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ background: 'var(--glow)' }}>
              <Briefcase className="w-7 h-7" style={{ color: 'var(--muted-2)' }} />
            </div>
            <p className="text-sm font-medium" style={{ color: 'var(--muted)' }}>
              {search || filterStatus !== 'all' ? 'No matching applications' : 'No applications yet. Start tracking!'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredApps.map(app => {
              const st = statusObj(app.status);
              return (
                <motion.div
                  key={app.id}
                  layout
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass-card p-4 group"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                          style={{ background: 'var(--accent-bg)' }}>
                          <Building2 className="w-4 h-4" style={{ color: 'var(--color-accent)' }} />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-sm truncate">{app.company}</p>
                          <p className="text-xs" style={{ color: 'var(--muted)' }}>{app.role}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-xs mt-2 ml-11" style={{ color: 'var(--muted-2)' }}>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {app.dateApplied}
                        </span>
                        {app.matchScore !== undefined && (
                          <span className="font-medium" style={{ color: 'var(--color-accent)' }}>Match: {app.matchScore}%</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={app.status}
                        onChange={e => updateStatus(app.id, e.target.value as Status)}
                        className="text-[11px] font-semibold px-3 py-1.5 rounded-full border-none outline-none cursor-pointer appearance-none"
                        style={{ background: st.bg, color: st.color }}
                      >
                        {STATUS_OPTIONS.map(opt => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                      <button
                        onClick={() => removeApp(app.id)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg transition-opacity"
                        style={{ color: 'var(--color-danger)' }}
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
                        className="w-full px-3 py-2 rounded-xl border text-xs outline-none resize-none transition-all"
                        style={{ background: 'var(--background)', borderColor: 'var(--border-color)', color: 'var(--foreground)' }}
                      />
                    </div>
                  ) : (
                    <button
                      onClick={() => setEditingId(app.id)}
                      className="mt-2 ml-11 flex items-center gap-1.5 text-xs transition-colors"
                      style={{ color: 'var(--muted-2)' }}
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
