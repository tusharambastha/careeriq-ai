import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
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
  LogIn
} from 'lucide-react';

export const Navbar = () => {
  const { currentRole, switchRole, user, addToast } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const navRef = useRef(null);

  const isActive = (path) => location.pathname === path;

  const candidateLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Resume Analyzer', path: '/resume-analyzer', icon: FileText },
    { name: 'Job Matching', path: '/jobs', icon: Briefcase },
    { name: 'Applications', path: '/applications', icon: Compass },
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
    { id: 3, title: 'Resume ATS score updated', time: '1d ago' }
  ];

  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
    setShowNotifications(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setUserDropdownOpen(false);
        setShowNotifications(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setUserDropdownOpen(false);
        setShowNotifications(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSignOut = () => {
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
    navigate('/login');
    addToast('Logged out of demo session', 'info');
  };

  return (
    <header ref={navRef} className="bg-white border-b border-slate-200 sticky top-0 z-40">
      <nav aria-label="Main Navigation" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Left: Brand + Primary Links */}
          <div className="flex items-center gap-6 min-w-0">
            <Link
              to="/"
              className="flex items-center gap-2.5 shrink-0 focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md"
            >
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
                CI
              </div>
              <span className="font-semibold text-base tracking-tight text-slate-900">
                CareerIQ
              </span>
            </Link>

            {/* Desktop Role Navigation */}
            <div className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.path);
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[13px] rounded-md whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-blue-50 text-blue-700 font-semibold'
                        : 'text-slate-700 font-medium hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? 'text-blue-600' : 'text-slate-400'
                      }`}
                    />
                    <span>{link.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Right: Utilities, Role Switcher, Profile */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Compact Role Selector (Desktop) */}
            <div className="hidden md:flex items-center">
              <label htmlFor="navbar-role-select" className="sr-only">
                Active Role
              </label>
              <select
                id="navbar-role-select"
                value={currentRole}
                onChange={(e) => switchRole(e.target.value)}
                className="text-xs font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1.5 hover:border-slate-300 focus:border-blue-600 cursor-pointer"
                title="Switch active role view"
              >
                <option value="candidate">Candidate View</option>
                <option value="recruiter">Recruiter View</option>
                <option value="admin">Admin View</option>
              </select>
            </div>

            {/* Directory Link (Desktop) */}
            <Link
              to="/portal"
              className={`hidden sm:inline-flex items-center justify-center p-2 rounded-md border transition-colors ${
                isActive('/portal')
                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                  : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900 hover:bg-slate-50'
              }`}
              title="All Pages Directory"
              aria-label="All Pages Directory"
            >
              <LayoutGrid className="w-4 h-4" />
            </Link>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowNotifications((prev) => !prev);
                  setUserDropdownOpen(false);
                }}
                className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md relative transition-colors"
                title="Notifications"
                aria-label="Notifications"
                aria-expanded={showNotifications}
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-600 rounded-full" />
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-lg border border-slate-200 shadow-sm py-2 z-50">
                  <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-900">Notifications</span>
                    <span className="text-[11px] text-slate-500">Sample alerts</span>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {sampleNotifications.map((notif) => (
                      <div
                        key={notif.id}
                        className="px-4 py-2.5 hover:bg-slate-50 text-xs flex items-start gap-2.5"
                      >
                        <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-slate-900 truncate">{notif.title}</p>
                          <p className="text-[11px] text-slate-500">{notif.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="px-4 pt-2 border-t border-slate-100 text-center">
                    <button
                      type="button"
                      onClick={() => setShowNotifications(false)}
                      className="text-xs text-blue-600 font-medium hover:underline"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setUserDropdownOpen((prev) => !prev);
                  setShowNotifications(false);
                }}
                className="flex items-center gap-2 p-1 rounded-md hover:bg-slate-100 transition-colors"
                aria-expanded={userDropdownOpen}
                aria-label="Account menu"
              >
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-8 h-8 rounded-full object-cover border border-slate-200"
                />
                <div className="hidden xl:block text-left">
                  <div className="text-xs font-semibold text-slate-900 leading-tight">
                    {user.name}
                  </div>
                  <div className="text-[11px] text-slate-500 capitalize leading-tight">
                    {currentRole}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500 hidden sm:block" />
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg border border-slate-200 shadow-sm py-1.5 z-50">
                  <div className="px-4 py-2.5 border-b border-slate-100">
                    <p className="text-xs font-semibold text-slate-900 truncate">{user.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                    <span className="inline-block mt-1.5 text-[10px] uppercase font-semibold tracking-wider px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                      {currentRole}
                    </span>
                  </div>

                  <div className="py-1">
                    <Link
                      to={roleDashboardPath}
                      onClick={() => setUserDropdownOpen(false)}
                      className="block px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium"
                    >
                      Dashboard Overview
                    </Link>
                    <Link
                      to="/resume-analyzer"
                      onClick={() => setUserDropdownOpen(false)}
                      className="block px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium"
                    >
                      Resume Analyzer
                    </Link>
                    <Link
                      to="/portal"
                      onClick={() => setUserDropdownOpen(false)}
                      className="block px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium"
                    >
                      All Pages Directory
                    </Link>
                    <Link
                      to="/login"
                      onClick={() => setUserDropdownOpen(false)}
                      className="block px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium"
                    >
                      Sign In / Switch Account
                    </Link>
                  </div>

                  <div className="border-t border-slate-100 pt-1">
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 font-medium flex items-center gap-1.5"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen((prev) => !prev);
                setUserDropdownOpen(false);
                setShowNotifications(false);
              }}
              className="lg:hidden p-2 rounded-md text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-5 space-y-4">
          {/* Mobile Role Switcher */}
          <div>
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1.5">
              Switch View Role
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {['candidate', 'recruiter', 'admin'].map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => {
                    switchRole(role);
                    setMobileMenuOpen(false);
                  }}
                  className={`py-1.5 text-xs rounded-md font-medium capitalize text-center border transition-colors ${
                    currentRole === role
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {/* Mobile Primary Links */}
          <div className="space-y-1">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider px-2 block mb-1">
              Navigation ({currentRole})
            </span>
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 text-sm rounded-md transition-colors ${
                    active
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : 'text-slate-700 font-medium hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? 'text-blue-600' : 'text-slate-400'
                    }`}
                  />
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </div>

          {/* Mobile Secondary & Auth Links */}
          <div className="pt-2 border-t border-slate-100 space-y-1">
            <Link
              to="/portal"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-2.5 px-3 py-2 text-sm rounded-md transition-colors ${
                isActive('/portal')
                  ? 'bg-blue-50 text-blue-700 font-semibold'
                  : 'text-slate-700 font-medium hover:bg-slate-100'
              }`}
            >
              <LayoutGrid
                className={`w-4 h-4 shrink-0 ${
                  isActive('/portal') ? 'text-blue-600' : 'text-slate-400'
                }`}
              />
              <span>All Pages Directory</span>
            </Link>
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-2.5 px-3 py-2 text-sm rounded-md transition-colors ${
                isActive('/')
                  ? 'bg-blue-50 text-blue-700 font-semibold'
                  : 'text-slate-700 font-medium hover:bg-slate-100'
              }`}
            >
              <Home
                className={`w-4 h-4 shrink-0 ${
                  isActive('/') ? 'text-blue-600' : 'text-slate-400'
                }`}
              />
              <span>Landing Page</span>
            </Link>
            <Link
              to="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-md transition-colors"
            >
              <LogIn className="w-4 h-4 shrink-0 text-slate-400" />
              <span>Sign In / Register</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
