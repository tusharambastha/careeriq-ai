import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Compass,
  LayoutGrid,
  List,
  Plus,
  Clock,
  MapPin,
  DollarSign,
  ChevronRight,
  MoreVertical,
  CheckCircle2,
  Calendar,
  MessageSquare,
  Building,
  Edit3,
  X
} from 'lucide-react';
import { Badge } from '../components/Badge';
import { Modal } from '../components/Modal';

export const ApplicationTracking = () => {
  const { applications, updateApplicationStage, addToast } = useApp();
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' | 'list'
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

  const stages = [
    { key: 'saved', title: 'Saved & Drafting', color: 'border-slate-300' },
    { key: 'applied', title: 'Under Review', color: 'border-blue-400' },
    { key: 'interviewing', title: 'Interview Loops', color: 'border-indigo-500' },
    { key: 'offered', title: 'Offers Extended', color: 'border-emerald-500' },
    { key: 'rejected', title: 'Archived / Closed', color: 'border-rose-400' },
  ];

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newAppForm.company || !newAppForm.role) {
      addToast('Please enter at least company and role title.', 'warning');
      return;
    }

    const newApp = {
      id: `app-${Date.now()}`,
      jobId: `job-custom-${Date.now()}`,
      role: newAppForm.role,
      company: newAppForm.company,
      companyLogo: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=80&auto=format&fit=crop&q=80',
      location: newAppForm.location || 'Remote',
      salary: newAppForm.salary || 'Competitive',
      stage: newAppForm.stage,
      stageLabel: newAppForm.stage.toUpperCase(),
      appliedDate: 'Today',
      lastUpdated: 'Just now',
      nextAction: newAppForm.nextAction || 'Follow up with recruiter',
      matchScore: 90,
      notes: newAppForm.notes || 'Tracked manually.',
      contactPerson: 'Talent Lead'
    };

    applications.unshift(newApp);
    setIsAddModalOpen(false);
    setNewAppForm({ company: '', role: '', location: 'Remote', salary: '', stage: 'applied', nextAction: '', notes: '' });
    addToast(`Added ${newApp.company} application to tracker!`, 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Application Pipeline Tracker
            </h1>
            <Badge variant="indigo" size="sm">{applications.length} Active</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Manage your recruitment stages, interview notes, and follow-up deadlines in one place.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* View Toggle */}
          <div className="bg-slate-100 p-1 rounded-lg border border-slate-200 flex items-center text-xs">
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-1.5 rounded-md flex items-center gap-1 font-medium ${
                viewMode === 'kanban' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Kanban</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md flex items-center gap-1 font-medium ${
                viewMode === 'list' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">List View</span>
            </button>
          </div>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Track Application</span>
          </button>
        </div>
      </div>

      {/* Kanban Board View */}
      {viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 items-start">
          {stages.map((st) => {
            const stageApps = applications.filter((a) => a.stage === st.key);
            return (
              <div key={st.key} className="bg-slate-100/70 rounded-xl p-3 border border-slate-200/80 min-h-[450px]">
                {/* Column Header */}
                <div className={`flex items-center justify-between pb-2 mb-3 border-b-2 ${st.color}`}>
                  <span className="text-xs font-bold text-slate-800">{st.title}</span>
                  <span className="text-[11px] font-bold bg-white text-slate-600 px-2 py-0.5 rounded-full border border-slate-200">
                    {stageApps.length}
                  </span>
                </div>

                {/* Cards */}
                <div className="space-y-3">
                  {stageApps.length === 0 ? (
                    <div className="text-center py-8 text-slate-400 text-xs border border-dashed border-slate-200 rounded-lg">
                      No applications
                    </div>
                  ) : (
                    stageApps.map((app) => (
                      <div
                        key={app.id}
                        onClick={() => setSelectedApp(app)}
                        className="bg-white rounded-xl p-3.5 border border-slate-200/90 shadow-card hover:border-indigo-400 cursor-pointer transition-all space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <img
                              src={app.companyLogo}
                              alt={app.company}
                              className="w-7 h-7 rounded-lg object-cover border border-slate-100"
                            />
                            <div>
                              <h4 className="font-bold text-xs text-slate-900 leading-tight">{app.company}</h4>
                              <p className="text-[11px] text-slate-500 line-clamp-1">{app.role}</p>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-slate-700">{app.salary}</span>
                          <span className="text-slate-400">{app.appliedDate}</span>
                        </div>

                        {app.nextAction && (
                          <div className="bg-slate-50 rounded-lg p-2 text-[10px] text-slate-600 border border-slate-100 flex items-start gap-1.5">
                            <Clock className="w-3 h-3 text-indigo-500 shrink-0 mt-0.5" />
                            <span className="line-clamp-2">{app.nextAction}</span>
                          </div>
                        )}

                        {/* Move Stage Quick Action */}
                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                          <span className="text-slate-400">Move:</span>
                          <select
                            value={app.stage}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => updateApplicationStage(app.id, e.target.value)}
                            className="text-[11px] font-semibold bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5 text-slate-700 focus:border-indigo-600"
                          >
                            <option value="saved">Saved</option>
                            <option value="applied">Applied</option>
                            <option value="interviewing">Interviewing</option>
                            <option value="offered">Offered</option>
                            <option value="rejected">Archived</option>
                          </select>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Company & Role</th>
                  <th className="py-3 px-4">Current Stage</th>
                  <th className="py-3 px-4">Next Action / Deadline</th>
                  <th className="py-3 px-4">Compensation</th>
                  <th className="py-3 px-4">Match Score</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={app.companyLogo}
                          alt={app.company}
                          className="w-8 h-8 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                        <div>
                          <p className="font-bold text-slate-900">{app.company}</p>
                          <p className="text-slate-500 text-[11px]">{app.role}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge
                        variant={
                          app.stage === 'offered'
                            ? 'success'
                            : app.stage === 'interviewing'
                            ? 'indigo'
                            : app.stage === 'rejected'
                            ? 'danger'
                            : 'default'
                        }
                        size="sm"
                      >
                        {app.stageLabel}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate">
                      {app.nextAction}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800">
                      {app.salary}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-indigo-600">
                      {app.matchScore}%
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setSelectedApp(app)}
                        className="text-indigo-600 hover:text-indigo-800 font-semibold text-xs"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Application Details Modal */}
      {selectedApp && (
        <Modal
          isOpen={!!selectedApp}
          onClose={() => setSelectedApp(null)}
          title={`Application: ${selectedApp.company}`}
          subtitle={selectedApp.role}
        >
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <span className="text-slate-400 block text-[11px]">Current Stage</span>
                <span className="font-bold text-slate-900 capitalize">{selectedApp.stage}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <span className="text-slate-400 block text-[11px]">Primary Contact</span>
                <span className="font-bold text-slate-900">{selectedApp.contactPerson}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Upcoming Next Action
              </label>
              <div className="p-3 rounded-lg bg-indigo-50/60 border border-indigo-100 text-xs text-indigo-900 font-medium flex items-center gap-2">
                <Clock className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>{selectedApp.nextAction}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Interview Prep & Strategy Notes
              </label>
              <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-200 leading-relaxed">
                {selectedApp.notes || 'No custom notes recorded.'}
              </p>
            </div>

            {/* Stage Updater */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">Change Application Stage:</span>
              <div className="flex gap-1.5 flex-wrap">
                {['saved', 'applied', 'interviewing', 'offered', 'rejected'].map((st) => (
                  <button
                    key={st}
                    onClick={() => {
                      updateApplicationStage(selectedApp.id, st);
                      setSelectedApp({ ...selectedApp, stage: st });
                    }}
                    className={`px-2.5 py-1 text-xs rounded-lg font-medium capitalize transition-colors ${
                      selectedApp.stage === st
                        ? 'bg-indigo-600 text-white font-semibold'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {st}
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
          title="Track New Job Application"
          subtitle="Add an external or offline job application to your pipeline"
        >
          <form onSubmit={handleAddSubmit} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Company *</label>
                <input
                  type="text"
                  required
                  value={newAppForm.company}
                  onChange={(e) => setNewAppForm({ ...newAppForm, company: e.target.value })}
                  placeholder="e.g. OpenAI"
                  className="w-full p-2 text-xs border border-slate-300 rounded-lg focus:border-indigo-600 bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Job Title *</label>
                <input
                  type="text"
                  required
                  value={newAppForm.role}
                  onChange={(e) => setNewAppForm({ ...newAppForm, role: e.target.value })}
                  placeholder="e.g. Staff Platform Architect"
                  className="w-full p-2 text-xs border border-slate-300 rounded-lg focus:border-indigo-600 bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Salary Range</label>
                <input
                  type="text"
                  value={newAppForm.salary}
                  onChange={(e) => setNewAppForm({ ...newAppForm, salary: e.target.value })}
                  placeholder="$180,000 - $220,000"
                  className="w-full p-2 text-xs border border-slate-300 rounded-lg focus:border-indigo-600 bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Stage</label>
                <select
                  value={newAppForm.stage}
                  onChange={(e) => setNewAppForm({ ...newAppForm, stage: e.target.value })}
                  className="w-full p-2 text-xs border border-slate-300 rounded-lg focus:border-indigo-600 bg-white"
                >
                  <option value="saved">Saved & Drafting</option>
                  <option value="applied">Applied / Under Review</option>
                  <option value="interviewing">Interviewing</option>
                  <option value="offered">Offered</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Next Action / Next Round</label>
              <input
                type="text"
                value={newAppForm.nextAction}
                onChange={(e) => setNewAppForm({ ...newAppForm, nextAction: e.target.value })}
                placeholder="e.g. System Design interview next Wednesday"
                className="w-full p-2 text-xs border border-slate-300 rounded-lg focus:border-indigo-600 bg-white"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs"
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
