import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Phone, Key, Lock, User, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';
import { authAPI } from '../services/api';

export default function ForgotPasswordPage() {
  const [method, setMethod] = useState('phone'); // 'email' | 'phone'
  const [step, setStep] = useState('input');      // 'input' | 'otp' | 'reset'

  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [username, setUsername] = useState('');
  const [otp, setOtp] = useState('');
  const [token, setToken] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const navigate = useNavigate();

  // Step 1 — send OTP or email token
  const handleSend = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (method === 'phone') {
        if (!phone.trim()) { setError('Enter your phone number'); setLoading(false); return; }
        if (!username.trim()) { setError('Enter your username'); setLoading(false); return; }
        if (!/^\+?[\d\s\-()]{7,15}$/.test(phone.trim())) { setError('Enter a valid phone number including country code (e.g. +44 7911 123456)'); setLoading(false); return; }
        const res = await authAPI.forgotPasswordPhone(phone.trim(), username.trim());
        if (res.data.otp) {
          setOtp(res.data.otp);
          setDevOtp(res.data.otp);
        }
        setStep('otp');
      } else {
        if (!email.trim()) { setError('Enter your email'); setLoading(false); return; }
        const res = await authAPI.forgotPassword(email.trim());
        if (res.data.token) setToken(res.data.token); // dev autofill
        setStep('reset');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong.');
    } finally { setLoading(false); }
  };

  // Step 2 (phone only) — verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    if (otp.length !== 6) { setError('Enter the 6-digit code'); return; }
    setLoading(true);
    try {
      const res = await authAPI.verifyPhoneOtp(phone.trim(), otp, username.trim());
      setToken(res.data.resetToken);
      setStep('reset');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired code.');
    } finally { setLoading(false); }
  };

  // Final step — set new password
  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    if (!token) { setError('Reset token missing'); return; }
    if (newPw.length < 6) { setError('Password must be at least 6 characters'); return; }
    if (newPw !== confirmPw) { setError('Passwords do not match'); return; }
    setLoading(true);
    try {
      await authAPI.resetPassword(token, newPw);
      setSuccess('Password reset successfully! Redirecting...');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password.');
    } finally { setLoading(false); }
  };

  const restart = () => { setStep('input'); setError(''); setSuccess(''); setOtp(''); setToken(''); };

  return (
    <div className="auth-page">
      <button onClick={() => navigate('/login')} style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24, background: 'none', border: 'none', cursor: 'pointer' }}>
        <ArrowLeft size={18} /> Back to Sign In
      </button>

      <div style={{ width: 72, height: 72, borderRadius: 36, background: 'var(--primary-faded)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
        <Key size={32} color="var(--primary)" />
      </div>

      <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>
        {step === 'input' ? 'Forgot Password?' : step === 'otp' ? 'Enter Your Code' : 'Set New Password'}
      </h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24, lineHeight: 1.5 }}>
        {step === 'input' && (method === 'phone' ? 'Enter your phone number and we\'ll text you a code.' : 'Enter your email and we\'ll send a reset token.')}
        {step === 'otp' && `Enter the 6-digit code for ${username}.`}
        {step === 'reset' && 'Choose a new password for your account.'}
      </p>

      {error && <div className="error-box"><AlertCircle size={16} />{error}</div>}
      {success && <div className="success-box"><CheckCircle size={16} />{success}</div>}

      {/* Method toggle — only on first step */}
      {step === 'input' && (
        <div style={{ display: 'flex', background: 'var(--surface)', borderRadius: 10, padding: 4, marginBottom: 20 }}>
          {['phone', 'email'].map(m => (
            <button key={m} onClick={() => { setMethod(m); setError(''); }} style={{
              flex: 1, padding: '8px 0', borderRadius: 8, border: 'none', cursor: 'pointer',
              background: method === m ? 'var(--card)' : 'transparent',
              color: method === m ? 'var(--primary)' : 'var(--text-secondary)',
              fontWeight: 700, fontSize: 14,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            }}>
              {m === 'phone' ? <Phone size={15} /> : <Mail size={15} />}
              {m === 'phone' ? 'Phone' : 'Email'}
            </button>
          ))}
        </div>
      )}

      {step === 'input' && (
        <form onSubmit={handleSend}>
          {method === 'phone' ? (
            <>
              <div className="input-group">
                <User size={18} className="input-icon" />
                <input placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} />
              </div>
              <div className="input-group">
                <Phone size={18} className="input-icon" />
                <input placeholder="Phone number (e.g. +44 7911 123456)" type="tel" value={phone} onChange={e => setPhone(e.target.value)} />
              </div>
            </>
          ) : (
            <div className="input-group">
              <Mail size={18} className="input-icon" />
              <input placeholder="Email Address" type="email" value={email} onChange={e => setEmail(e.target.value)} />
            </div>
          )}
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? <span className="spinner" /> : method === 'phone' ? 'Send Code' : 'Send Reset Token'}
          </button>
        </form>
      )}

      {step === 'otp' && (
        <form onSubmit={handleVerifyOtp}>
          {devOtp && (
            <div style={{ background: '#1A1200', border: '1.5px solid #FF6B00', borderRadius: 12, padding: '12px 16px', marginBottom: 16, textAlign: 'center' }}>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>Your reset code</p>
              <p style={{ fontSize: 32, fontWeight: 900, color: '#FF6B00', letterSpacing: 8 }}>{devOtp}</p>
            </div>
          )}
          <div className="input-group">
            <Key size={18} className="input-icon" />
            <input
              placeholder="6-digit code"
              type="number"
              maxLength={6}
              value={otp}
              onChange={e => setOtp(e.target.value.slice(0, 6))}
              style={{ letterSpacing: 6, fontSize: 20, fontWeight: 700, textAlign: 'center' }}
            />
          </div>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? <span className="spinner" /> : 'Verify Code'}
          </button>
          <button type="button" onClick={restart} style={{ width: '100%', marginTop: 10, color: 'var(--primary)', fontSize: 13, fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}>
            Resend code
          </button>
        </form>
      )}

      {step === 'reset' && (
        <form onSubmit={handleReset}>
          {method === 'email' && (
            <div className="input-group">
              <Key size={18} className="input-icon" />
              <input placeholder="Reset Token" value={token} onChange={e => setToken(e.target.value)} />
            </div>
          )}
          <div className="input-group">
            <Lock size={18} className="input-icon" />
            <input placeholder="New Password" type="password" value={newPw} onChange={e => setNewPw(e.target.value)} />
          </div>
          <div className="input-group">
            <Lock size={18} className="input-icon" />
            <input placeholder="Confirm New Password" type="password" value={confirmPw} onChange={e => setConfirmPw(e.target.value)} />
          </div>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? <span className="spinner" /> : 'Reset Password'}
          </button>
          <button type="button" onClick={restart} style={{ width: '100%', marginTop: 10, color: 'var(--primary)', fontSize: 13, fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}>
            Start over
          </button>
        </form>
      )}
    </div>
  );
}
