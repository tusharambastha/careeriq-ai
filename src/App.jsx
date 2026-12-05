import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ThemeProvider } from './context/ThemeContext';
import { SampleDataBanner } from './components/SampleDataBanner';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/Toast';

// Pages
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { CandidateDashboard } from './pages/CandidateDashboard';
import { ResumeAnalyzer } from './pages/ResumeAnalyzer';
import { JobMatchingPage } from './pages/JobMatchingPage';
import { ApplicationTracking } from './pages/ApplicationTracking';
import { RecruiterDashboard } from './pages/RecruiterDashboard';
import { CandidateSearchPage } from './pages/CandidateSearchPage';
import { InterviewPrepPage } from './pages/InterviewPrepPage';
import { CareerRoadmapPage } from './pages/CareerRoadmapPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { DemoPortalPage } from './pages/DemoPortalPage';

const AppLayout = () => {
  const location = useLocation();
  const isLanding = location.pathname === '/';
  const isAuth = location.pathname === '/login' || location.pathname === '/register';

  return (
    <div className="ciq-app-shell min-h-screen flex flex-col bg-slate-50 dark:bg-[#070B14] text-slate-800 dark:text-slate-200 antialiased overflow-x-hidden relative transition-colors duration-200">
      {/* Subtle Linear/Vercel top ambient wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_80%_50%_at_50%_-15%,rgba(99,102,241,0.06),transparent)] dark:bg-[radial-gradient(ellipse_80%_50%_at_50%_-15%,rgba(99,102,241,0.16),transparent)] z-0"
      />

      <div className="relative z-10 flex flex-col min-h-screen">
        <SampleDataBanner />
        <Navbar />

        <main className="flex-1 w-full">
          {isLanding || isAuth ? (
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<AuthPage />} />
              <Route path="/register" element={<AuthPage />} />
            </Routes>
          ) : (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9 w-full">
              <Routes>
                <Route path="/dashboard" element={<CandidateDashboard />} />
                <Route path="/resume-analyzer" element={<ResumeAnalyzer />} />
                <Route path="/jobs" element={<JobMatchingPage />} />
                <Route path="/applications" element={<ApplicationTracking />} />
                <Route path="/recruiter-dashboard" element={<RecruiterDashboard />} />
                <Route path="/candidate-search" element={<CandidateSearchPage />} />
                <Route path="/interview-prep" element={<InterviewPrepPage />} />
                <Route path="/career-roadmap" element={<CareerRoadmapPage />} />
                <Route path="/roadmap" element={<CareerRoadmapPage />} />
                <Route path="/admin-dashboard" element={<AdminDashboard />} />
                <Route path="/portal" element={<DemoPortalPage />} />
                <Route path="/all-links" element={<DemoPortalPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
          )}
        </main>

        <Footer />
      </div>

      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <AppProvider>
          <AppLayout />
        </AppProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
