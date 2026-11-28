import React, { createContext, useContext, useState, useEffect } from 'react';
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

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  // Current persona: 'candidate' | 'recruiter' | 'admin'
  const [currentRole, setCurrentRole] = useState('candidate');
  const [user, setUser] = useState(MOCK_USER_PROFILES.candidate);
  
  // Jobs & Applications state
  const [jobs, setJobs] = useState(MOCK_JOBS);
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

  // Sync user profile when role changes
  useEffect(() => {
    setUser(MOCK_USER_PROFILES[currentRole]);
  }, [currentRole]);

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
    setCurrentRole(newRole);
    addToast(`Switched active view persona to: ${newRole.toUpperCase()}`, 'info');
  };

  return (
    <AppContext.Provider
      value={{
        currentRole,
        switchRole,
        user,
        jobs,
        savedJobIds,
        toggleSaveJob,
        applications,
        applyForJob,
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
