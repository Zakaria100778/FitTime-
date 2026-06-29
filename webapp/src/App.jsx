import React from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Home, Clock, User, Settings } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import HomePage from './pages/HomePage';
import WorkoutResultsPage from './pages/WorkoutResultsPage';
import ActiveWorkoutPage from './pages/ActiveWorkoutPage';
import WorkoutHistoryPage from './pages/WorkoutHistoryPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';

function ProtectedRoute({ children }) {
  const { token } = useAuth();
  return token ? children : <Navigate to="/login" replace />;
}

function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const tabs = [
    { path: '/', label: 'Home', Icon: Home },
    { path: '/history', label: 'History', Icon: Clock },
    { path: '/profile', label: 'Profile', Icon: User },
    { path: '/settings', label: 'Settings', Icon: Settings },
  ];
  return (
    <nav className="bottom-nav">
      {tabs.map(({ path, label, Icon }) => {
        const active = location.pathname === path;
        return (
          <button key={path} className={`nav-btn ${active ? 'active' : ''}`} onClick={() => navigate(path)}>
            <Icon size={22} />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}

function AppShell() {
  const { token } = useAuth();
  const location = useLocation();
  const isAuth = ['/login', '/register', '/forgot-password'].includes(location.pathname);
  const showNav = token && !isAuth && location.pathname !== '/workout-results' && location.pathname !== '/workout-active';

  return (
    <div className="app-shell">
      <div className={showNav ? 'page-content' : ''} style={{ flex: showNav ? undefined : 1, overflowY: showNav ? undefined : 'auto' }}>
      <main>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
          <Route path="/workout-results" element={<ProtectedRoute><WorkoutResultsPage /></ProtectedRoute>} />
          <Route path="/workout-active" element={<ProtectedRoute><ActiveWorkoutPage /></ProtectedRoute>} />
          <Route path="/history" element={<ProtectedRoute><WorkoutHistoryPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </main>
      </div>
      {showNav && <BottomNav />}
    </div>
  );
}

// Apply saved theme before first render
const saved = localStorage.getItem('fittime_theme');
if (saved === 'light') document.documentElement.setAttribute('data-theme', 'light');

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
