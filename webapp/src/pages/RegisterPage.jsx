import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Lock, Phone, Eye, EyeOff, AlertCircle, ArrowLeft } from 'lucide-react';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const FITNESS_LEVELS = [
  { value: 'beginner',     label: 'Beginner',     desc: 'New to training or getting back into it',  emoji: '🌱' },
  { value: 'intermediate', label: 'Intermediate',  desc: 'Training consistently for 6+ months',      emoji: '💪' },
  { value: 'advanced',     label: 'Advanced',      desc: 'Training seriously for 2+ years',           emoji: '🔥' },
];

export default function RegisterPage() {
  const [form, setForm] = useState({ username: '', email: '', phone: '', password: '', confirm: '' });
  const [fitnessLevel, setFitnessLevel] = useState('beginner');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.username || !form.email || !form.password || !form.confirm) { setError('All fields are required'); return; }
    if (form.username.length < 3) { setError('Username must be at least 3 characters'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { setError('Invalid email address'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    if (form.password !== form.confirm) { setError('Passwords do not match'); return; }
    setLoading(true);
    try {
      const res = await authAPI.register(form.username, form.email, form.password, form.phone || null, fitnessLevel);
      login(res.data.token, res.data.user);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <button onClick={() => navigate('/login')} style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24, background: 'none', border: 'none', cursor: 'pointer' }}>
        <ArrowLeft size={18} /> Back
      </button>

      <h2 style={{ fontSize: 26, fontWeight: 700, marginBottom: 4 }}>Create Account</h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>Join FitTime and start your fitness journey</p>

      {error && <div className="error-box"><AlertCircle size={16} />{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <User size={18} className="input-icon" />
          <input placeholder="Username" value={form.username} onChange={set('username')} autoComplete="username" />
        </div>
        <div className="input-group">
          <Mail size={18} className="input-icon" />
          <input placeholder="Email Address" type="email" value={form.email} onChange={set('email')} autoComplete="email" />
        </div>
        <div className="input-group">
          <Phone size={18} className="input-icon" />
          <input placeholder="Phone Number (optional, for password reset)" type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" />
        </div>
        <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 8, marginTop: 4 }}>Fitness Level</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
          {FITNESS_LEVELS.map(({ value, label, desc, emoji }) => {
            const active = fitnessLevel === value;
            return (
              <button key={value} type="button" onClick={() => setFitnessLevel(value)} style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px',
                borderRadius: 12, border: `1.5px solid ${active ? 'var(--primary)' : 'var(--border)'}`,
                background: active ? 'var(--primary-faded)' : 'var(--card)',
                cursor: 'pointer', textAlign: 'left',
              }}>
                <span style={{ fontSize: 22 }}>{emoji}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, color: active ? 'var(--primary)' : 'var(--text)' }}>{label}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 1 }}>{desc}</div>
                </div>
                {active && <div style={{ marginLeft: 'auto', width: 18, height: 18, borderRadius: 9, background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="10" height="10" viewBox="0 0 10 10"><polyline points="1.5,5 4,7.5 8.5,2.5" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </div>}
              </button>
            );
          })}
        </div>

        <div className="input-group">
          <Lock size={18} className="input-icon" />
          <input placeholder="Password" type={showPw ? 'text' : 'password'} value={form.password} onChange={set('password')} autoComplete="new-password" />
          <button type="button" className="eye-btn" onClick={() => setShowPw(v => !v)}>{showPw ? <EyeOff size={18} /> : <Eye size={18} />}</button>
        </div>
        <div className="input-group">
          <Lock size={18} className="input-icon" />
          <input placeholder="Confirm Password" type="password" value={form.confirm} onChange={set('confirm')} autoComplete="new-password" />
        </div>

        <button type="submit" className="btn-primary" style={{ marginTop: 8 }} disabled={loading}>
          {loading ? <span className="spinner" /> : 'Create Account'}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: 'var(--text-secondary)' }}>
        Already have an account?{' '}
        <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 700 }}>Sign In</Link>
      </p>
    </div>
  );
}
