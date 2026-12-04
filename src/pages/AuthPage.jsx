import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { StatusNotice } from '../components/ui/DesignSystem';
import {
  Lock,
  Mail,
  User,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Sparkles,
} from 'lucide-react';

export const AuthPage = () => {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const initialIsSignUp =
    location.pathname === '/register' || searchParams.get('mode') === 'signup';

  const [isSignUp, setIsSignUp] = useState(initialIsSignUp);
  const [selectedRole, setSelectedRole] = useState('CANDIDATE');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formSuccess, setFormSuccess] = useState('');

  const { registerAccount, loginAccount, switchRole, addToast } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    const shouldBeSignUp =
      location.pathname === '/register' || searchParams.get('mode') === 'signup';
    setIsSignUp(shouldBeSignUp);
    setFormError('');
    setFieldErrors({});
  }, [location.pathname, searchParams]);

  const handleModeSwitch = (signUpMode) => {
    setIsSignUp(signUpMode);
    setFormError('');
    setFieldErrors({});
    setFormSuccess('');
  };

  const validateForm = () => {
    const errors = {};
    const trimmedEmail = email.trim();

    if (isSignUp && !fullName.trim()) {
      errors.fullName = 'Full name is required.';
    }

    if (!trimmedEmail) {
      errors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    } else if (isSignUp && password.length < 8) {
      errors.password = 'Password must be at least 8 characters long.';
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setFormError(Object.values(errors)[0]);
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFieldErrors({});
    setFormSuccess('');

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      if (isSignUp) {
        const created = await registerAccount({
          fullName,
          email,
          password,
          role: selectedRole,
        });

        const successMsg =
          created?.message || 'Registration successful! Please sign in with your new account.';
        setFormSuccess(`${successMsg} You can now sign in with ${created?.email || email.trim()}.`);
        setPassword('');
        setIsSignUp(false);
        addToast('Account created successfully! Please sign in.', 'success');
      } else {
        const session = await loginAccount({ email, password });
        addToast(`Welcome back, ${session.fullName}!`, 'success');

        if ((session.role || '').toUpperCase() === 'RECRUITER') {
          navigate('/recruiter-dashboard');
        } else {
          navigate('/dashboard');
        }
      }
    } catch (err) {
      if (err.fieldErrors) {
        setFieldErrors(err.fieldErrors);
      }
      const message =
        err.message ||
        (isSignUp ? 'Registration failed. Please try again.' : 'Sign in failed. Please try again.');
      setFormError(message);
      addToast(message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const platformHighlights = [
    'PDF resume text extraction and Gemini AI ATS scoring persisted to PostgreSQL',
    'AI job matching with matched/missing skill breakdowns and save/apply state',
    'Personalized career roadmaps with milestones and task progress tracking',
    'Timed interview preparation across 6 categories with Gemini evaluation',
  ];

  return (
    <div className="min-h-[calc(100vh-110px)] py-12 sm:py-16 px-4 sm:px-6 lg:px-8 flex items-center">
      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-6 lg:pt-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>CareerIQ Workspace Access</span>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              {isSignUp
                ? 'Create your CareerIQ account'
                : 'Sign in to your CareerIQ workspace'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-2.5 leading-relaxed">
              {isSignUp
                ? 'Register with PostgreSQL-backed authentication and BCrypt security to unlock live AI features.'
                : 'Authenticate with your registered email and password to load your saved resumes, matches, and roadmap.'}
            </p>
          </div>

          <ul className="space-y-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300 pt-1">
            {platformHighlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-4 text-xs pt-3 border-t border-slate-200 dark:border-slate-800">
            <Link to="/" className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 hover:underline font-semibold">
              &larr; Back to Home
            </Link>
            <span className="text-slate-700">&middot;</span>
            <Link to="/portal" className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium">
              Browse All Modules
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white dark:bg-[#0F1629]/95 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-popover p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-2 bg-slate-50 dark:bg-[#090D18] p-1 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
            <button
              type="button"
              onClick={() => handleModeSwitch(false)}
              className={`py-2.5 rounded-lg font-semibold transition-all ${
                !isSignUp
                  ? 'bg-indigo-600 text-white shadow-subtle'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch(true)}
              className={`py-2.5 rounded-lg font-semibold transition-all ${
                isSignUp
                  ? 'bg-indigo-600 text-white shadow-subtle'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Create Account
            </button>
          </div>

          {formSuccess && (
            <StatusNotice tone="success" role="status">
              {formSuccess}
            </StatusNotice>
          )}

          {formError && (
            <StatusNotice
              tone="error"
              role="alert"
              action={
                formError.includes('Unable to connect to CareerIQ backend') ? (
                  <button
                    type="button"
                    onClick={() => {
                      switchRole('candidate');
                      navigate('/dashboard');
                      addToast('Opened CareerIQ in Demo Preview mode.', 'info');
                    }}
                    className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 dark:bg-[#090D18] dark:hover:bg-slate-800 dark:text-slate-200 dark:border-slate-700 text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    Open Demo Preview
                  </button>
                ) : null
              }
            >
              {formError}
            </StatusNotice>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {isSignUp && (
              <div>
                <span className="ciq-label">Account Role</span>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { id: 'CANDIDATE', label: 'Candidate' },
                    { id: 'RECRUITER', label: 'Recruiter' },
                  ].map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setSelectedRole(r.id)}
                      className={`py-2.5 text-xs rounded-xl font-semibold border text-center transition-colors ${
                        selectedRole === r.id
                          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-900 dark:text-indigo-200'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090D18] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-800 dark:text-slate-200 hover:border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isSignUp && (
              <div>
                <label htmlFor="auth-full-name" className="ciq-label">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-full-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Tushar Ambastha"
                    className={`w-full pl-10 pr-3.5 py-2.5 text-sm border rounded-xl bg-slate-50 dark:bg-[#090D18] text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:text-slate-400 transition-colors focus:ring-2 ${
                      fieldErrors.fullName
                        ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/20'
                        : 'border-slate-200 dark:border-slate-800 focus:border-indigo-500 focus:ring-indigo-500/20'
                    }`}
                  />
                </div>
                {fieldErrors.fullName && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1 font-medium">
                    {fieldErrors.fullName}
                  </p>
                )}
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="ciq-label">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className={`w-full pl-10 pr-3.5 py-2.5 text-sm border rounded-xl bg-slate-50 dark:bg-[#090D18] text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:text-slate-400 transition-colors focus:ring-2 ${
                    fieldErrors.email
                      ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'border-slate-200 dark:border-slate-800 focus:border-indigo-500 focus:ring-indigo-500/20'
                  }`}
                />
              </div>
              {fieldErrors.email && (
                <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1 font-medium">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="auth-password" className="ciq-label">
                Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isSignUp ? 'Minimum 8 characters' : 'Enter your password'}
                  className={`w-full pl-10 pr-10 py-2.5 text-sm border rounded-xl bg-slate-50 dark:bg-[#090D18] text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:text-slate-400 transition-colors focus:ring-2 ${
                    fieldErrors.password
                      ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'border-slate-200 dark:border-slate-800 focus:border-indigo-500 focus:ring-indigo-500/20'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white p-1 rounded-lg"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1 font-medium">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 bg-gradient-to-b from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white font-semibold text-sm rounded-xl border border-indigo-400/30 transition-all inline-flex items-center justify-center gap-2 shadow-subtle disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>{isSignUp ? 'Creating Account...' : 'Signing In...'}</span>
                </>
              ) : (
                <>
                  <span>{isSignUp ? 'Create Account' : 'Sign In'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 text-center text-xs text-slate-600 dark:text-slate-400">
            {isSignUp ? (
              <span>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => handleModeSwitch(false)}
                  className="text-indigo-600 dark:text-indigo-400 font-semibold hover:text-indigo-700 dark:hover:text-indigo-300 hover:underline"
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
                  className="text-indigo-600 dark:text-indigo-400 font-semibold hover:text-indigo-700 dark:hover:text-indigo-300 hover:underline"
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
