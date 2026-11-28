import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  Sparkles,
  Lock,
  Mail,
  User,
  Building,
  ArrowRight,
  ShieldAlert,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export const AuthPage = () => {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'signin';
  
  const [isSignUp, setIsSignUp] = useState(initialMode === 'signup');
  const [selectedRole, setSelectedRole] = useState('candidate');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [company, setCompany] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const { switchRole, addToast } = useApp();
  const navigate = useNavigate();

  // Quick autofill buttons for immediate testing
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

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    if (!email || !password || (isSignUp && !fullName)) {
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

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 bg-slate-50 py-12">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-11 h-11 bg-indigo-600 rounded-xl flex items-center justify-center text-white mx-auto mb-3 shadow-sm">
            <Sparkles className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {isSignUp ? 'Create your CareerIQ Account' : 'Welcome back to CareerIQ'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {isSignUp
              ? 'Join thousands of engineers and recruiters leveraging AI intelligence'
              : 'Sign in to access your AI candidate or recruiter workspace'}
          </p>
        </div>

        {/* Demo Fast-Login Strip */}
        <div className="bg-indigo-50/70 border border-indigo-100 rounded-xl p-3.5 mb-6 text-xs">
          <div className="flex items-center gap-1.5 font-semibold text-indigo-900 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>1-Click Demo Profiles (Sample Data):</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => autofillDemoUser('candidate')}
              className={`p-2 rounded text-left border transition-all ${
                selectedRole === 'candidate' && email.includes('alex')
                  ? 'bg-white border-indigo-500 shadow-xs text-indigo-950 font-semibold'
                  : 'bg-white/80 border-indigo-200/60 text-slate-700 hover:bg-white'
              }`}
            >
              <div className="text-[11px] font-bold">Candidate</div>
              <div className="text-[10px] text-slate-500 truncate">Alex Chen</div>
            </button>
            <button
              type="button"
              onClick={() => autofillDemoUser('recruiter')}
              className={`p-2 rounded text-left border transition-all ${
                selectedRole === 'recruiter' && email.includes('jenkins')
                  ? 'bg-white border-indigo-500 shadow-xs text-indigo-950 font-semibold'
                  : 'bg-white/80 border-indigo-200/60 text-slate-700 hover:bg-white'
              }`}
            >
              <div className="text-[11px] font-bold">Recruiter</div>
              <div className="text-[10px] text-slate-500 truncate">Sarah Jenkins</div>
            </button>
            <button
              type="button"
              onClick={() => autofillDemoUser('admin')}
              className={`p-2 rounded text-left border transition-all ${
                selectedRole === 'admin' && email.includes('admin')
                  ? 'bg-white border-indigo-500 shadow-xs text-indigo-950 font-semibold'
                  : 'bg-white/80 border-indigo-200/60 text-slate-700 hover:bg-white'
              }`}
            >
              <div className="text-[11px] font-bold">Admin</div>
              <div className="text-[10px] text-slate-500 truncate">Devlin Marcus</div>
            </button>
          </div>
        </div>

        {/* Card Form */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-card">
          {formError && (
            <div className="mb-5 p-3 rounded-lg bg-rose-50 border border-rose-200 flex items-center gap-2 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role Persona Radio Pills */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                Select Workspace Persona
              </label>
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
                    className={`py-2 text-xs rounded-lg font-medium border text-center transition-all ${
                      selectedRole === r.id
                        ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700 font-semibold'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            {isSignUp && (
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Alex Chen"
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 bg-white"
                  />
                </div>
              </div>
            )}

            {isSignUp && selectedRole === 'recruiter' && (
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Company / Organization</label>
                <div className="relative">
                  <Building className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. Apex Scale Partners"
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 bg-white"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Work Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 bg-white"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-slate-700">Password</label>
                {!isSignUp && (
                  <button
                    type="button"
                    onClick={() => addToast('Demo mode: you can use any 6-character password or use the 1-click pills above.', 'info')}
                    className="text-[11px] text-indigo-600 hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-4 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Authenticating session...</span>
                </>
              ) : (
                <>
                  <span>{isSignUp ? 'Create Demo Account' : 'Sign In to Workspace'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Toggle between Sign In / Sign Up */}
          <div className="mt-6 pt-5 border-t border-slate-100 text-center text-xs text-slate-500">
            {isSignUp ? (
              <span>
                Already have a profile?{' '}
                <button
                  type="button"
                  onClick={() => setIsSignUp(false)}
                  className="text-indigo-600 font-semibold hover:underline"
                >
                  Sign In
                </button>
              </span>
            ) : (
              <span>
                New to CareerIQ?{' '}
                <button
                  type="button"
                  onClick={() => setIsSignUp(true)}
                  className="text-indigo-600 font-semibold hover:underline"
                >
                  Create an account
                </button>
              </span>
            )}
          </div>
        </div>

        {/* Security / Sample notice */}
        <p className="text-[11px] text-center text-slate-400 mt-6">
          Demonstration Environment: No real credentials or cookies are transmitted outside your browser.
        </p>
      </div>
    </div>
  );
};
