import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  MOCK_USER_PROFILES,
  MOCK_JOBS,
  MOCK_APPLICATIONS,
  MOCK_RESUME_ANALYSIS_DEFAULT,
  MOCK_CANDIDATES,
  MOCK_CAREER_ROADMAP,
  MOCK_INTERVIEW_QUESTIONS,
  MOCK_RECRUITER_STATS,
  MOCK_ADMIN_METRICS
} from '../data/mockData';
import { loginUser, registerUser } from '../services/authApi';
import { fetchJobs } from '../services/jobApi';

const AUTH_STORAGE_KEY = 'careeriq_auth';

const createInitialsAvatar = (fullName) => {
  const parts = String(fullName || 'User').trim().split(/\s+/).filter(Boolean);
  const initials =
    parts.length >= 2
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
      : (parts[0]?.slice(0, 2) || 'U').toUpperCase();

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#4f46e5"/><stop offset="100%" stop-color="#7c3aed"/></linearGradient></defs><rect width="128" height="128" rx="64" fill="url(#g)"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="Inter,Segoe UI,sans-serif" font-size="46" font-weight="700">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const isTokenExpired = (token) => {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return true;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    if (typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now()) {
      return true;
    }
    return false;
  } catch {
    return true;
  }
};

const loadStoredAuth = () => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.token || !parsed?.user?.email || isTokenExpired(parsed.token)) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
};

