import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Shield, LogOut, Plus, Trash2, Eye, Mail, Bell, MessageSquare, RotateCcw,
  AlertTriangle, Users, CheckCircle, ExternalLink, BarChart3, Link2, Clock, Pencil,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface Job {
  id: number;
  title: string;
  company: string;
  location: string;
  type: string;
  salary: string;
  description: string;
  tags: string[];
  featured: boolean;
  plan?: string;
  is_external?: boolean;
  posted_at: string;
  deleted_at: string | null;
}

interface ClickStats {
  total: number;
  last7: number;
  jobs: { id: number; title: string; company: string; total: number; last7: number }[];
}

type TabId = 'jobs' | 'pending' | 'trash' | 'applications' | 'alerts' | 'contacts' | 'talent' | 'tokens' | 'create' | 'clicks';

const PLAN_LABELS: Record<string, string> = {
  post: 'Standard',
  featured: 'Featured',
  promote: 'Promote',
  campaign: 'Campaign',
  partnership: 'Partnership',
};

const emptyExternalForm = {
  isExternal: true as boolean,
  plan: 'post' as string,
  title: '',
  company: '',
  location: '',
  type: 'Full-time',
  salary: '',
  tags: '',
  language: 'en',
  description: '',
  externalUrl: '',
};

const emptyEditForm = {
  title: '',
  company: '',
  location: '',
  type: 'Full-time',
  salary: '',
  tags: '',
  language: 'en',
  description: '',
  externalUrl: '',
};

const inputClass =
  'w-full bg-shield-bg-light border-[1.5px] border-shield-border-l rounded-xl px-3 py-2.5 text-sm text-shield-text-l outline-none focus:border-shield-navy-lt transition-colors';
