import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  Lock,
  Mail,
  User,
  Building,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff
} from 'lucide-react';

export const AuthPage = () => {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const initialIsSignUp =
    location.pathname === '/register' || searchParams.get('mode') === 'signup';

  const [isSignUp, setIsSignUp] = useState(initialIsSignUp);
  const [selectedRole, setSelectedRole] = useState('candidate');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [company, setCompany] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const { switchRole, addToast } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    const shouldBeSignUp =
      location.pathname === '/register' || searchParams.get('mode') === 'signup';
    setIsSignUp(shouldBeSignUp);
    setFormError('');
  }, [location.pathname, searchParams]);

  // Quick autofill buttons for immediate demo testing
  const autofillDemoUser = (role) => {
    setSelectedRole(role);
    setFormError('');
    if (role === 'candidate') {
      setEmail('alex.chen@example.com');
      setPassword('demoSecure2026!');
      setFullName('Alex Chen');
    } else if (role === 'recruiter') {
      setEmail('s.jenkins@apexscale.demo');
      setPassword('recruiterApex2026!');
      setFullName('Sarah Jenkins');
      setCompany('Apex Scale Partners');
    } else {
      setEmail('admin@careeriq.demo');
      setPassword('adminMasterPass2026!');
      setFullName('Devlin Marcus');
    }
  };

  const handleModeSwitch = (signUpMode) => {
    setIsSignUp(signUpMode);
    setFormError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    if (!email.trim() || !password || (isSignUp && !fullName.trim())) {
      setFormError('Please fill in all required fields.');
      return;
    }

    if (password.length < 6) {
      setFormError('Password must contain at least 6 characters.');
      return;
    }

    setIsLoading(true);

    // Simulate authentication delay
    setTimeout(() => {
      setIsLoading(false);
      switchRole(selectedRole);

      if (isSignUp) {
        addToast(`Account created successfully as ${selectedRole.toUpperCase()}!`, 'success');
      } else {
        addToast(`Signed in successfully as ${selectedRole.toUpperCase()}.`, 'success');
      }

      if (selectedRole === 'candidate') {
        navigate('/dashboard');
      } else if (selectedRole === 'recruiter') {
        navigate('/recruiter-dashboard');
      } else {
        navigate('/admin-dashboard');
      }
    }, 1000);
  };

  const platformHighlights = [
    'Review resume ATS formatting and keyword suggestions (simulated)',
    'Filter matched job opportunities and track application stages',
    'Follow career roadmap milestones and practice STAR interview prompts',
    'Compare candidates side by side in the Recruiter workspace'
  ];

  return (
    <div className="min-h-[calc(100vh-110px)] bg-slate-50 py-10 sm:py-14 px-4 sm:px-6 lg:px-8 flex items-center">
      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: CareerIQ Overview */}
        <div className="lg:col-span-5 space-y-5 lg:pt-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
              CI
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">CareerIQ</span>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 leading-snug">
              {isSignUp
                ? 'Create your demo workspace account'
                : 'Sign in to your CareerIQ workspace'}
            </h1>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Access candidate preparation tools, recruiter candidate search, or platform administration using sample demonstration profiles.
            </p>
          </div>

          <ul className="space-y-2.5 text-xs text-slate-700 pt-1">
            {platformHighlights.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="p-3.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-600 leading-relaxed">
            <strong className="text-slate-900 block mb-0.5">Demonstration Mode</strong>
            Authentication is simulated locally in your browser. No real credentials or personal data are stored or transmitted.
          </div>

          <div className="flex items-center gap-4 text-xs">
            <Link to="/" className="text-blue-600 hover:underline font-medium">
              Back to Home
            </Link>
            <span className="text-slate-300">·</span>
            <Link to="/portal" className="text-slate-600 hover:text-slate-900 font-medium">
              All Demo Pages
            </Link>
          </div>
        </div>

        {/* Right Column: Authentication Card */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6">
          {/* Active Mode Tabs */}
          <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
            <button
              type="button"
              onClick={() => handleModeSwitch(false)}
              className={`py-2 rounded-md font-semibold transition-colors ${
                !isSignUp
                  ? 'bg-white text-blue-700'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch(true)}
              className={`py-2 rounded-md font-semibold transition-colors ${
                isSignUp
                  ? 'bg-white text-blue-700'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* 1-Click Demo Profiles */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs space-y-2">
            <span className="font-semibold text-slate-800 block">
              Quick Demo Autofill (Sample Profiles)
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => autofillDemoUser('candidate')}
                className={`p-2 rounded-md text-left border transition-colors ${
                  selectedRole === 'candidate' && email.includes('alex')
                    ? 'bg-blue-50 border-blue-600 text-blue-900'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                <div className="text-[11px] font-semibold">Candidate</div>
                <div className="text-[11px] text-slate-500 truncate">Alex Chen</div>
              </button>

              <button
                type="button"
                onClick={() => autofillDemoUser('recruiter')}
                className={`p-2 rounded-md text-left border transition-colors ${
                  selectedRole === 'recruiter' && email.includes('jenkins')
                    ? 'bg-blue-50 border-blue-600 text-blue-900'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                <div className="text-[11px] font-semibold">Recruiter</div>
                <div className="text-[11px] text-slate-500 truncate">Sarah Jenkins</div>
              </button>

              <button
                type="button"
                onClick={() => autofillDemoUser('admin')}
                className={`p-2 rounded-md text-left border transition-colors ${
                  selectedRole === 'admin' && email.includes('admin')
                    ? 'bg-blue-50 border-blue-600 text-blue-900'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                <div className="text-[11px] font-semibold">Admin</div>
                <div className="text-[11px] text-slate-500 truncate">Devlin Marcus</div>
              </button>
            </div>
          </div>

          {formError && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-rose-50 border border-rose-200 flex items-center gap-2 text-xs text-rose-700"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role Selection */}
            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-2">
                Workspace Role
              </span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'candidate', label: 'Candidate' },
                  { id: 'recruiter', label: 'Recruiter' },
                  { id: 'admin', label: 'Admin' }
                ].map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedRole(r.id)}
                    className={`py-2 text-xs rounded-lg font-medium border text-center transition-colors ${
                      selectedRole === r.id
                        ? 'border-blue-600 bg-blue-50 text-blue-700 font-semibold'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            {isSignUp && (
              <div>
                <label
                  htmlFor="auth-full-name"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Full Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-full-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Alex Chen"
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:border-blue-600 focus:ring-1 focus:ring-blue-600 bg-white text-slate-900"
                  />
                </div>
              </div>
            )}

            {isSignUp && selectedRole === 'recruiter' && (
              <div>
                <label
                  htmlFor="auth-company"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Company / Organization
                </label>
                <div className="relative">
                  <Building className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. Apex Scale Partners"
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:border-blue-600 focus:ring-1 focus:ring-blue-600 bg-white text-slate-900"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Email Address *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:border-blue-600 focus:ring-1 focus:ring-blue-600 bg-white text-slate-900"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="auth-password"
                  className="text-xs font-medium text-slate-700"
                >
                  Password *
                </label>
                {!isSignUp && (
                  <button
                    type="button"
                    onClick={() =>
                      addToast(
                        'Demo mode: you can use any 6-character password or use the 1-click demo profiles above.',
                        'info'
                      )
                    }
                    className="text-[11px] text-blue-600 hover:underline font-medium"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full pl-9 pr-9 py-2 text-xs border border-slate-300 rounded-lg focus:border-blue-600 focus:ring-1 focus:ring-blue-600 bg-white text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-0.5"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <span>{isSignUp ? 'Create Account' : 'Sign In'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 text-center text-xs text-slate-600">
            {isSignUp ? (
              <span>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => handleModeSwitch(false)}
                  className="text-blue-600 font-semibold hover:underline"
                >
                  Sign In
                </button>
              </span>
            ) : (
              <span>
                Need an account?{' '}
                <button
                  type="button"
                  onClick={() => handleModeSwitch(true)}
                  className="text-blue-600 font-semibold hover:underline"
                >
                  Create Account
                </button>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
