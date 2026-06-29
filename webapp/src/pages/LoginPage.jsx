import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password) { setError('Please enter your username and password'); return; }
    setLoading(true);
    try {
      const res = await authAPI.login(username.trim(), password);
      login(res.data.token, res.data.user);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 32 }}>
        <img src="/logo.png" alt="FitTime" style={{ width: 96, height: 96, objectFit: 'contain', marginBottom: 12 }} />
        <h1 style={{ fontSize: 28, fontWeight: 900, letterSpacing: 0.5 }}>FitTime</h1>
      </div>

      <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Welcome back</h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>Sign in to continue your fitness journey</p>

      {error && <div className="error-box"><AlertCircle size={16} />{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <User size={18} className="input-icon" />
          <input placeholder="Username or Email" value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" />
        </div>
        <div className="input-group">
          <Lock size={18} className="input-icon" />
          <input placeholder="Password" type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" />
          <button type="button" className="eye-btn" aria-label={showPw ? "Hide password" : "Show password"} onClick={() => setShowPw(v => !v)}>{showPw ? <EyeOff size={18} /> : <Eye size={18} />}</button>
        </div>

        <div style={{ textAlign: 'right', marginBottom: 24, marginTop: -4 }}>
          <Link to="/forgot-password" style={{ color: 'var(--primary)', fontSize: 13, fontWeight: 600 }}>Forgot Password?</Link>
        </div>

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? <span className="spinner" /> : 'Sign In'}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: 'var(--text-secondary)' }}>
        Don't have an account?{' '}
        <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 700 }}>Create Account</Link>
      </p>
    </div>
  );
}
