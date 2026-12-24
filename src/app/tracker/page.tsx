'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, X, Search, Filter,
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
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-medium"
            style={{ background: 'var(--color-accent)' }}
          >
            <Plus className="w-4 h-4" /> Add
          </button>
        </div>

        {/* Search and filter */}
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--muted-2)' }} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search applications..."
              className="w-full pl-9 pr-4 py-2.5 rounded-lg border text-sm outline-none"
              style={{ background: 'var(--card)', borderColor: 'var(--border-color)', color: 'var(--foreground)' }}
            />
          </div>
          <div className="flex gap-1.5">
            <button
              onClick={() => setFilterStatus('all')}
              className="px-3 py-2 rounded-lg text-xs font-medium border transition-colors"
              style={{
                background: filterStatus === 'all' ? 'var(--accent-bg)' : 'var(--card)',
                color: filterStatus === 'all' ? 'var(--color-accent)' : 'var(--muted)',
                borderColor: 'var(--border-color)',
              }}>
              All
            </button>
            {STATUS_OPTIONS.map(opt => (
              <button key={opt.value}
                onClick={() => setFilterStatus(opt.value)}
                className="px-3 py-2 rounded-lg text-xs font-medium border transition-colors"
                style={{
                  background: filterStatus === opt.value ? opt.bg : 'var(--card)',
                  color: filterStatus === opt.value ? opt.color : 'var(--muted)',
                  borderColor: 'var(--border-color)',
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
                className="fixed inset-0 bg-black/40 z-50"
                onClick={() => setShowAdd(false)}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md z-50 rounded-2xl p-6 space-y-4"
                style={{ background: 'var(--card)' }}
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">Add Application</h3>
                  <button onClick={() => setShowAdd(false)} className="p-1.5" style={{ color: 'var(--muted)' }}>
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-3">
                  <input
                    value={newApp.company}
                    onChange={e => setNewApp({ ...newApp, company: e.target.value })}
                    placeholder="Company name"
                    className="w-full px-4 py-2.5 rounded-lg border text-sm outline-none"
                    style={{ background: 'var(--background)', borderColor: 'var(--border-color)', color: 'var(--foreground)' }}
                  />
                  <input
                    value={newApp.role}
                    onChange={e => setNewApp({ ...newApp, role: e.target.value })}
                    placeholder="Role"
                    className="w-full px-4 py-2.5 rounded-lg border text-sm outline-none"
                    style={{ background: 'var(--background)', borderColor: 'var(--border-color)', color: 'var(--foreground)' }}
                  />
                  <textarea
                    value={newApp.notes}
                    onChange={e => setNewApp({ ...newApp, notes: e.target.value })}
                    rows={3}
                    placeholder="Notes (optional)"
                    className="w-full px-4 py-2.5 rounded-lg border text-sm outline-none resize-none"
                    style={{ background: 'var(--background)', borderColor: 'var(--border-color)', color: 'var(--foreground)' }}
                  />
                </div>
                <button
                  onClick={addApp}
                  disabled={!newApp.company.trim() || !newApp.role.trim()}
                  className="w-full py-2.5 rounded-xl text-white text-sm font-medium disabled:opacity-40"
                  style={{ background: 'var(--color-accent)' }}
                >
                  Add Application
                </button>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Applications list */}
        {filteredApps.length === 0 ? (
          <div className="text-center py-16 rounded-xl border"
            style={{ background: 'var(--card)', borderColor: 'var(--border-color)' }}>
            <Briefcase className="w-10 h-10 mx-auto mb-3" style={{ color: 'var(--muted-2)' }} />
            <p className="text-sm" style={{ color: 'var(--muted)' }}>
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
                  className="rounded-xl border p-4 group"
                  style={{ background: 'var(--card)', borderColor: 'var(--border-color)' }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <Building2 className="w-4 h-4 shrink-0" style={{ color: 'var(--muted)' }} />
                        <p className="font-medium text-sm truncate">{app.company}</p>
                      </div>
                      <div className="flex items-center gap-3 mb-2">
                        <Briefcase className="w-4 h-4 shrink-0" style={{ color: 'var(--muted-2)' }} />
                        <p className="text-sm" style={{ color: 'var(--muted)' }}>{app.role}</p>
                      </div>
                      <div className="flex items-center gap-4 text-xs" style={{ color: 'var(--muted-2)' }}>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {app.dateApplied}
                        </span>
                        {app.matchScore !== undefined && (
                          <span>Match: {app.matchScore}%</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Status dropdown */}
                      <select
                        value={app.status}
                        onChange={e => updateStatus(app.id, e.target.value as Status)}
                        className="text-xs font-medium px-2.5 py-1.5 rounded-full border-none outline-none cursor-pointer appearance-none"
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

                  {/* Expandable notes */}
                  {editingId === app.id ? (
                    <div className="mt-3">
                      <textarea
                        defaultValue={app.notes}
                        onBlur={e => { updateNotes(app.id, e.target.value); setEditingId(null); }}
                        autoFocus
                        rows={2}
                        className="w-full px-3 py-2 rounded-lg border text-xs outline-none resize-none"
                        style={{ background: 'var(--background)', borderColor: 'var(--border-color)', color: 'var(--foreground)' }}
                      />
                    </div>
                  ) : (
                    <button
                      onClick={() => setEditingId(app.id)}
                      className="mt-3 flex items-center gap-1.5 text-xs"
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
