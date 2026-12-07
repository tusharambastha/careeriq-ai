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

class RouteErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'Unexpected rendering error occurred.',
    };
  }

  componentDidUpdate(prevProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, message: '' });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-2xl mx-auto my-12 p-6 rounded-2xl bg-white dark:bg-[#0F1629] border border-rose-200 dark:border-rose-500/30 space-y-3">
          <h1 className="text-lg font-bold text-slate-900 dark:text-white">Unable to render this view</h1>
          <p className="text-sm text-rose-700 dark:text-rose-300">{this.state.message}</p>
          <a
            href={import.meta.env.BASE_URL || '/'}
            className="inline-block px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
          >
            Return to Home
          </a>
        </div>
      );
    }
    return this.props.children;
  }
}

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
          <RouteErrorBoundary resetKey={location.pathname}>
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
          </RouteErrorBoundary>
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
