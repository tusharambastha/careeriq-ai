import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  LayoutGrid,
  List,
  Plus,
  Clock,
  MapPin,
  Search,
  Briefcase,
  Calendar,
  ExternalLink
} from 'lucide-react';
import { Modal } from '../components/Modal';
import { EmptyState } from '../components/EmptyState';

const STAGE_OPTIONS = [
  { key: 'saved', label: 'Saved', contextLabel: 'Saved for Later' },
  { key: 'applied', label: 'Applied', contextLabel: 'Under Review' },
  { key: 'interviewing', label: 'Interview', contextLabel: 'Interview Loop' },
  { key: 'offered', label: 'Offered', contextLabel: 'Offer Extended' },
  { key: 'rejected', label: 'Rejected', contextLabel: 'Archived / Closed' }
];

const parseAppliedDateValue = (dateStr) => {
  if (!dateStr || dateStr === 'Not applied yet') return 0;
  if (dateStr === 'Today' || dateStr === 'Just now') return Date.now();
  const parsed = Date.parse(dateStr);
  return Number.isNaN(parsed) ? 0 : parsed;
};

export const ApplicationTracking = () => {
  const { applications, updateApplicationStage, addToast } = useApp();

  const [viewMode, setViewMode] = useState('list'); // 'list' | 'kanban'
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('default'); // 'default' | 'newest' | 'oldest'
  const [selectedApp, setSelectedApp] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [newAppForm, setNewAppForm] = useState({
    company: '',
    role: '',
    location: 'Remote',
    salary: '',
    stage: 'applied',
    nextAction: '',
    notes: ''
  });

  const stageCounts = useMemo(() => {
    return STAGE_OPTIONS.reduce((acc, st) => {
      acc[st.key] = applications.filter((a) => a.stage === st.key).length;
      return acc;
    }, {});
  }, [applications]);

  const filteredApplications = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const filtered = applications.filter((app) => {
      const matchesSearch =
        !query ||
        app.role.toLowerCase().includes(query) ||
        app.company.toLowerCase().includes(query) ||
        (app.location && app.location.toLowerCase().includes(query));

      const matchesStatus = statusFilter === 'all' || app.stage === statusFilter;

      return matchesSearch && matchesStatus;
    });

    if (sortBy === 'newest') {
      return [...filtered].sort(
        (a, b) => parseAppliedDateValue(b.appliedDate) - parseAppliedDateValue(a.appliedDate)
      );
    }

    if (sortBy === 'oldest') {
      return [...filtered].sort(
        (a, b) => parseAppliedDateValue(a.appliedDate) - parseAppliedDateValue(b.appliedDate)
      );
    }

    return filtered;
  }, [applications, searchTerm, statusFilter, sortBy]);

  const getStageBadgeClasses = (stage) => {
    switch (stage) {
      case 'offered':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'interviewing':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'applied':
        return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'rejected':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const handleStageChange = (appId, newStage) => {
    updateApplicationStage(appId, newStage);
    const matched = STAGE_OPTIONS.find((s) => s.key === newStage);
    if (selectedApp && selectedApp.id === appId) {
      setSelectedApp({
        ...selectedApp,
        stage: newStage,
        stageLabel: matched ? matched.contextLabel : newStage,
        lastUpdated: 'Just now'
      });
    }
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setSortBy('default');
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newAppForm.company || !newAppForm.role) {
      addToast('Please enter at least company and role title.', 'warning');
      return;
    }

    const matchedStage = STAGE_OPTIONS.find((s) => s.key === newAppForm.stage);

    const newApp = {
      id: `app-${Date.now()}`,
      jobId: `job-custom-${Date.now()}`,
      role: newAppForm.role,
      company: newAppForm.company,
      companyLogo:
        'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=80&auto=format&fit=crop&q=80',
      location: newAppForm.location || 'Remote',
      salary: newAppForm.salary || 'Competitive',
      stage: newAppForm.stage,
      stageLabel: matchedStage ? matchedStage.contextLabel : newAppForm.stage,
      appliedDate: 'Today',
      lastUpdated: 'Just now',
      nextAction: newAppForm.nextAction || 'Follow up with recruiter',
      matchScore: 90,
      notes: newAppForm.notes || 'Tracked manually.',
      contactPerson: 'Talent Lead'
    };

    applications.unshift(newApp);
    setIsAddModalOpen(false);
    setNewAppForm({
      company: '',
      role: '',
      location: 'Remote',
      salary: '',
      stage: 'applied',
      nextAction: '',
      notes: ''
    });
    addToast(`Added ${newApp.company} application to tracker!`, 'success');
  };

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              My Applications
            </h1>
            <span className="text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">
              {applications.length} Total
            </span>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Keep track of submitted applications, upcoming steps, and current stages.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap shrink-0">
          {/* View Mode Toggle */}
          <div className="bg-slate-100 p-1 rounded-lg border border-slate-200 flex items-center text-xs">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`px-2.5 py-1.5 rounded-md inline-flex items-center gap-1.5 font-medium transition-colors ${
                viewMode === 'list'
                  ? 'bg-white text-blue-700 font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`px-2.5 py-1.5 rounded-md inline-flex items-center gap-1.5 font-medium transition-colors ${
                viewMode === 'kanban'
                  ? 'bg-white text-blue-700 font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Board</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs inline-flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Application</span>
          </button>
        </div>
      </section>

      {/* 2. Status Summary */}
      <section
        aria-label="Application Status Summary"
        className="bg-white rounded-xl border border-slate-200 overflow-hidden"
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`p-4 text-left transition-colors ${
              statusFilter === 'all' ? 'bg-blue-50/70' : 'hover:bg-slate-50'
            }`}
          >
            <span className="text-xs font-medium text-slate-500 block">All</span>
            <span className="text-xl font-bold text-slate-900 mt-0.5 block">
              {applications.length}
            </span>
          </button>

          {STAGE_OPTIONS.map((st) => {
            const active = statusFilter === st.key;
            return (
              <button
                key={st.key}
                type="button"
                onClick={() => setStatusFilter(active ? 'all' : st.key)}
                className={`p-4 text-left transition-colors ${
                  active ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                }`}
              >
                <span
                  className={`text-xs font-medium block ${
                    active ? 'text-blue-700' : 'text-slate-500'
                  }`}
                >
                  {st.label}
                </span>
                <span className="text-xl font-bold text-slate-900 mt-0.5 block">
                  {stageCounts[st.key] || 0}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Search, Filter & Sort */}
      <section
        aria-label="Filter Applications"
        className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search job title, company, or location..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:border-blue-600 bg-slate-50 focus:bg-white text-slate-900"
            />
          </div>

          <div>
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:border-blue-600 bg-slate-50 font-medium text-slate-700"
            >
              <option value="all">All Statuses</option>
              {STAGE_OPTIONS.map((st) => (
                <option key={st.key} value={st.key}>
                  {st.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              aria-label="Sort applications by date"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:border-blue-600 bg-slate-50 font-medium text-slate-700"
            >
              <option value="default">Sort: Default Order</option>
              <option value="newest">Sort: Newest Applied</option>
              <option value="oldest">Sort: Oldest Applied</option>
            </select>
          </div>
        </div>

        {(searchTerm || statusFilter !== 'all' || sortBy !== 'default') && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="px-3 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors shrink-0"
          >
            Clear Filters
          </button>
        )}
      </section>

      {/* 4. Applications List or Board */}
      {filteredApplications.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title={
            applications.length === 0
              ? 'No applications tracked yet'
              : 'No applications match your filters'
          }
          description={
            applications.length === 0
              ? 'Add an application manually or apply from the Jobs page to start tracking.'
              : 'Try clearing your search or status filter to view your applications.'
          }
          actionLabel={applications.length === 0 ? 'Add Application' : 'Clear Filters'}
          onAction={
            applications.length === 0
              ? () => setIsAddModalOpen(true)
              : handleResetFilters
          }
        />
      ) : viewMode === 'list' ? (
        <section
          aria-label="Applications List"
          className="bg-white rounded-xl border border-slate-200 overflow-hidden"
        >
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-5">Job & Company</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Applied Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Next Step</th>
                  <th className="py-3 px-5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredApplications.map((app) => (
                  <tr
                    key={app.id}
                    onClick={() => setSelectedApp(app)}
                    className="hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <img
                          src={app.companyLogo}
                          alt={app.company}
                          className="w-8 h-8 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900">{app.role}</p>
                          <p className="text-slate-500 text-[11px]">{app.company}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                      {app.location || '—'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                      {app.appliedDate}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${getStageBadgeClasses(
                          app.stage
                        )}`}
                      >
                        {app.stageLabel}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate">
                      {app.nextAction || '—'}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedApp(app);
                        }}
                        className="text-blue-600 hover:text-blue-700 font-semibold text-xs"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked List (no horizontal overflow) */}
          <div className="md:hidden divide-y divide-slate-200">
            {filteredApplications.map((app) => (
              <div
                key={app.id}
                onClick={() => setSelectedApp(app)}
                className="p-4 space-y-2.5 hover:bg-slate-50 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3 min-w-0">
                    <img
                      src={app.companyLogo}
                      alt={app.company}
                      className="w-9 h-9 rounded-lg object-cover border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-slate-900 leading-snug">
                        {app.role}
                      </h3>
                      <p className="text-xs text-slate-600">{app.company}</p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border shrink-0 ${getStageBadgeClasses(
                      app.stage
                    )}`}
                  >
                    {app.stageLabel}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-[11px] text-slate-500 flex-wrap">
                  {app.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      {app.location}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-slate-400" />
                    {app.appliedDate}
                  </span>
                </div>

                {app.nextAction && (
                  <p className="text-xs text-slate-600 flex items-start gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <span>{app.nextAction}</span>
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      ) : (
        /* Kanban Board View */
        <section
          aria-label="Applications Board"
          className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 items-start"
        >
          {STAGE_OPTIONS.map((st) => {
            const stageApps = filteredApplications.filter((a) => a.stage === st.key);
            return (
              <div
                key={st.key}
                className="bg-slate-50 rounded-xl p-3 border border-slate-200 min-h-[320px]"
              >
                <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-slate-200">
                  <span className="text-xs font-semibold text-slate-800">{st.label}</span>
                  <span className="text-[11px] font-semibold bg-white text-slate-600 px-2 py-0.5 rounded-full border border-slate-200">
                    {stageApps.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {stageApps.length === 0 ? (
                    <div className="text-center py-6 text-slate-400 text-xs border border-dashed border-slate-200 rounded-lg bg-white/50">
                      No applications
                    </div>
                  ) : (
                    stageApps.map((app) => (
                      <div
                        key={app.id}
                        onClick={() => setSelectedApp(app)}
                        className="bg-white rounded-lg p-3 border border-slate-200 hover:border-blue-400 cursor-pointer transition-colors space-y-2"
                      >
                        <div className="flex items-start gap-2.5">
                          <img
                            src={app.companyLogo}
                            alt={app.company}
                            className="w-7 h-7 rounded-md object-cover border border-slate-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <h4 className="font-semibold text-xs text-slate-900 leading-tight">
                              {app.company}
                            </h4>
                            <p className="text-[11px] text-slate-600 line-clamp-1">{app.role}</p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span className="truncate">{app.location}</span>
                          <span className="shrink-0">{app.appliedDate}</span>
                        </div>

                        {app.nextAction && (
                          <div className="bg-slate-50 rounded p-2 text-[11px] text-slate-600 border border-slate-100 flex items-start gap-1.5">
                            <Clock className="w-3 h-3 text-blue-600 shrink-0 mt-0.5" />
                            <span className="line-clamp-2">{app.nextAction}</span>
                          </div>
                        )}

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                          <span className="text-slate-500">Stage:</span>
                          <select
                            aria-label={`Update stage for ${app.company}`}
                            value={app.stage}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => handleStageChange(app.id, e.target.value)}
                            className="text-[11px] font-medium bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5 text-slate-800 focus:border-blue-600"
                          >
                            {STAGE_OPTIONS.map((opt) => (
                              <option key={opt.key} value={opt.key}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* 5. Application Details Modal */}
      {selectedApp && (
        <Modal
          isOpen={!!selectedApp}
          onClose={() => setSelectedApp(null)}
          title={`${selectedApp.company} — ${selectedApp.role}`}
          subtitle={`${selectedApp.location || 'Remote'} · Applied ${selectedApp.appliedDate}`}
        >
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-slate-500 block text-[11px]">Current Status</span>
                <span className="font-semibold text-slate-900">{selectedApp.stageLabel}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-slate-500 block text-[11px]">Salary Range</span>
                <span className="font-semibold text-slate-900">{selectedApp.salary || '—'}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-slate-500 block text-[11px]">Contact</span>
                <span className="font-semibold text-slate-900">
                  {selectedApp.contactPerson || '—'}
                </span>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-slate-700 mb-1">Next Step</h4>
              <div className="p-3 rounded-lg bg-blue-50/60 border border-blue-200 text-xs text-slate-800 flex items-start gap-2">
                <Clock className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>{selectedApp.nextAction || 'No upcoming actions recorded.'}</span>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-slate-700 mb-1">Notes</h4>
              <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-200 leading-relaxed">
                {selectedApp.notes || 'No custom notes recorded.'}
              </p>
            </div>

            <div className="text-[11px] text-slate-500 flex items-center justify-between flex-wrap gap-2">
              <span>Last updated: {selectedApp.lastUpdated}</span>
              {selectedApp.jobId && !selectedApp.jobId.startsWith('job-custom-') && (
                <Link
                  to={`/jobs?selected=${selectedApp.jobId}`}
                  onClick={() => setSelectedApp(null)}
                  className="text-blue-600 hover:underline font-medium inline-flex items-center gap-1"
                >
                  <span>View Job Posting</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              )}
            </div>

            <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">Update Stage:</span>
              <div className="flex gap-1.5 flex-wrap">
                {STAGE_OPTIONS.map((st) => (
                  <button
                    key={st.key}
                    type="button"
                    onClick={() => handleStageChange(selectedApp.id, st.key)}
                    className={`px-2.5 py-1 text-xs rounded-lg font-medium border transition-colors ${
                      selectedApp.stage === st.key
                        ? 'bg-blue-600 text-white border-blue-600 font-semibold'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Track New Application Modal */}
      {isAddModalOpen && (
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Add Job Application"
          subtitle="Track an external or offline job application"
        >
          <form onSubmit={handleAddSubmit} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Company *
                </label>
                <input
                  type="text"
                  required
                  value={newAppForm.company}
                  onChange={(e) => setNewAppForm({ ...newAppForm, company: e.target.value })}
                  placeholder="e.g. Stripe"
                  className="w-full p-2 text-xs border border-slate-300 rounded-lg focus:border-blue-600 bg-white text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Job Title *
                </label>
                <input
                  type="text"
                  required
                  value={newAppForm.role}
                  onChange={(e) => setNewAppForm({ ...newAppForm, role: e.target.value })}
                  placeholder="e.g. Software Engineer"
                  className="w-full p-2 text-xs border border-slate-300 rounded-lg focus:border-blue-600 bg-white text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Location
                </label>
                <input
                  type="text"
                  value={newAppForm.location}
                  onChange={(e) => setNewAppForm({ ...newAppForm, location: e.target.value })}
                  placeholder="Remote"
                  className="w-full p-2 text-xs border border-slate-300 rounded-lg focus:border-blue-600 bg-white text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Salary Range
                </label>
                <input
                  type="text"
                  value={newAppForm.salary}
                  onChange={(e) => setNewAppForm({ ...newAppForm, salary: e.target.value })}
                  placeholder="$120,000 - $150,000"
                  className="w-full p-2 text-xs border border-slate-300 rounded-lg focus:border-blue-600 bg-white text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Stage
                </label>
                <select
                  value={newAppForm.stage}
                  onChange={(e) => setNewAppForm({ ...newAppForm, stage: e.target.value })}
                  className="w-full p-2 text-xs border border-slate-300 rounded-lg focus:border-blue-600 bg-white text-slate-900"
                >
                  {STAGE_OPTIONS.filter((s) => s.key !== 'rejected').map((opt) => (
                    <option key={opt.key} value={opt.key}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Next Step
              </label>
              <input
                type="text"
                value={newAppForm.nextAction}
                onChange={(e) => setNewAppForm({ ...newAppForm, nextAction: e.target.value })}
                placeholder="e.g. Technical interview next Wednesday"
                className="w-full p-2 text-xs border border-slate-300 rounded-lg focus:border-blue-600 bg-white text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Notes
              </label>
              <textarea
                rows={2}
                value={newAppForm.notes}
                onChange={(e) => setNewAppForm({ ...newAppForm, notes: e.target.value })}
                placeholder="Optional preparation notes..."
                className="w-full p-2 text-xs border border-slate-300 rounded-lg focus:border-blue-600 bg-white text-slate-900"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
              >
                Save Application
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
