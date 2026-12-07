import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import careerIqLogo from '../assets/careeriq-logo.jpg';
import {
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
  LayoutGrid,
  Home,
  LogIn,
  Search,
  Bot,
  Sparkles,
  ArrowRight,
  Kanban,
  Sun,
  Moon,
  Monitor,
  Check,
} from 'lucide-react';

export const Navbar = () => {
  const {
    currentRole,
    switchRole,
    user,
    jobs,
    isLoadingJobs,
    jobsError,
    refreshJobs,
    addToast,
    isAuthenticated,
    canUseLiveApi,
    logout,
  } = useApp();
  const { themeMode, setThemeMode } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showChatbot, setShowChatbot] = useState(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);

  const headerRef = useRef(null);
  const searchInputRef = useRef(null);

  const isActive = (path) =>
    location.pathname === path || (path === '/career-roadmap' && location.pathname === '/roadmap');

  const candidateLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Resume Analyzer', path: '/resume-analyzer', icon: FileText },
    { name: 'Job Matching', path: '/jobs', icon: Briefcase },
    { name: 'Applications', path: '/applications', icon: Kanban },
    { name: 'Interview Prep', path: '/interview-prep', icon: MessageSquare },
    { name: 'Roadmap', path: '/career-roadmap', icon: Compass },
  ];

  const recruiterLinks = [
    { name: 'Recruiter Hub', path: '/recruiter-dashboard', icon: LayoutDashboard },
    { name: 'Talent Directory', path: '/candidate-search', icon: Users },
    { name: 'Jobs', path: '/jobs', icon: Briefcase },
  ];

  const adminLinks = [
    { name: 'Admin Operations', path: '/admin-dashboard', icon: ShieldCheck },
    { name: 'Recruiter Portal', path: '/recruiter-dashboard', icon: Users },
    { name: 'Candidate Portal', path: '/dashboard', icon: LayoutDashboard },
  ];

  const navLinks =
    currentRole === 'candidate'
      ? candidateLinks
      : currentRole === 'recruiter'
        ? recruiterLinks
        : adminLinks;

  const roleDashboardPath =
    currentRole === 'candidate'
      ? '/dashboard'
      : currentRole === 'recruiter'
        ? '/recruiter-dashboard'
        : '/admin-dashboard';

  const sampleNotifications = [
    { id: 1, title: 'Interview Scheduled', time: '10m ago' },
    { id: 2, title: 'New 96% Match: Linear', time: '1h ago' },
    { id: 3, title: 'Resume ATS score updated', time: '1d ago' },
  ];

  useEffect(() => {
    setSidebarOpen(false);
    setUserDropdownOpen(false);
    setShowNotifications(false);
    setShowSearch(false);
    setShowChatbot(false);
    setShowThemeMenu(false);
  }, [location.pathname]);

  useEffect(() => {
    if (showSearch && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [showSearch]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setUserDropdownOpen(false);
        setShowNotifications(false);
        setShowSearch(false);
        setShowChatbot(false);
        setShowThemeMenu(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setUserDropdownOpen(false);
        setShowNotifications(false);
        setShowSearch(false);
        setShowChatbot(false);
        setShowThemeMenu(false);
        setSidebarOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const matchingPages = navLinks.filter((link) =>
    link.name.toLowerCase().includes(normalizedQuery)
  );
  const matchingJobs = (jobs || [])
    .filter((job) => {
      if (!normalizedQuery) return true;
      const skills = [...(job.requiredSkills || []), ...(job.tags || [])];
      return (
        String(job.title || '').toLowerCase().includes(normalizedQuery) ||
        String(job.company || '').toLowerCase().includes(normalizedQuery) ||
        String(job.location || '').toLowerCase().includes(normalizedQuery) ||
        skills.some((t) => String(t).toLowerCase().includes(normalizedQuery))
      );
    })
    .slice(0, 4);

  const handleSignOut = () => {
    setUserDropdownOpen(false);
    setSidebarOpen(false);
    const wasAuthenticated = isAuthenticated;
    logout();
    navigate('/login');
    addToast(
      wasAuthenticated ? 'Signed out successfully' : 'Logged out of demo session',
      'info'
    );
  };

  const themeOptions = [
    {
      id: 'default',
      label: 'Default',
      description: 'Signature CareerIQ indigo theme',
      icon: Sparkles,
    },
    {
      id: 'light',
      label: 'Light',
      description: 'Clean neutral daylight theme',
      icon: Sun,
    },
    {
      id: 'dark',
      label: 'Dark',
      description: 'Deep navy Linear dark theme',
      icon: Moon,
    },
  ];

  const activeThemeOption =
    themeOptions.find((opt) => opt.id === themeMode) || themeOptions[0];
  const ActiveThemeIcon = activeThemeOption.icon;

  return (
    <>
      <header
        ref={headerRef}
        className="bg-white/90 dark:bg-[#070B14]/85 backdrop-blur-md border-b border-slate-200 dark:border-white/[0.08] sticky top-0 z-40 transition-colors"
      >
        <nav aria-label="Main Navigation" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            {/* Far Left: Drawer Trigger + CareerIQ Brand + Inline Desktop Nav */}
            <div className="flex items-center flex-1 min-w-0 gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => {
                  setSidebarOpen((prev) => !prev);
                  setShowSearch(false);
                  setShowChatbot(false);
                  setShowNotifications(false);
                  setUserDropdownOpen(false);
                  setShowThemeMenu(false);
                }}
                className="p-2 -ml-1.5 rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors shrink-0"
                aria-label="Open navigation sidebar"
                aria-expanded={sidebarOpen}
                title="Navigation Menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              <Link
                to="/"
                className="flex items-center gap-2.5 shrink-0 focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-xl py-1 pr-1"
              >
                <div className="bg-white rounded-lg p-0.5 ring-1 ring-slate-200 dark:ring-white/20 shadow-subtle shrink-0">
                  <img
                    src={careerIqLogo}
                    alt="CareerIQ"
                    className="h-8 sm:h-9 w-auto object-contain rounded-md"
                  />
                </div>
                <span className="font-display font-bold text-base sm:text-lg tracking-tight text-slate-900 dark:text-white">
                  Career<span className="text-indigo-600 dark:text-indigo-400">IQ</span>
                </span>
              </Link>

              {/* Inline Desktop Nav */}
              <div className="hidden xl:flex items-center gap-1 ml-2 pl-3 border-l border-slate-200 dark:border-slate-800 min-w-0 overflow-hidden">
                {navLinks.slice(0, 4).map((link) => {
                  const active = isActive(link.path);
                  return (
                    <Link
                      key={link.path}
                      to={link.path}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-indigo-50 text-indigo-700 font-semibold border border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/25'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/[0.05]'
                      }`}
                    >
                      {link.name}
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Search Popover */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowSearch((prev) => !prev);
                    setShowChatbot(false);
                    setShowNotifications(false);
                    setUserDropdownOpen(false);
                    setShowThemeMenu(false);
                  }}
                  className={`inline-flex items-center justify-center h-9 w-9 2xl:w-auto 2xl:px-3 gap-1.5 rounded-xl border text-xs font-medium transition-colors ${
                    showSearch
                      ? 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/35'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 dark:bg-[#0F1629] dark:text-slate-300 dark:border-slate-800 dark:hover:text-white dark:hover:border-slate-700'
                  }`}
                  aria-label="Search CareerIQ"
                  aria-expanded={showSearch}
                  title="Search jobs and pages"
                >
                  <Search className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden 2xl:inline">Search</span>
                </button>

                {showSearch && (
                  <div className="fixed inset-x-3 top-20 sm:top-auto sm:inset-x-auto sm:absolute sm:right-0 sm:mt-2 w-auto sm:w-96 bg-white dark:bg-[#0F1629] rounded-2xl border border-slate-200 dark:border-slate-700/80 shadow-popover p-3.5 z-50 space-y-3">
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        ref={searchInputRef}
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search jobs, companies, skills, or pages..."
                        className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-[#090D18] border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-indigo-500"
                      />
                    </div>

                    <div className="max-h-72 overflow-y-auto space-y-3">
                      {matchingPages.length > 0 && (
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-2 mb-1">
                            Pages
                          </p>
                          <div className="space-y-0.5">
                            {matchingPages.map((page) => (
                              <button
                                key={page.path}
                                type="button"
                                onClick={() => {
                                  setShowSearch(false);
                                  setSearchQuery('');
                                  navigate(page.path);
                                }}
                                className="w-full text-left px-2.5 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-500/15 hover:text-indigo-700 dark:hover:text-indigo-200 flex items-center justify-between transition-colors"
                              >
                                <span>{page.name}</span>
                                <ArrowRight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {canUseLiveApi && isLoadingJobs && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 px-2 py-2">
                          Loading roles...
                        </p>
                      )}

                      {canUseLiveApi && !isLoadingJobs && jobsError && (
                        <div className="px-2.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-[11px] text-rose-700 dark:text-rose-300 flex items-center justify-between gap-2">
                          <span className="truncate">{jobsError}</span>
                          <button
                            type="button"
                            onClick={() => refreshJobs()}
                            className="font-semibold underline shrink-0"
                          >
                            Retry
                          </button>
                        </div>
                      )}

                      {matchingJobs.length > 0 && (
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-2 mb-1">
                            {canUseLiveApi ? 'Curated Roles' : 'Sample Roles (Preview)'}
                          </p>
                          <div className="space-y-0.5">
                            {matchingJobs.map((job) => (
                              <button
                                key={job.id}
                                type="button"
                                onClick={() => {
                                  setShowSearch(false);
                                  setSearchQuery('');
                                  navigate(`/jobs?selected=${job.id}`);
                                }}
                                className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-500/15 flex items-center justify-between gap-2 transition-colors"
                              >
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                                    {job.title}
                                  </p>
                                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                    {job.company} &middot; {job.location}
                                  </p>
                                </div>
                                <span className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/15 px-2 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-500/30 shrink-0">
                                  {job.matchScore != null
                                    ? `${job.matchScore}%`
                                    : job.experienceLevel || 'Open'}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {matchingPages.length === 0 &&
                        matchingJobs.length === 0 &&
                        !isLoadingJobs && (
                          <p className="text-xs text-slate-500 text-center py-4">
                            No matching pages or jobs found for &ldquo;{searchQuery}&rdquo;.
                          </p>
                        )}
                    </div>
                  </div>
                )}
              </div>

              {/* AI Quick Jump */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowChatbot((prev) => !prev);
                    setShowSearch(false);
                    setShowNotifications(false);
                    setUserDropdownOpen(false);
                    setShowThemeMenu(false);
                  }}
                  className={`inline-flex items-center justify-center h-9 px-2.5 gap-1.5 rounded-xl border text-xs font-semibold whitespace-nowrap transition-colors ${
                    showChatbot
                      ? 'bg-indigo-600 text-white border-indigo-500'
                      : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30 dark:hover:bg-indigo-500/25'
                  }`}
                  aria-label="AI Career Assistant"
                  aria-expanded={showChatbot}
                  title="AI Quick Jump"
                >
                  <Bot className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline">AI Jump</span>
                </button>

                {showChatbot && (
                  <div className="fixed inset-x-3 top-20 sm:top-auto sm:inset-x-auto sm:absolute sm:right-0 sm:mt-2 w-auto sm:w-80 bg-white dark:bg-[#0F1629] rounded-2xl border border-slate-200 dark:border-slate-700/80 shadow-popover overflow-hidden z-50">
                    <div className="px-4 py-3 bg-indigo-50 dark:bg-indigo-950/50 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
                          <Sparkles className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900 dark:text-white">
                            CareerIQ AI Shortcuts
                          </p>
                          <p className="text-[11px] text-indigo-700 dark:text-indigo-300 font-medium">
                            Launch Gemini workflows
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowChatbot(false)}
                        className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg"
                        aria-label="Close AI assistant preview"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="p-4 space-y-3">
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        Free-form chat is not connected yet—launch our live Gemini-powered workspaces:
                      </p>

                      <div className="space-y-1.5">
                        <Link
                          to="/resume-analyzer"
                          onClick={() => setShowChatbot(false)}
                          className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#090D18] hover:bg-indigo-50 dark:hover:bg-indigo-500/15 text-xs font-medium text-slate-800 dark:text-slate-200 hover:text-indigo-700 dark:hover:text-indigo-200 border border-slate-200 dark:border-slate-800 transition-colors"
                        >
                          <span>Check Resume ATS Score</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                        <Link
                          to="/jobs"
                          onClick={() => setShowChatbot(false)}
                          className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#090D18] hover:bg-indigo-50 dark:hover:bg-indigo-500/15 text-xs font-medium text-slate-800 dark:text-slate-200 hover:text-indigo-700 dark:hover:text-indigo-200 border border-slate-200 dark:border-slate-800 transition-colors"
                        >
                          <span>Run AI Job Matching</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                        <Link
                          to="/interview-prep"
                          onClick={() => setShowChatbot(false)}
                          className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#090D18] hover:bg-indigo-50 dark:hover:bg-indigo-500/15 text-xs font-medium text-slate-800 dark:text-slate-200 hover:text-indigo-700 dark:hover:text-indigo-200 border border-slate-200 dark:border-slate-800 transition-colors"
                        >
                          <span>Evaluate Interview Answer</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>

                      <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                        <input
                          type="text"
                          disabled
                          placeholder="Conversational AI chat planned for future release"
                          className="w-full px-3 py-2 text-[11px] bg-slate-50 dark:bg-[#090D18] text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-800 rounded-xl cursor-not-allowed"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Compact Role Selector */}
              <div className="hidden md:flex items-center">
                <label htmlFor="navbar-role-select" className="sr-only">
                  Active Role
                </label>
                <select
                  id="navbar-role-select"
                  value={currentRole}
                  disabled={isAuthenticated}
                  onChange={(e) => switchRole(e.target.value)}
                  className={`h-9 max-w-[148px] text-xs font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-[#0F1629] border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 ${
                    isAuthenticated
                      ? 'opacity-75 cursor-not-allowed'
                      : 'hover:border-slate-300 dark:hover:border-slate-700 focus:border-indigo-500 cursor-pointer'
                  }`}
                  title={
                    isAuthenticated
                      ? 'Role locked to your signed-in account. Sign out to preview other personas.'
                      : 'Switch active demo persona'
                  }
                >
                  <option value="candidate">
                    {isAuthenticated ? 'Candidate (Verified)' : 'Candidate View'}
                  </option>
                  <option value="recruiter">
                    {isAuthenticated ? 'Recruiter (Verified)' : 'Recruiter View'}
                  </option>
                  <option value="admin">Admin View</option>
                </select>
              </div>

              {/* Theme Selector (Default / Light / Dark) */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowThemeMenu((prev) => !prev);
                    setShowSearch(false);
                    setShowChatbot(false);
                    setShowNotifications(false);
                    setUserDropdownOpen(false);
                  }}
                  className={`inline-flex items-center justify-center h-9 px-2.5 gap-1.5 rounded-xl border text-xs font-medium transition-colors ${
                    showThemeMenu
                      ? 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/35'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 dark:bg-[#0F1629] dark:text-slate-300 dark:border-slate-800 dark:hover:text-white dark:hover:border-slate-700'
                  }`}
                  aria-label="Theme mode selector"
                  aria-expanded={showThemeMenu}
                  title={`Theme: ${activeThemeOption.label}`}
                >
                  <ActiveThemeIcon className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden 2xl:inline">{activeThemeOption.label}</span>
                  <ChevronDown className="w-3 h-3 opacity-70 hidden sm:block" />
                </button>

                {showThemeMenu && (
                  <div className="fixed inset-x-3 top-20 sm:top-auto sm:inset-x-auto sm:absolute sm:right-0 sm:mt-2 w-auto sm:w-64 bg-white dark:bg-[#0F1629] rounded-2xl border border-slate-200 dark:border-slate-700/80 shadow-popover p-1.5 z-50">
                    <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      Appearance
                    </div>
                    <div className="space-y-0.5">
                      {themeOptions.map((option) => {
                        const Icon = option.icon;
                        const selected = themeMode === option.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => {
                              setThemeMode(option.id);
                              setShowThemeMenu(false);
                            }}
                            className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between gap-2.5 transition-colors ${
                              selected
                                ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200'
                                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05]'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <Icon
                                className={`w-4 h-4 shrink-0 ${
                                  selected
                                    ? 'text-indigo-600 dark:text-indigo-400'
                                    : 'text-slate-400 dark:text-slate-500'
                                }`}
                              />
                              <div className="min-w-0">
                                <p className="text-xs font-semibold leading-tight">{option.label}</p>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                  {option.description}
                                </p>
                              </div>
                            </div>
                            {selected && (
                              <Check className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Directory Link */}
              <Link
                to="/portal"
                className={`hidden sm:inline-flex items-center justify-center h-9 w-9 rounded-xl border transition-colors ${
                  isActive('/portal')
                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/35'
                    : 'bg-white text-slate-500 border-slate-200 hover:text-slate-900 hover:bg-slate-50 dark:bg-[#0F1629] dark:text-slate-400 dark:border-slate-800 dark:hover:text-white dark:hover:border-slate-700'
                }`}
                title="All Modules Directory"
                aria-label="All Modules Directory"
              >
                <LayoutGrid className="w-4 h-4" />
              </Link>

              {/* Notifications */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowNotifications((prev) => !prev);
                    setShowSearch(false);
                    setShowChatbot(false);
                    setUserDropdownOpen(false);
                    setShowThemeMenu(false);
                  }}
                  className="inline-flex items-center justify-center h-9 w-9 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] rounded-xl relative transition-colors"
                  title="Notifications"
                  aria-label="Notifications"
                  aria-expanded={showNotifications}
                >
                  <Bell className="w-4 h-4" />
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-500 rounded-full" />
                </button>

                {showNotifications && (
                  <div className="fixed inset-x-3 top-20 sm:top-auto sm:inset-x-auto sm:absolute sm:right-0 sm:mt-2 w-auto sm:w-72 bg-white dark:bg-[#0F1629] rounded-2xl border border-slate-200 dark:border-slate-700/80 shadow-popover py-2 z-50">
                    <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-900 dark:text-white">
                        Notifications
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        Sample alerts
                      </span>
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {sampleNotifications.map((notif) => (
                        <div
                          key={notif.id}
                          className="px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-white/[0.04] text-xs flex items-start gap-2.5"
                        >
                          <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-slate-800 dark:text-slate-200 truncate">
                              {notif.title}
                            </p>
                            <p className="text-[11px] text-slate-500">{notif.time}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="px-4 pt-2 border-t border-slate-200 dark:border-slate-800 text-center">
                      <button
                        type="button"
                        onClick={() => setShowNotifications(false)}
                        className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Account Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setUserDropdownOpen((prev) => !prev);
                    setShowNotifications(false);
                    setShowSearch(false);
                    setShowChatbot(false);
                    setShowThemeMenu(false);
                  }}
                  className="flex items-center gap-2 h-9 px-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
                  aria-expanded={userDropdownOpen}
                  aria-label="Account menu"
                >
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-7 h-7 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                  />
                  <div className="hidden md:block text-left max-w-[104px]">
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-tight truncate">
                      {user.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 capitalize leading-tight truncate">
                      {currentRole}
                    </div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block shrink-0" />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-white dark:bg-[#0F1629] rounded-2xl border border-slate-200 dark:border-slate-700/80 shadow-popover py-1.5 z-50">
                    <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {user.name}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {user.email}
                      </p>
                      <div className="flex items-center gap-1.5 mt-2">
                        <span className="text-[10px] uppercase font-semibold tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 border dark:border-indigo-500/30">
                          {currentRole}
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                            isAuthenticated
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
                              : 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30'
                          }`}
                        >
                          {isAuthenticated ? 'Signed In' : 'No-Login Mode'}
                        </span>
                      </div>
                    </div>

                    <div className="py-1">
                      <Link
                        to={roleDashboardPath}
                        onClick={() => setUserDropdownOpen(false)}
                        className="block px-4 py-2 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/[0.05] hover:text-slate-900 dark:hover:text-white font-medium"
                      >
                        Dashboard Overview
                      </Link>
                      <Link
                        to="/resume-analyzer"
                        onClick={() => setUserDropdownOpen(false)}
                        className="block px-4 py-2 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/[0.05] hover:text-slate-900 dark:hover:text-white font-medium"
                      >
                        Resume Analyzer
                      </Link>
                      <Link
                        to="/portal"
                        onClick={() => setUserDropdownOpen(false)}
                        className="block px-4 py-2 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/[0.05] hover:text-slate-900 dark:hover:text-white font-medium"
                      >
                        All Modules Directory
                      </Link>
                      <Link
                        to="/login"
                        onClick={() => setUserDropdownOpen(false)}
                        className="block px-4 py-2 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/[0.05] hover:text-slate-900 dark:hover:text-white font-medium"
                      >
                        Sign In / Switch Account
                      </Link>
                    </div>

                    <div className="border-t border-slate-200 dark:border-slate-800 pt-1">
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="w-full text-left px-4 py-2 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 font-semibold flex items-center gap-1.5"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </nav>
      </header>

      {/* Slide-Over Navigation Drawer */}
      <div
        aria-hidden={!sidebarOpen}
        className={`fixed inset-0 z-50 transition-opacity duration-200 ${
          sidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-slate-900/45 dark:bg-[#02050D]/70 backdrop-blur-[2px]"
        />

        <aside
          aria-label="Sidebar Navigation"
          className={`fixed top-0 left-0 h-full w-72 max-w-[85vw] bg-white dark:bg-[#0B101E] border-r border-slate-200 dark:border-slate-800 shadow-popover flex flex-col transform transition-transform duration-200 ease-out ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="h-16 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
            <Link
              to="/"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-2.5"
            >
              <div className="bg-white rounded-lg p-0.5 ring-1 ring-slate-200 dark:ring-white/20 shrink-0">
                <img
                  src={careerIqLogo}
                  alt="CareerIQ"
                  className="h-8 w-auto object-contain rounded-md"
                />
              </div>
              <span className="font-display font-bold text-base tracking-tight text-slate-900 dark:text-white">
                Career<span className="text-indigo-600 dark:text-indigo-400">IQ</span>
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
              aria-label="Close navigation sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-2 block mb-2">
                {isAuthenticated ? 'Account Role (Locked)' : 'View Mode'}
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {['candidate', 'recruiter', 'admin'].map((role) => (
                  <button
                    key={role}
                    type="button"
                    disabled={isAuthenticated && currentRole !== role}
                    onClick={() => switchRole(role)}
                    className={`py-1.5 text-xs rounded-xl font-semibold capitalize text-center border transition-colors ${
                      currentRole === role
                        ? 'bg-indigo-600 text-white border-indigo-500'
                        : isAuthenticated
                          ? 'bg-slate-50/50 text-slate-400 border-slate-200/70 dark:bg-[#0F1629]/50 dark:text-slate-600 dark:border-slate-800/70 cursor-not-allowed'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-[#0F1629] dark:text-slate-300 dark:border-slate-800 dark:hover:bg-slate-800'
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
              {isAuthenticated && (
                <p className="text-[10px] text-slate-500 dark:text-slate-400 px-2 mt-1.5">
                  Signed-in role is verified by JWT. Sign out to preview other personas.
                </p>
              )}
            </div>

            <div>
              <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-2 block mb-2">
                Theme Mode
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {themeOptions.map((opt) => {
                  const Icon = opt.icon;
                  const active = themeMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setThemeMode(opt.id)}
                      className={`py-1.5 px-2 text-xs rounded-xl font-semibold flex items-center justify-center gap-1 border transition-colors ${
                        active
                          ? 'bg-indigo-600 text-white border-indigo-500'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-[#0F1629] dark:text-slate-300 dark:border-slate-800 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-2 block mb-2">
                Workspace ({currentRole})
              </span>
              {navLinks.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.path);
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 text-sm rounded-xl transition-colors ${
                      active
                        ? 'bg-indigo-50 text-indigo-700 font-semibold border border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30'
                        : 'text-slate-700 dark:text-slate-300 font-medium hover:bg-slate-100 dark:hover:bg-white/[0.05] hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'
                      }`}
                    />
                    <span>{link.name}</span>
                  </Link>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-1">
              <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-2 block mb-2">
                General
              </span>
              <Link
                to="/portal"
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2 text-sm rounded-xl transition-colors ${
                  isActive('/portal')
                    ? 'bg-indigo-50 text-indigo-700 font-semibold border border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30'
                    : 'text-slate-700 dark:text-slate-300 font-medium hover:bg-slate-100 dark:hover:bg-white/[0.05]'
                }`}
              >
                <LayoutGrid
                  className={`w-4 h-4 shrink-0 ${
                    isActive('/portal')
                      ? 'text-indigo-600 dark:text-indigo-400'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                />
                <span>All Modules Directory</span>
              </Link>
              <Link
                to="/"
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2 text-sm rounded-xl transition-colors ${
                  isActive('/')
                    ? 'bg-indigo-50 text-indigo-700 font-semibold border border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30'
                    : 'text-slate-700 dark:text-slate-300 font-medium hover:bg-slate-100 dark:hover:bg-white/[0.05]'
                }`}
              >
                <Home
                  className={`w-4 h-4 shrink-0 ${
                    isActive('/')
                      ? 'text-indigo-600 dark:text-indigo-400'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                />
                <span>Landing Page</span>
              </Link>
              <Link
                to="/login"
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05] rounded-xl transition-colors"
              >
                <LogIn className="w-4 h-4 shrink-0 text-slate-400 dark:text-slate-500" />
                <span>Sign In / Register</span>
              </Link>
            </div>
          </div>

          <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090D18] flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={user.avatar}
                alt={user.name}
                className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                  {user.name}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 capitalize truncate">
                  {currentRole}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              className="p-2 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors shrink-0"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </aside>
      </div>
    </>
  );
};