const buildAuthenticatedUser = (authUser) => {
  const normalizedRole = (authUser.role || 'CANDIDATE').toLowerCase();
  return {
    id: authUser.id,
    name: authUser.fullName,
    fullName: authUser.fullName,
    email: authUser.email,
    role: normalizedRole,
    title: normalizedRole === 'recruiter' ? 'Recruiter' : 'Candidate',
    avatar: createInitialsAvatar(authUser.fullName)
  };
};

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const initialAuth = loadStoredAuth();

  // Persisted JWT authentication state
  const [authToken, setAuthToken] = useState(initialAuth ? initialAuth.token : null);
  const [authUser, setAuthUser] = useState(initialAuth ? initialAuth.user : null);

  // Current persona: 'candidate' | 'recruiter' | 'admin'
  const [currentRole, setCurrentRole] = useState(
    initialAuth ? (initialAuth.user.role || 'CANDIDATE').toLowerCase() : 'candidate'
  );
  const [user, setUser] = useState(
    initialAuth ? buildAuthenticatedUser(initialAuth.user) : MOCK_USER_PROFILES.candidate
  );
  
  // Jobs & Applications state (demo jobs when unauthenticated, PostgreSQL jobs when authenticated)
  const [jobs] = useState(MOCK_JOBS);
  const [liveJobs, setLiveJobs] = useState([]);
  const [isLoadingJobs, setIsLoadingJobs] = useState(false);
  const [jobsError, setJobsError] = useState('');
  const [savedJobIds, setSavedJobIds] = useState(['job-01', 'job-06']);
  const [applications, setApplications] = useState(MOCK_APPLICATIONS);
  
  // Resume analysis state
  const [resumeData, setResumeData] = useState(MOCK_RESUME_ANALYSIS_DEFAULT);
  const [isAnalyzingResume, setIsAnalyzingResume] = useState(false);
  const [analyzeStep, setAnalyzeStep] = useState('');
  
  // Recruiter candidate comparison state (selected candidate IDs)
  const [selectedCandidateIds, setSelectedCandidateIds] = useState(['cand-01', 'cand-02']);
  
  // Toast notifications
  const [toasts, setToasts] = useState([]);
  
  // Demo banner dismissed
  const [showDemoBanner, setShowDemoBanner] = useState(true);

  const loadLiveJobs = useCallback(async (tokenOverride = authToken) => {
    if (!tokenOverride) {
      setLiveJobs([]);
      setJobsError('');
      setIsLoadingJobs(false);
      return [];
    }
    setIsLoadingJobs(true);
    setJobsError('');
    try {
      const data = await fetchJobs(tokenOverride);
      const list = Array.isArray(data) ? data : [];
      setLiveJobs(list);
      return list;
    } catch (err) {
      setJobsError(err.message || 'Unable to load jobs from backend.');
      return [];
    } finally {
      setIsLoadingJobs(false);
    }
  }, [authToken]);

  const syncLiveJobs = useCallback((updater) => {
    setLiveJobs((prev) => (typeof updater === 'function' ? updater(prev) : Array.isArray(updater) ? updater : prev));
  }, []);

  useEffect(() => {
    if (authToken && authUser) {
      loadLiveJobs(authToken);
    } else {
      setLiveJobs([]);
      setJobsError('');
      setIsLoadingJobs(false);
    }
  }, [authToken, authUser, loadLiveJobs]);

  // Sync user profile when role or authUser changes (never overwrite authenticated user with demo user)
  useEffect(() => {
    if (authUser) {
      setUser(buildAuthenticatedUser(authUser));
    } else {
      setUser(MOCK_USER_PROFILES[currentRole]);
    }
  }, [currentRole, authUser]);

  const registerAccount = async (payload) => {
    return registerUser(payload);
  };

  const loginAccount = async (credentials) => {
    const data = await loginUser(credentials);
    const sessionUser = {
      id: data.id,
      fullName: data.fullName,
      email: data.email,
      role: data.role
    };
    const sessionPayload = {
      token: data.token,
      tokenType: data.tokenType || 'Bearer',
      user: sessionUser
    };

    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(sessionPayload));
    setAuthToken(data.token);
    setAuthUser(sessionUser);
    setCurrentRole((data.role || 'CANDIDATE').toLowerCase());
    setUser(buildAuthenticatedUser(sessionUser));
    return data;
  };

  const logout = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setAuthToken(null);
    setAuthUser(null);
    setLiveJobs([]);
    setJobsError('');
    setCurrentRole('candidate');
    setUser(MOCK_USER_PROFILES.candidate);
  };

  const addToast = (message, type = 'info') => {
    const id = Date.now() + Math.random().toString(36).substr(2, 4);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const toggleSaveJob = (jobId) => {
    setSavedJobIds((prev) => {
      const exists = prev.includes(jobId);
      if (exists) {
        addToast('Job removed from your saved list', 'info');
        return prev.filter((id) => id !== jobId);
      } else {
        addToast('Job saved successfully to your dashboard', 'success');
        return [...prev, jobId];
      }
    });
  };

  const applyForJob = (jobId, customNote = '') => {
    const job = jobs.find((j) => j.id === jobId);
    if (!job) return;

    // Check if already applied
    const alreadyApplied = applications.some((app) => app.jobId === jobId && app.stage !== 'saved');
    if (alreadyApplied) {
      addToast('You have already submitted an application for this position.', 'warning');
      return;
    }

    const newApp = {
      id: `app-${Date.now()}`,
      jobId: job.id,
      role: job.title,
      company: job.company,
      companyLogo: job.companyLogo,
      location: job.location,
      salary: job.salaryRange,
      stage: 'applied',
      stageLabel: 'Application Submitted',
      appliedDate: 'Just now',
      lastUpdated: 'Just now',
      nextAction: 'Under initial AI screening review',
      matchScore: job.matchScore,
      notes: customNote || 'Application submitted via CareerIQ One-Click Matching.',
      contactPerson: 'Talent Acquisition Team'
    };

    setApplications((prev) => [newApp, ...prev.filter((a) => a.jobId !== jobId)]);
    addToast(`Successfully applied to ${job.company} (${job.title})!`, 'success');
  };

  const addApplication = (newApp) => {
    setApplications((prev) => [newApp, ...prev]);
  };

  const updateApplicationStage = (appId, newStage) => {
    const stageLabels = {
      saved: 'Saved for Later',
      applied: 'Under Review',
      interviewing: 'Interview Loop',
      offered: 'Offer Extended',
      rejected: 'Archived / Closed'
    };

    setApplications((prev) =>
      prev.map((app) => {
        if (app.id === appId) {
          return {
            ...app,
            stage: newStage,
            stageLabel: stageLabels[newStage] || newStage,
            lastUpdated: 'Just now'
          };
        }
        return app;
      })
    );
    addToast(`Application moved to ${stageLabels[newStage] || newStage}`, 'success');
  };

  // Simulated AI Resume parsing
  const simulateResumeUpload = (file) => {
    setIsAnalyzingResume(true);
    setAnalyzeStep('Reading document structures & parsing layout...');

    setTimeout(() => {
      setAnalyzeStep('Extracting technical taxonomy & ATS keyword vectors...');
    }, 900);

    setTimeout(() => {
      setAnalyzeStep('Benchmarking against 12,000+ verified Staff Engineer profiles...');
    }, 1800);

    setTimeout(() => {
      setIsAnalyzingResume(false);
      setAnalyzeStep('');
      setResumeData({
        ...MOCK_RESUME_ANALYSIS_DEFAULT,
        fileName: file ? file.name : 'Uploaded_Resume.pdf',
        analyzedAt: 'Just now',
        atsCompatibilityScore: Math.floor(Math.random() * 8) + 88
      });
      addToast('AI Resume Analysis complete! Found new optimization opportunities.', 'success');
    }, 2700);
  };

  const toggleCandidateForComparison = (candidateId) => {
    setSelectedCandidateIds((prev) => {
      if (prev.includes(candidateId)) {
        if (prev.length <= 1) {
          addToast('Keep at least 1 candidate selected for comparison', 'warning');
          return prev;
        }
        return prev.filter((id) => id !== candidateId);
      } else {
        if (prev.length >= 3) {
          addToast('You can compare a maximum of 3 candidates simultaneously.', 'warning');
          return prev;
        }
        return [...prev, candidateId];
      }
    });
  };

  const switchRole = (newRole) => {
    if (authToken && authUser) {
      addToast(
        'View role is locked to your signed-in account. Sign out to preview other role workspaces.',
        'warning'
      );
      return;
    }
    setCurrentRole(newRole);
    addToast(`Switched active view persona to: ${newRole.toUpperCase()}`, 'info');
  };

  const isAuthenticated = Boolean(authToken && authUser);

  return (
    <AppContext.Provider
      value={{
        currentRole,
        switchRole,
        user,
        authToken,
        authUser,
        isAuthenticated,
        registerAccount,
        loginAccount,
        logout,
        jobs: isAuthenticated ? liveJobs : jobs,
        demoJobs: jobs,
        liveJobs,
        isLoadingJobs,
        jobsError,
        refreshJobs: loadLiveJobs,
        syncLiveJobs,
        savedJobIds,
        toggleSaveJob,
        applications,
        applyForJob,
        addApplication,
        updateApplicationStage,
        resumeData,
        isAnalyzingResume,
        analyzeStep,
        simulateResumeUpload,
        candidates: MOCK_CANDIDATES,
        selectedCandidateIds,
        toggleCandidateForComparison,
        roadmap: MOCK_CAREER_ROADMAP,
        interviewQuestions: MOCK_INTERVIEW_QUESTIONS,
        recruiterStats: MOCK_RECRUITER_STATS,
        adminMetrics: MOCK_ADMIN_METRICS,
        toasts,
        addToast,
        removeToast,
        showDemoBanner,
        setShowDemoBanner
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
