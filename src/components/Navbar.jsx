import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  Sparkles,
  Briefcase,
  FileText,
  Compass,
  MessageSquare,
  Users,
  ShieldCheck,
  LayoutDashboard,
  Menu,
  X,
  ChevronDown,
  LogOut,
  Bell,
  CheckCircle2,
  Grid
} from 'lucide-react';

export const Navbar = () => {
  const { currentRole, switchRole, user, addToast } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const isActive = (path) => location.pathname === path;

  const candidateLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Resume Analyzer', path: '/resume-analyzer', icon: FileText, badge: 'AI' },
    { name: 'Job Matching', path: '/jobs', icon: Briefcase },
    { name: 'Application Tracker', path: '/applications', icon: Compass },
    { name: 'Interview Prep', path: '/interview-prep', icon: MessageSquare, badge: 'AI' },
    { name: 'Career Roadmap', path: '/career-roadmap', icon: Compass },
  ];

  const recruiterLinks = [
    { name: 'Recruiter Hub', path: '/recruiter-dashboard', icon: LayoutDashboard },
    { name: 'Talent Directory', path: '/candidate-search', icon: Users, badge: 'Compare' },
    { name: 'Requisitions & Jobs', path: '/jobs', icon: Briefcase },
  ];

  const adminLinks = [
    { name: 'Admin Operations', path: '/admin-dashboard', icon: ShieldCheck },
    { name: 'Recruiter Portal', path: '/recruiter-dashboard', icon: Users },
    { name: 'Candidate Portal', path: '/dashboard', icon: LayoutDashboard },
  ];

  const navLinks = currentRole === 'candidate' 
    ? candidateLinks 
    : currentRole === 'recruiter' 
    ? recruiterLinks 
    : adminLinks;

  const sampleNotifications = [
    { id: 1, title: 'Interview Scheduled', time: '10m ago', unread: true },
    { id: 2, title: 'New 96% Match: Linear', time: '1h ago', unread: true },
    { id: 3, title: 'Resume ATS score updated', time: '1d ago', unread: false }
  ];

  return (
    <nav className="bg-white border-b border-slate-200/80 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-sm shadow-indigo-200 group-hover:bg-indigo-700 transition-colors">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-bold text-lg tracking-tight text-slate-900">CareerIQ</span>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200 px-1.5 py-0.5 rounded">
                  AI
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.path);
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                      active
                        ? 'bg-slate-100 text-indigo-700 font-semibold shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${active ? 'text-indigo-600' : 'text-slate-400'}`} />
                    {link.name}
                    {link.badge && (
                      <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                        active ? 'bg-indigo-600 text-white' : 'bg-indigo-100 text-indigo-700'
                      }`}>
                        {link.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Right Action Icons & User Dropdown */}
          <div className="flex items-center gap-3">
            {/* Notifications Button */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg relative transition-colors"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-600 rounded-full ring-2 ring-white"></span>
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-popover border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95">
                  <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-900">Notifications</span>
                    <span className="text-[11px] text-indigo-600 font-medium">Sample alerts</span>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {sampleNotifications.map((notif) => (
                      <div key={notif.id} className="px-4 py-2.5 hover:bg-slate-50 text-xs flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <p className="font-medium text-slate-800">{notif.title}</p>
                          <p className="text-[11px] text-slate-400">{notif.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="px-4 pt-2 border-t border-slate-100 text-center">
                    <button
                      onClick={() => setShowNotifications(false)}
                      className="text-[11px] text-indigo-600 font-medium hover:underline"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* All Pages Hub Button */}
            <Link
              to="/portal"
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                isActive('/portal')
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-indigo-50/80 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
              }`}
              title="Open Master Directory of all 11 working pages"
            >
              <Grid className="w-3.5 h-3.5" />
              <span>All 11 Pages</span>
            </Link>

            {/* Quick Role Switcher (Desktop) */}
            <div className="hidden sm:flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200/80 text-xs">
              <button
                onClick={() => switchRole('candidate')}
                className={`px-2 py-1 rounded font-medium transition-all ${
                  currentRole === 'candidate'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Candidate
              </button>
              <button
                onClick={() => switchRole('recruiter')}
                className={`px-2 py-1 rounded font-medium transition-all ${
                  currentRole === 'recruiter'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Recruiter
              </button>
              <button
                onClick={() => switchRole('admin')}
                className={`px-2 py-1 rounded font-medium transition-all ${
                  currentRole === 'admin'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Admin
              </button>
            </div>

            {/* User Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-8 h-8 rounded-full object-cover ring-2 ring-indigo-100"
                />
                <div className="hidden md:block text-left">
                  <div className="text-xs font-semibold text-slate-900 leading-tight">{user.name}</div>
                  <div className="text-[10px] text-slate-500 capitalize">{currentRole}</div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-popover border border-slate-200 py-1.5 z-50">
                  <div className="px-4 py-2 border-b border-slate-100">
                    <p className="text-xs font-semibold text-slate-900">{user.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                    <span className="inline-block mt-1 text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100">
                      {currentRole} Role
                    </span>
                  </div>

                  <div className="py-1">
                    <Link
                      to={currentRole === 'candidate' ? '/dashboard' : currentRole === 'recruiter' ? '/recruiter-dashboard' : '/admin-dashboard'}
                      onClick={() => setUserDropdownOpen(false)}
                      className="block px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 font-medium"
                    >
                      Dashboard Overview
                    </Link>
                    <Link
                      to="/resume-analyzer"
                      onClick={() => setUserDropdownOpen(false)}
                      className="block px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 font-medium"
                    >
                      Resume Analyzer
                    </Link>
                    <Link
                      to="/login"
                      onClick={() => setUserDropdownOpen(false)}
                      className="block px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 font-medium"
                    >
                      Switch / Re-login
                    </Link>
                  </div>

                  <div className="border-t border-slate-100 pt-1">
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        navigate('/login');
                        addToast('Logged out of demo session', 'info');
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 font-medium flex items-center gap-1.5"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Menu Toggle Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation (320px - 430px safe, no horizontal overflow) */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-3 animate-in slide-in-from-top-2">
          {/* Role selector in mobile */}
          <div className="p-2 bg-slate-50 rounded-lg border border-slate-200">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1.5">
              Active Role Persona
            </span>
            <div className="grid grid-cols-3 gap-1">
              {['candidate', 'recruiter', 'admin'].map((role) => (
                <button
                  key={role}
                  onClick={() => {
                    switchRole(role);
                    setMobileMenuOpen(false);
                  }}
                  className={`py-1.5 text-xs rounded font-medium capitalize text-center ${
                    currentRole === role
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white text-slate-700 border border-slate-200'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-2 block">
              Pages ({currentRole})
            </span>
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg ${
                    active
                      ? 'bg-indigo-50 text-indigo-700 font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${active ? 'text-indigo-600' : 'text-slate-400'}`} />
                    <span>{link.name}</span>
                  </div>
                  {link.badge && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-700">
                      {link.badge}
                    </span>
                  )}
                </Link>
              );
            })}
            <Link
              to="/portal"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 text-sm font-semibold text-indigo-700 bg-indigo-50/70 hover:bg-indigo-100 rounded-lg"
            >
              <Grid className="w-4 h-4 text-indigo-600" />
              <span>All 11 Working Pages Hub</span>
            </Link>
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg"
            >
              <Sparkles className="w-4 h-4 text-slate-400" />
              <span>Public Landing Page</span>
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
};