const labelClass = 'block text-xs font-bold text-shield-text-lm mb-1.5 uppercase tracking-wider';

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabId>('jobs');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [pendingJobs, setPendingJobs] = useState<Job[]>([]);
  const [trashedJobs, setTrashedJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [talentPool, setTalentPool] = useState<any[]>([]);
  const [clickStats, setClickStats] = useState<ClickStats | null>(null);

  const [tokenJobId, setTokenJobId] = useState('');
  const [tokenEmployerName, setTokenEmployerName] = useState('');
  const [tokenEmployerEmail, setTokenEmployerEmail] = useState('');
  const [generatedToken, setGeneratedToken] = useState('');

  const [externalForm, setExternalForm] = useState(emptyExternalForm);
  const [externalSaved, setExternalSaved] = useState(false);

  // confirmation dialog before anything goes live
  const [confirmDialog, setConfirmDialog] = useState<
    null | { kind: 'create' } | { kind: 'approve'; job: Job }
  >(null);
  const [publishing, setPublishing] = useState(false);
  const [pendingPlans, setPendingPlans] = useState<Record<number, string>>({});

  // edit dialog for an existing listing
  const [editId, setEditId] = useState<number | null>(null);
  const [editExternal, setEditExternal] = useState(false);
  const [editForm, setEditForm] = useState(emptyEditForm);
  const [editLoading, setEditLoading] = useState(false);
  const [editSaving, setEditSaving] = useState(false);

  // ---------- auth ----------

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) navigate('/admin');
    });
  }, []);

  // fetch with the Supabase access token; the server verifies it and the admin e-mail
  const authFetch = async (url: string, options: RequestInit = {}) => {
    const { data: { session } } = await supabase.auth.getSession();
    const token = session?.access_token;
    if (!token) {
      navigate('/admin');
      throw new Error('No session');
    }
    const res = await fetch(url, {
      ...options,
      headers: { ...(options.headers || {}), Authorization: `Bearer ${token}` },
    });
    if (res.status === 401 || res.status === 403) {
      navigate('/admin');
      throw new Error('Unauthorized');
    }
    return res;
  };

  // ---------- data ----------

  const loadList = async (url: string, setter: (rows: any[]) => void) => {
    try {
      const res = await authFetch(url);
      const data = await res.json();
      setter(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(`Failed to load ${url}`, err);
    }
  };

  const fetchJobs = async () => {
    try {
      const res = await fetch('/api/jobs');
      const data = await res.json();
      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load jobs', err);
    }
  };

  const fetchClickStats = async () => {
    try {
      const res = await authFetch('/api/admin/click-stats');
      if (res.ok) setClickStats(await res.json());
    } catch (err) {
      console.error('Failed to load click stats', err);
    }
  };

  const fetchAll = () => {
    fetchJobs();
    loadList('/api/admin/pending', setPendingJobs);
    loadList('/api/admin/trash', setTrashedJobs);
    loadList('/api/admin/applications', setApplications);
    loadList('/api/admin/alerts', setAlerts);
    loadList('/api/admin/contacts', setContacts);
    loadList('/api/admin/talent-pool', setTalentPool);
    fetchClickStats();
  };

  useEffect(() => {
    fetchAll();
  }, []);

  // ---------- actions ----------

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/admin');
  };

  const handleSoftDelete = async (id: number) => {
    await authFetch(`/api/jobs/${id}`, { method: 'DELETE' });
    fetchAll();
  };

  const approveListing = async (job: Job) => {
    const res = await authFetch(`/api/admin/jobs/${job.id}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan: pendingPlans[job.id] || 'post' }),
    });
    if (!res.ok) alert('Could not approve the listing');
    fetchAll();
  };

  const handleRestore = async (id: number) => {
    await authFetch(`/api/jobs/${id}/restore`, { method: 'POST' });
    fetchAll();
  };

  const handlePermanentDelete = async (id: number) => {
    if (!confirm('Permanently delete this job? This cannot be undone.')) return;
    const res = await authFetch(`/api/jobs/${id}/permanent`, { method: 'DELETE' });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      alert(data.error || 'Delete failed');
    }
    fetchAll();
  };

  const handleSetPlan = async (job: Job, plan: string) => {
    const res = await authFetch(`/api/jobs/${job.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan }),
    });
    if (!res.ok) alert('Could not change the plan');
    fetchJobs();
  };

  // Deletes a record (and its CV file for applications / talent pool)
  const handleDeleteRecord = async (path: string, label: string) => {
    if (!confirm(`Delete this ${label}? This cannot be undone.`)) return;
    const res = await authFetch(path, { method: 'DELETE' });
    if (!res.ok) alert('Delete failed');
    fetchAll();
  };

  const handleDownloadCv = async (fileName: string) => {
    const res = await authFetch(`/api/admin/cv-url/${encodeURIComponent(fileName)}`);
    const data = await res.json();
    if (data.url) window.open(data.url, '_blank');
    else alert('Could not generate the download link');
  };

  const handleGenerateToken = async () => {
    const res = await authFetch('/api/admin/generate-token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jobId: parseInt(tokenJobId),
        employerEmail: tokenEmployerEmail,
        employerName: tokenEmployerName,
      }),
    });
    const data = await res.json();
    if (data.url) setGeneratedToken(data.url);
    else alert(data.error || 'Could not generate the link');
  };

  // The form only opens the confirmation dialog; publishing happens after the admin confirms
  const handleCreateExternal = (e: React.FormEvent) => {
    e.preventDefault();
    setExternalSaved(false);
    setConfirmDialog({ kind: 'create' });
  };

  const publishListing = async () => {
    const res = await authFetch('/api/admin/jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...externalForm,
        tags: externalForm.tags.split(',').map(t => t.trim()).filter(Boolean),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setExternalForm(emptyExternalForm);
      setExternalSaved(true);
      fetchAll();
    } else {
      alert(data.error || 'Could not save the listing');
    }
  };

  const handleOpenEdit = async (id: number) => {
    setEditId(id);
    setEditLoading(true);
    try {
      const res = await authFetch(`/api/admin/jobs/${id}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not load the listing');
      setEditExternal(Boolean(data.is_external));
      setEditForm({
        title: data.title || '',
        company: data.company || '',
        location: data.location || '',
        type: data.type || 'Full-time',
        salary: data.salary || '',
        tags: Array.isArray(data.tags) ? data.tags.join(', ') : '',
        language: data.language || 'en',
        description: data.description || '',
        externalUrl: data.external_url || '',
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      if (message !== 'Unauthorized' && message !== 'No session') alert(message || 'Could not load the listing');
      setEditId(null);
    } finally {
      setEditLoading(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editId === null) return;
    setEditSaving(true);
    try {
      const res = await authFetch(`/api/admin/jobs/${editId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...editForm,
          tags: editForm.tags.split(',').map(t => t.trim()).filter(Boolean),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setEditId(null);
        fetchAll();
      } else {
        alert(data.error || 'Could not save the changes');
      }
    } catch {
      // authFetch already redirects to the login when the session has expired
    } finally {
      setEditSaving(false);
    }
  };

  const setEdit = (field: keyof typeof emptyEditForm, value: string) =>
    setEditForm(prev => ({ ...prev, [field]: value }));

  const handleConfirm = async () => {
    if (!confirmDialog) return;
    setPublishing(true);
    try {
      if (confirmDialog.kind === 'create') await publishListing();
      else await approveListing(confirmDialog.job);
    } finally {
      setPublishing(false);
      setConfirmDialog(null);
    }
  };

  const setExt = (field: keyof typeof emptyExternalForm, value: string | boolean) =>
    setExternalForm(prev => ({ ...prev, [field]: value }));

  // ---------- tabs ----------

  const tabs: { id: TabId; label: string; icon: any; count: number | null }[] = [
    { id: 'jobs', label: 'Jobs', icon: Eye, count: jobs.length },
    { id: 'pending', label: 'Pending', icon: Clock, count: pendingJobs.length },
    { id: 'trash', label: 'Trash', icon: Trash2, count: trashedJobs.length },
    { id: 'applications', label: 'Applications', icon: Mail, count: applications.length },
    { id: 'alerts', label: 'Alerts', icon: Bell, count: alerts.length },
    { id: 'contacts', label: 'Messages', icon: MessageSquare, count: contacts.length },
    { id: 'talent', label: 'Talent Pool', icon: Users, count: talentPool.length },
    { id: 'tokens', label: 'Portals', icon: Link2, count: null },
    { id: 'create', label: 'Add Listing', icon: Plus, count: null },
    { id: 'clicks', label: 'Clicks', icon: BarChart3, count: clickStats?.total ?? 0 },
  ];

  const deleteButtonClass =
    'text-xs font-semibold px-3 py-1.5 rounded-lg border border-red-200 text-red-500 hover:bg-red-50 transition-colors';

  return (
    <div className="min-h-screen bg-shield-bg-light">
      {/* Header */}
      <div className="bg-shield-black border-b border-shield-gray-line px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 bg-shield-navy-lt rounded-md flex items-center justify-center">
            <Shield className="h-4 w-4 text-white" />
          </div>
          <span className="font-heading font-bold text-shield-off-white tracking-widest uppercase">DefJobs Admin</span>
        </div>
        <button onClick={handleLogout} className="flex items-center gap-2 text-shield-silver hover:text-white text-sm transition-colors">
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-8">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`bg-shield-card-bg border-[1.5px] rounded-2xl p-4 text-left hover:border-shield-navy-lt transition-all ${activeTab === tab.id ? 'border-shield-navy-lt' : 'border-shield-border-l'}`}
            >
              <tab.icon className={`h-5 w-5 mb-2 ${tab.id === 'trash' ? 'text-red-400' : 'text-shield-link'}`} />
              <div className="font-heading font-bold text-xl text-shield-text-l leading-none mb-1">
                {tab.count === null ? '\u00A0' : tab.count}
              </div>
              <div className="text-shield-text-lm text-xs">{tab.label}</div>
            </button>
          ))}
        </div>

        {/* Jobs Tab */}
        {activeTab === 'jobs' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase">Job Listings</h2>
              <button
                onClick={() => setActiveTab('create')}
                className="flex items-center gap-2 bg-shield-navy-lt hover:bg-shield-navy-mid text-white text-sm font-bold px-4 py-2 rounded-xl transition-all"
              >
                <Plus className="h-4 w-4" />
                Add Listing
              </button>
            </div>
            <div className="space-y-3">
              {jobs.length === 0 && <div className="text-center py-12 text-shield-text-lm">No listings yet.</div>}
              {jobs.map(job => (
                <div key={job.id} className="bg-shield-card-bg border-[1.5px] border-shield-border-l rounded-2xl p-5 flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-shield-text-l truncate">{job.title}</h3>
                      {job.plan && job.plan !== 'post' && (
                        <span className="text-xs bg-shield-navy-lt/10 text-shield-link px-2 py-0.5 rounded-full font-semibold capitalize">{job.plan}</span>
                      )}
                      {job.is_external && <span className="text-xs bg-shield-bg-light text-shield-text-lm px-2 py-0.5 rounded-full font-semibold border border-shield-border-l">External</span>}
                    </div>
                    <p className="text-shield-text-lm text-sm">{job.company} · {job.location} · {job.type}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <select
                      value={job.plan || (job.featured ? 'promote' : 'post')}
                      onChange={e => handleSetPlan(job, e.target.value)}
                      title="Listing plan"
                      className="text-xs font-semibold px-2 py-1.5 rounded-lg border border-shield-border-l bg-shield-card-bg text-shield-text-l outline-none cursor-pointer"
                    >
                      {Object.entries(PLAN_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                    <button onClick={() => handleOpenEdit(job.id)} className="p-2 text-shield-text-lm hover:text-shield-link transition-colors" title="Edit">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button onClick={() => navigate(`/jobs/${job.id}`)} className="p-2 text-shield-text-lm hover:text-shield-link transition-colors" title="View">
                      <Eye className="h-4 w-4" />
                    </button>
                    <button onClick={() => handleSoftDelete(job.id)} className="p-2 text-shield-text-lm hover:text-red-500 transition-colors" title="Move to Trash">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Pending Tab */}
        {activeTab === 'pending' && (
          <div>
            <div className="flex items-center gap-3 mb-4">
              <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase">Pending Approval</h2>
              <span className="text-xs bg-shield-bg-light border border-shield-border-l text-shield-text-lm px-2 py-1 rounded-lg">
                Submitted through the public form, not visible on the site until approved
              </span>
            </div>
            {pendingJobs.length === 0 ? (
              <div className="text-center py-12 text-shield-text-lm">No listings waiting for approval.</div>
            ) : (
              <div className="space-y-3">
                {pendingJobs.map(job => (
                  <div key={job.id} className="bg-shield-card-bg border-[1.5px] border-shield-border-l rounded-2xl p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-shield-text-l">{job.title}</h3>
                        <p className="text-shield-text-lm text-sm mb-2">
                          {job.company} · {job.location} · {job.type}{job.salary ? ` · ${job.salary}` : ''}
                        </p>
                        <p className="text-shield-text-lm text-sm whitespace-pre-wrap border-t border-shield-border-l pt-2 max-h-40 overflow-y-auto">
                          {job.description}
                        </p>
                        {job.tags?.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {job.tags.map(tag => (
                              <span key={tag} className="px-2 py-0.5 rounded-md text-[11px] bg-shield-bg-light text-shield-text-lm border border-shield-border-l">{tag}</span>
                            ))}
                          </div>
                        )}
                        <p className="text-xs text-shield-text-lm mt-2">Submitted {new Date(job.posted_at).toLocaleDateString()}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <select
                          value={pendingPlans[job.id] || 'post'}
                          onChange={e => setPendingPlans(prev => ({ ...prev, [job.id]: e.target.value }))}
                          title="Plan the employer paid for"
                          className="text-xs font-semibold px-2 py-1.5 rounded-lg border border-shield-border-l bg-shield-card-bg text-shield-text-l outline-none cursor-pointer"
                        >
                          {Object.entries(PLAN_LABELS).map(([value, label]) => (
                            <option key={value} value={value}>{label}</option>
                          ))}
                        </select>
                        <button
                          onClick={() => setConfirmDialog({ kind: 'approve', job })}
                          className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-green-200 text-green-600 hover:bg-green-50 transition-colors"
                        >
                          <CheckCircle className="h-3 w-3" />
                          Approve
                        </button>
                        <button onClick={() => handleSoftDelete(job.id)} className={deleteButtonClass}>
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Trash Tab */}
        {activeTab === 'trash' && (
          <div>
            <div className="flex items-center gap-3 mb-4">
              <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase">Trash</h2>
              <span className="text-xs bg-red-50 border border-red-200 text-red-500 px-2 py-1 rounded-lg">Jobs moved here are hidden from the public site</span>
            </div>
            {trashedJobs.length === 0 ? (
              <div className="text-center py-12 text-shield-text-lm">Trash is empty.</div>
            ) : (
              <div className="space-y-3">
                {trashedJobs.map(job => (
                  <div key={job.id} className="bg-shield-card-bg border-[1.5px] border-red-200 rounded-2xl p-5 flex items-center justify-between gap-4 opacity-75">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-shield-text-l truncate">{job.title}</h3>
                      <p className="text-shield-text-lm text-sm">{job.company} · {job.location}</p>
                      <p className="text-red-400 text-xs mt-1">Deleted {new Date(job.deleted_at!).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => handleRestore(job.id)}
                        className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-green-200 text-green-600 hover:bg-green-50 transition-colors"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Restore
                      </button>
                      <button onClick={() => handlePermanentDelete(job.id)} className={`flex items-center gap-1.5 ${deleteButtonClass}`}>
                        <AlertTriangle className="h-3 w-3" />
                        Delete Forever
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Applications Tab */}
        {activeTab === 'applications' && (
          <div>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase mb-4">Applications</h2>
            <div className="space-y-3">
              {applications.length === 0 ? (
                <div className="text-center py-12 text-shield-text-lm">No applications yet.</div>
              ) : applications.map(app => (
                <div key={app.id} className="bg-shield-card-bg border-[1.5px] border-shield-border-l rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-bold text-shield-text-l">{app.name}</h3>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-shield-text-lm">{new Date(app.created_at).toLocaleDateString()}</span>
                      <button onClick={() => handleDeleteRecord(`/api/admin/applications/${app.id}`, 'application')} className={deleteButtonClass}>
                        Delete
                      </button>
                    </div>
                  </div>
                  {app.jobs && (
                    <p className="text-xs font-semibold text-shield-link mb-2 bg-shield-navy-lt/10 px-2 py-1 rounded-lg inline-block">
                      {app.jobs.title} · {app.jobs.company}
                    </p>
                  )}
                  <p className="text-shield-text-lm text-sm mb-1">{app.email}</p>
                  {app.cv_url && (
                    <button onClick={() => handleDownloadCv(app.cv_url)} className="text-shield-link text-sm hover:underline">
                      Download CV →
                    </button>
                  )}
                  {app.message && <p className="text-shield-text-lm text-sm mt-2 border-t border-shield-border-l pt-2">{app.message}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Alerts Tab */}
        {activeTab === 'alerts' && (
          <div>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase mb-4">Job Alerts</h2>
            <div className="bg-shield-card-bg border-[1.5px] border-shield-border-l rounded-2xl overflow-hidden">
              <div className="grid grid-cols-5 gap-4 px-6 py-3 bg-shield-bg-light border-b border-shield-border-l text-xs font-bold text-shield-text-lm uppercase tracking-wider">
                <span>Email</span>
                <span>Keyword</span>
                <span>Location</span>
                <span>Date</span>
                <span></span>
              </div>
              {alerts.length === 0 ? (
                <div className="text-center py-12 text-shield-text-lm">No alerts yet.</div>
              ) : alerts.map(alert => (
                <div key={alert.id} className="grid grid-cols-5 gap-4 px-6 py-4 border-b border-shield-border-l last:border-0 text-sm items-center">
                  <span className="text-shield-text-l font-medium break-all">{alert.email}</span>
                  <span className="text-shield-text-lm">{alert.keyword || '-'}</span>
                  <span className="text-shield-text-lm">{alert.location || '-'}</span>
                  <span className="text-shield-text-lm">{new Date(alert.created_at).toLocaleDateString()}</span>
                  <span className="text-right">
                    <button onClick={() => handleDeleteRecord(`/api/admin/alerts/${alert.id}`, 'alert')} className={deleteButtonClass}>Delete</button>
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Contacts Tab */}
        {activeTab === 'contacts' && (
          <div>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase mb-4">Contact Messages</h2>
            <div className="space-y-3">
              {contacts.length === 0 ? (
                <div className="text-center py-12 text-shield-text-lm">No messages yet.</div>
              ) : contacts.map(contact => (
                <div key={contact.id} className="bg-shield-card-bg border-[1.5px] border-shield-border-l rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-bold text-shield-text-l">{contact.name}</h3>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-shield-text-lm">{new Date(contact.created_at).toLocaleDateString()}</span>
                      <button onClick={() => handleDeleteRecord(`/api/admin/contacts/${contact.id}`, 'message')} className={deleteButtonClass}>Delete</button>
                    </div>
                  </div>
                  <p className="text-shield-text-lm text-sm mb-2">{contact.email}</p>
                  <p className="text-shield-text-lm text-sm border-t border-shield-border-l pt-2">{contact.message}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Talent Pool Tab */}
        {activeTab === 'talent' && (
          <div>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase mb-4">Talent Pool ({talentPool.length})</h2>
            <div className="space-y-3">
              {talentPool.length === 0 ? (
                <div className="text-center py-12 text-shield-text-lm">No CV submissions yet.</div>
              ) : talentPool.map(entry => (
                <div key={entry.id} className="bg-shield-card-bg border-[1.5px] border-shield-border-l rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-bold text-shield-text-l">{entry.name}</h3>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-shield-text-lm">{new Date(entry.created_at).toLocaleDateString()}</span>
                      <button onClick={() => handleDeleteRecord(`/api/admin/talent-pool/${entry.id}`, 'talent pool entry')} className={deleteButtonClass}>Delete</button>
                    </div>
                  </div>
                  <p className="text-shield-text-lm text-sm mb-1">{entry.email}</p>
                  <div className="flex gap-2 mb-2">
                    {entry.job_function && <span className="text-xs bg-shield-navy-lt/10 text-shield-link px-2 py-0.5 rounded-full">{entry.job_function}</span>}
                    {entry.location_preference && <span className="text-xs bg-shield-bg-light text-shield-text-lm px-2 py-0.5 rounded-full border border-shield-border-l">{entry.location_preference}</span>}
                  </div>
                  {entry.cv_url && (
                    <button onClick={() => handleDownloadCv(entry.cv_url)} className="text-shield-link text-sm hover:underline">
                      Download CV →
                    </button>
                  )}
                  {entry.message && <p className="text-shield-text-lm text-sm mt-2 border-t border-shield-border-l pt-2">{entry.message}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Employer Portal Tab */}
        {activeTab === 'tokens' && (
          <div>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase mb-4">Generate Employer Portal</h2>
            <div className="bg-shield-card-bg border-[1.5px] border-shield-border-l rounded-2xl p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className={labelClass}>Job</label>
                  <select className={inputClass} value={tokenJobId} onChange={e => setTokenJobId(e.target.value)}>
                    <option value="">Select a job...</option>
                    {jobs.filter(j => !j.is_external).map(job => (
                      <option key={job.id} value={job.id}>{job.title} - {job.company}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Employer Name</label>
                  <input type="text" className={inputClass} placeholder="e.g. John Smith" value={tokenEmployerName} onChange={e => setTokenEmployerName(e.target.value)} />
                </div>
                <div>
                  <label className={labelClass}>Employer Email</label>
                  <input type="email" className={inputClass} placeholder="employer@company.com" value={tokenEmployerEmail} onChange={e => setTokenEmployerEmail(e.target.value)} />
                </div>
              </div>
              <button
                onClick={handleGenerateToken}
                disabled={!tokenJobId || !tokenEmployerEmail}
                className="bg-shield-navy-lt hover:bg-shield-navy-mid text-white font-bold px-6 py-2.5 rounded-xl text-sm transition-colors disabled:opacity-50"
              >
                Generate Portal Link
              </button>
              {generatedToken && (
                <div className="mt-4 bg-green-50 border border-green-200 rounded-xl p-4">
                  <p className="text-green-700 text-xs font-bold mb-2 flex items-center gap-1.5">
                    <CheckCircle className="h-4 w-4" />
                    Portal link generated
                  </p>
                  <p className="text-green-700 text-xs break-all">{generatedToken}</p>
                  <button onClick={() => navigator.clipboard.writeText(generatedToken)} className="mt-2 text-xs text-green-700 hover:underline font-semibold">
                    Copy to clipboard
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Add Listing Tab */}
        {activeTab === 'create' && (
          <div>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase mb-2">Add Listing</h2>
            <p className="text-shield-text-lm text-sm mb-4 max-w-3xl">
              The listing goes live after you confirm. For listings that lead to an employer's own page, write the summary in your own words
              (2-3 sentences), do not copy the employer's text, link only to the employer's own page and use no logos.
            </p>
            <form onSubmit={handleCreateExternal} className="bg-shield-card-bg border-[1.5px] border-shield-border-l rounded-2xl p-6 space-y-4">
              <div>
                <label className={labelClass}>How do candidates apply?</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setExt('isExternal', true)}
                    className={`text-left rounded-xl border-[1.5px] px-4 py-3 transition-colors ${externalForm.isExternal ? 'border-shield-navy-lt bg-shield-navy-lt/5' : 'border-shield-border-l hover:border-shield-navy-lt'}`}
                  >
                    <span className="block text-sm font-bold text-shield-text-l">Employer's website</span>
                    <span className="block text-xs text-shield-text-lm">Apply button leads to the employer. No CVs are collected.</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setExt('isExternal', false)}
                    className={`text-left rounded-xl border-[1.5px] px-4 py-3 transition-colors ${!externalForm.isExternal ? 'border-shield-navy-lt bg-shield-navy-lt/5' : 'border-shield-border-l hover:border-shield-navy-lt'}`}
                  >
                    <span className="block text-sm font-bold text-shield-text-l">CV form on DefJobs</span>
                    <span className="block text-xs text-shield-text-lm">Candidates upload a CV, the employer gets a portal link.</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Job Title</label>
                  <input type="text" required className={inputClass} value={externalForm.title} onChange={e => setExt('title', e.target.value)} />
                </div>
                <div>
                  <label className={labelClass}>Company</label>
                  <input type="text" required className={inputClass} value={externalForm.company} onChange={e => setExt('company', e.target.value)} />
                </div>
                <div>
                  <label className={labelClass}>Location</label>
                  <input type="text" required className={inputClass} placeholder="e.g. Prague, CZ" value={externalForm.location} onChange={e => setExt('location', e.target.value)} />
                </div>
                <div>
                  <label className={labelClass}>Employment Type</label>
                  <select className={inputClass} value={externalForm.type} onChange={e => setExt('type', e.target.value)}>
                    <option>Full-time</option>
                    <option>Contract</option>
                    <option>Part-time</option>
                    <option>Temporary</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Salary (optional)</label>
                  <input type="text" className={inputClass} placeholder="e.g. €50,000 - €70,000" value={externalForm.salary} onChange={e => setExt('salary', e.target.value)} />
                </div>
                <div>
                  <label className={labelClass}>Tags (comma separated)</label>
                  <input type="text" className={inputClass} placeholder="e.g. Engineering, Manufacturing" value={externalForm.tags} onChange={e => setExt('tags', e.target.value)} />
                </div>
                <div>
                  <label className={labelClass}>Listing Language</label>
                  <select className={inputClass} value={externalForm.language} onChange={e => setExt('language', e.target.value)}>
                    <option value="en">English</option>
                    <option value="cs">Čeština</option>
                    <option value="de">Deutsch</option>
                    <option value="fr">Français</option>
                    <option value="it">Italiano</option>
                    <option value="sv">Svenska</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Plan</label>
                  <select className={inputClass} value={externalForm.plan} onChange={e => setExt('plan', e.target.value)}>
                    {Object.entries(PLAN_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </div>
                {externalForm.isExternal && (
                  <div className="md:col-span-2">
                    <label className={labelClass}>Employer's Job URL</label>
                    <input type="url" required className={inputClass} placeholder="https://careers.company.com/job/123" value={externalForm.externalUrl} onChange={e => setExt('externalUrl', e.target.value)} />
                  </div>
                )}
              </div>
              <div>
                <label className={labelClass}>{externalForm.isExternal ? 'Short Summary (your own words)' : 'Description'}</label>
                <textarea rows={externalForm.isExternal ? 4 : 8} required className={inputClass} value={externalForm.description} onChange={e => setExt('description', e.target.value)} />
              </div>
              <div className="flex items-center gap-4">
                <button
                  type="submit"
                  className="bg-shield-navy-lt hover:bg-shield-navy-mid text-white font-bold px-6 py-2.5 rounded-xl text-sm transition-colors"
                >
                  Review and publish
                </button>
                {externalSaved && (
                  <span className="text-green-700 text-sm font-semibold flex items-center gap-1.5">
                    <CheckCircle className="h-4 w-4" />
                    Listing published
                  </span>
                )}
              </div>
            </form>
          </div>
        )}

        {/* Click Stats Tab */}
        {activeTab === 'clicks' && (
          <div>
            <h2 className="font-heading font-bold text-xl text-shield-text-l uppercase mb-4">External Listing Clicks</h2>
            <p className="text-shield-text-lm text-sm mb-4">
              Counts clicks on the apply button only. Nothing else is stored (no IP address, no browser data), and you cannot see who completed an application.
            </p>
            <div className="grid grid-cols-2 gap-4 mb-6 max-w-md">
              <div className="bg-shield-card-bg border-[1.5px] border-shield-border-l rounded-2xl p-5">
                <div className="font-heading font-bold text-3xl text-shield-link">{clickStats?.total ?? 0}</div>
                <div className="text-shield-text-lm text-sm">Total clicks</div>
              </div>
              <div className="bg-shield-card-bg border-[1.5px] border-shield-border-l rounded-2xl p-5">
                <div className="font-heading font-bold text-3xl text-shield-link">{clickStats?.last7 ?? 0}</div>
                <div className="text-shield-text-lm text-sm">Last 7 days</div>
              </div>
            </div>
            <div className="bg-shield-card-bg border-[1.5px] border-shield-border-l rounded-2xl overflow-hidden">
              <div className="grid grid-cols-4 gap-4 px-6 py-3 bg-shield-bg-light border-b border-shield-border-l text-xs font-bold text-shield-text-lm uppercase tracking-wider">
                <span className="col-span-2">Listing</span>
                <span>Total</span>
                <span>Last 7 days</span>
              </div>
              {!clickStats || clickStats.jobs.length === 0 ? (
                <div className="text-center py-12 text-shield-text-lm">No external listings yet.</div>
              ) : clickStats.jobs.map(row => (
                <div key={row.id} className="grid grid-cols-4 gap-4 px-6 py-4 border-b border-shield-border-l last:border-0 text-sm">
                  <span className="col-span-2 text-shield-text-l font-medium">{row.title} <span className="text-shield-text-lm font-normal">· {row.company}</span></span>
                  <span className="text-shield-text-lm">{row.total}</span>
                  <span className="text-shield-text-lm">{row.last7}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Confirmation dialog */}
      {editId !== null && (
        <div
          className="fixed inset-0 bg-black/60 z-50 flex items-start justify-center px-4 py-8 overflow-y-auto"
          onClick={() => !editSaving && setEditId(null)}
        >
          <div className="bg-shield-card-bg rounded-2xl p-6 max-w-2xl w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <h3 className="font-heading font-bold text-lg text-shield-text-l uppercase mb-1">Edit listing</h3>
            <p className="text-shield-text-lm text-sm mb-4">Changes are visible on defjobs.eu immediately. The plan is changed in the list.</p>
            {editLoading ? (
              <div className="py-12 text-center text-shield-text-lm text-sm">Loading...</div>
            ) : (
              <form onSubmit={handleSaveEdit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Job Title</label>
                    <input type="text" required className={inputClass} value={editForm.title} onChange={e => setEdit('title', e.target.value)} />
                  </div>
                  <div>
                    <label className={labelClass}>Company</label>
                    <input type="text" required className={inputClass} value={editForm.company} onChange={e => setEdit('company', e.target.value)} />
                  </div>
                  <div>
                    <label className={labelClass}>Location</label>
                    <input type="text" required className={inputClass} value={editForm.location} onChange={e => setEdit('location', e.target.value)} />
                  </div>
                  <div>
                    <label className={labelClass}>Employment Type</label>
                    <select className={inputClass} value={editForm.type} onChange={e => setEdit('type', e.target.value)}>
                      {!['Full-time', 'Contract', 'Part-time', 'Temporary'].includes(editForm.type) && (
                        <option>{editForm.type}</option>
                      )}
                      <option>Full-time</option>
                      <option>Contract</option>
                      <option>Part-time</option>
                      <option>Temporary</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Salary (optional)</label>
                    <input type="text" className={inputClass} value={editForm.salary} onChange={e => setEdit('salary', e.target.value)} />
                  </div>
                  <div>
                    <label className={labelClass}>Tags (comma separated)</label>
                    <input type="text" className={inputClass} value={editForm.tags} onChange={e => setEdit('tags', e.target.value)} />
                  </div>
                  <div>
                    <label className={labelClass}>Listing Language</label>
                    <select className={inputClass} value={editForm.language} onChange={e => setEdit('language', e.target.value)}>
                      <option value="en">English</option>
                      <option value="cs">Čeština</option>
                      <option value="de">Deutsch</option>
                      <option value="fr">Français</option>
                      <option value="it">Italiano</option>
                      <option value="sv">Svenska</option>
                    </select>
                  </div>
                  {editExternal && (
                    <div>
                      <label className={labelClass}>Employer's Job URL</label>
                      <input type="url" required className={inputClass} value={editForm.externalUrl} onChange={e => setEdit('externalUrl', e.target.value)} />
                    </div>
                  )}
                </div>
                <div>
                  <label className={labelClass}>Description</label>
                  <textarea rows={12} required className={inputClass} value={editForm.description} onChange={e => setEdit('description', e.target.value)} />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditId(null)}
                    disabled={editSaving}
                    className="text-sm font-semibold px-4 py-2 rounded-xl border border-shield-border-l text-shield-text-lm hover:text-shield-text-l transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={editSaving}
                    className="text-sm font-bold px-5 py-2 rounded-xl bg-shield-navy-lt hover:bg-shield-navy-mid text-white transition-colors disabled:opacity-50"
                  >
                    {editSaving ? 'Saving...' : 'Save changes'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {confirmDialog && (() => {
        const isCreate = confirmDialog.kind === 'create';
        const info = isCreate
          ? {
              title: externalForm.title,
              company: externalForm.company,
              location: externalForm.location,
              plan: externalForm.plan,
              external: externalForm.isExternal,
            }
          : {
              title: confirmDialog.job.title,
              company: confirmDialog.job.company,
              location: confirmDialog.job.location,
              plan: pendingPlans[confirmDialog.job.id] || 'post',
              external: false,
            };
        const paid = info.plan !== 'post';
        return (
          <div
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center px-4"
            onClick={() => !publishing && setConfirmDialog(null)}
          >
            <div className="bg-shield-card-bg rounded-2xl p-6 max-w-md w-full shadow-2xl" onClick={e => e.stopPropagation()}>
              <h3 className="font-heading font-bold text-lg text-shield-text-l uppercase mb-1">Publish this listing?</h3>
              <p className="text-shield-text-lm text-sm mb-4">It becomes visible on defjobs.eu immediately.</p>
              <div className="bg-shield-bg-light border border-shield-border-l rounded-xl p-4 mb-4 text-sm space-y-1">
                <p className="font-bold text-shield-text-l">{info.title}</p>
                <p className="text-shield-text-lm">{info.company} · {info.location}</p>
                <p className="text-shield-text-lm">
                  Plan: <strong className="text-shield-text-l">{PLAN_LABELS[info.plan]}</strong>
                  {info.plan === 'featured'
                    ? ' (Featured label, priority placement)'
                    : paid
                      ? ' (Featured label, priority placement, scheduled refreshes)'
                      : ''}
                </p>
                <p className="text-shield-text-lm">
                  Applications: {info.external ? "employer's website" : 'CV form on DefJobs'}
                </p>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setConfirmDialog(null)}
                  disabled={publishing}
                  className="text-sm font-semibold px-4 py-2 rounded-xl border border-shield-border-l text-shield-text-lm hover:text-shield-text-l transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirm}
                  disabled={publishing}
                  className="text-sm font-bold px-5 py-2 rounded-xl bg-shield-navy-lt hover:bg-shield-navy-mid text-white transition-colors disabled:opacity-50"
                >
                  {publishing ? 'Publishing...' : 'Publish'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}