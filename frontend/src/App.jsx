import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import FloatingCounsellor from './components/FloatingCounsellor';

// Import Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import Predictor from './pages/Predictor';
import ChoiceFilling from './pages/ChoiceFilling';
import Compare from './pages/Compare';
import LearningHub from './pages/LearningHub';
import Counsellor from './pages/Counsellor';
import AdminDashboard from './pages/AdminDashboard';
import CutoffTrends from './pages/CutoffTrends';
import Onboarding from './pages/Onboarding';

import Landing from './pages/Landing';

// Route Guard for Public Routes (Redirects authenticated users away)
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] dark:bg-darkBg text-slate-400">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Route Guard for Authenticated Users
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] dark:bg-darkBg text-slate-400">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Force onboarding if crlRank is 999999
  if (user.crlRank === 999999 && window.location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }

  return children;
};

// Route Guard for Administrators — only the designated admin email is permitted
const ADMIN_EMAIL = 'madhavsaiv789@gmail.com';

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] dark:bg-darkBg text-slate-400">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const isAuthorizedAdmin = user && user.role === 'admin' && user.email?.toLowerCase().trim() === ADMIN_EMAIL;

  if (!isAuthorizedAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen flex flex-col transition-colors duration-200 bg-[#f8fafc] dark:bg-darkBg">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              } />
              <Route path="/signup" element={
                <PublicRoute>
                  <Signup />
                </PublicRoute>
              } />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password/:token" element={<ResetPassword />} />

              {/* Protected Student Routes */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />
              <Route path="/predictor" element={
                <ProtectedRoute>
                  <Predictor />
                </ProtectedRoute>
              } />
              <Route path="/trends" element={
                <ProtectedRoute>
                  <CutoffTrends />
                </ProtectedRoute>
              } />
              <Route path="/choice-filling" element={
                <ProtectedRoute>
                  <ChoiceFilling />
                </ProtectedRoute>
              } />
              <Route path="/compare" element={
                <ProtectedRoute>
                  <Compare />
                </ProtectedRoute>
              } />
              <Route path="/learning-hub" element={
                <ProtectedRoute>
                  <LearningHub />
                </ProtectedRoute>
              } />
              <Route path="/counsellor" element={
                <ProtectedRoute>
                  <Counsellor />
                </ProtectedRoute>
              } />
              <Route path="/onboarding" element={
                <ProtectedRoute>
                  <Onboarding />
                </ProtectedRoute>
              } />

              {/* Protected Admin Routes */}
              <Route path="/admin" element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              } />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          
          {/* Global Floating Action Button */}
          <FloatingCounsellor />

          {/* Footer (Hidden in print) */}
          <footer className="border-t border-slate-200 dark:border-darkBorder/40 bg-white/70 dark:bg-darkCard/70 py-6 print:hidden">
            <div className="max-w-7xl mx-auto px-4 text-center text-xs text-slate-400">
              <p>© {new Date().getFullYear()} JoSAA AI Counsellor. Independent MERN application. All rights reserved.</p>
            </div>
          </footer>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
