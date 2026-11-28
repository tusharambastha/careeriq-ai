import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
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
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 antialiased overflow-x-hidden">
      {/* Sample demonstration data warning and role switcher */}
      <SampleDataBanner />

      {/* Main navigation */}
      <Navbar />

      {/* Main Content Area */}
      <main className="flex-1 w-full">
        {isLanding || isAuth ? (
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<AuthPage />} />
            <Route path="/register" element={<AuthPage />} />
          </Routes>
        ) : (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8 w-full">
            <Routes>
              <Route path="/dashboard" element={<CandidateDashboard />} />
              <Route path="/resume-analyzer" element={<ResumeAnalyzer />} />
              <Route path="/jobs" element={<JobMatchingPage />} />
              <Route path="/applications" element={<ApplicationTracking />} />
              <Route path="/recruiter-dashboard" element={<RecruiterDashboard />} />
              <Route path="/candidate-search" element={<CandidateSearchPage />} />
              <Route path="/interview-prep" element={<InterviewPrepPage />} />
              <Route path="/career-roadmap" element={<CareerRoadmapPage />} />
              <Route path="/admin-dashboard" element={<AdminDashboard />} />
              <Route path="/portal" element={<DemoPortalPage />} />
              <Route path="/all-links" element={<DemoPortalPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        )}
      </main>

      {/* Footer */}
      <Footer />

      {/* Feedback Toast Notifications */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppLayout />
      </AppProvider>
    </BrowserRouter>
  );
}
