import React, { useState } from 'react';
import { Mail, Lock, Phone, Moon, LogOut, ChevronRight, AlertCircle, CheckCircle, Trash2 } from 'lucide-react';
import { authAPI, userAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

function Modal({ show, title, onClose, onSubmit, loading, error, success, children }) {
  if (!show) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <h3 className="modal-title">{title}</h3>
        {children}
        {error && <div className="error-box" style={{ marginTop: 8 }}><AlertCircle size={14} />{error}</div>}
        {success && <div className="success-box" style={{ marginTop: 8 }}><CheckCircle size={14} />{success}</div>}
        <div className="modal-buttons">
          <button className="btn-ghost" onClick={onClose} disabled={loading}>Cancel</button>
          <button className="btn-primary" onClick={onSubmit} disabled={loading} style={{ flex: 1 }}>
            {loading ? <span className="spinner" /> : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}

function ModalInput({ placeholder, type = 'text', value, onChange }) {
  return (
    <div className="input-group" style={{ marginBottom: 10 }}>
      <input placeholder={placeholder} type={type} value={value} onChange={e => onChange(e.target.value)} style={{ height: 46 }} />
    </div>
  );
}

export default function SettingsPage() {
  const { user, logout, updateUser } = useAuth();
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('fittime_theme') !== 'light');

  const toggleTheme = () => {
    const next = !darkMode;
    setDarkMode(next);
    localStorage.setItem('fittime_theme', next ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', next ? '' : 'light');
  };

  const [showPw, setShowPw] = useState(false);
  const [curPw, setCurPw] = useState(''); const [newPw, setNewPw] = useState(''); const [confPw, setConfPw] = useState('');
  const [pwLoading, setPwLoading] = useState(false); const [pwError, setPwError] = useState(''); const [pwSuccess, setPwSuccess] = useState('');

  const [showEmail, setShowEmail] = useState(false);
  const [newEmail, setNewEmail] = useState(''); const [emailPw, setEmailPw] = useState('');
  const [emailLoading, setEmailLoading] = useState(false); const [emailError, setEmailError] = useState(''); const [emailSuccess, setEmailSuccess] = useState('');

  const [showPhone, setShowPhone] = useState(false);
  const [newPhone, setNewPhone] = useState(''); const [phonePw, setPhonePw] = useState('');
  const [phoneLoading, setPhoneLoading] = useState(false); const [phoneError, setPhoneError] = useState(''); const [phoneSuccess, setPhoneSuccess] = useState('');

  const [showDelete, setShowDelete] = useState(false);
  const [deletePw, setDeletePw] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false); const [deleteError, setDeleteError] = useState('');

  const submitPw = async () => {
    setPwError('');
    if (!curPw || !newPw || !confPw) { setPwError('All fields are required'); return; }
    if (newPw.length < 6) { setPwError('New password must be at least 6 characters'); return; }
    if (newPw !== confPw) { setPwError('Passwords do not match'); return; }
    setPwLoading(true);
    try {
      await authAPI.changePassword(curPw, newPw);
      setPwSuccess('Password updated!');
      setTimeout(() => { setShowPw(false); setCurPw(''); setNewPw(''); setConfPw(''); setPwSuccess(''); }, 1200);
    } catch (err) { setPwError(err.response?.data?.message || 'Failed to update password.'); }
    finally { setPwLoading(false); }
  };

  const submitEmail = async () => {
    setEmailError('');
    if (!newEmail.trim() || !emailPw) { setEmailError('All fields are required'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) { setEmailError('Invalid email format'); return; }
    setEmailLoading(true);
    try {
      await userAPI.changeEmail(newEmail.trim(), emailPw);
      updateUser({ email: newEmail.trim() });
      setEmailSuccess('Email updated!');
      setTimeout(() => { setShowEmail(false); setNewEmail(''); setEmailPw(''); setEmailSuccess(''); }, 1200);
    } catch (err) { setEmailError(err.response?.data?.message || 'Failed to update email.'); }
    finally { setEmailLoading(false); }
  };

  const submitPhone = async () => {
    setPhoneError('');
    if (!phonePw) { setPhoneError('Password is required'); return; }
    setPhoneLoading(true);
    try {
      await userAPI.updatePhone(newPhone.trim() || null, phonePw);
      setPhoneSuccess(newPhone.trim() ? 'Phone number updated!' : 'Phone number removed');
      setTimeout(() => { setShowPhone(false); setNewPhone(''); setPhonePw(''); setPhoneSuccess(''); }, 1200);
    } catch (err) { setPhoneError(err.response?.data?.message || 'Failed to update phone.'); }
    finally { setPhoneLoading(false); }
  };

  const submitDelete = async () => {
    setDeleteError('');
    if (!deletePw) { setDeleteError('Password is required'); return; }
    setDeleteLoading(true);
    try {
      await userAPI.deleteAccount(deletePw);
      logout();
    } catch (err) {
      setDeleteError(err.response?.data?.message || 'Failed to delete account.');
    } finally { setDeleteLoading(false); }
  };

  const handleLogout = () => {
    if (confirm('Are you sure you want to sign out?')) logout();
  };

  return (
    <div>
      <div className="page-header"><h1>Settings</h1></div>
      <div className="page-body">
        {/* Profile banner */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, padding: 14, marginBottom: 20 }}>
          <div style={{ width: 48, height: 48, borderRadius: 24, background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 900, color: '#fff', flexShrink: 0 }}>
            {(user?.username || 'U').slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>{user?.username}</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{user?.email}</div>
          </div>
        </div>

        <p className="section-label">ACCOUNT</p>
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden', marginBottom: 20 }}>
          <div className="setting-row" onClick={() => { setEmailError(''); setEmailSuccess(''); setNewEmail(''); setEmailPw(''); setShowEmail(true); }}>
            <div className="setting-icon"><Mail size={18} /></div>
            <div className="setting-text"><strong>Change Email</strong><span>{user?.email}</span></div>
            <ChevronRight size={16} color="var(--text-muted)" />
          </div>
          <div className="divider" />
          <div className="divider" />
          <div className="setting-row" onClick={() => { setPhoneError(''); setPhoneSuccess(''); setNewPhone(''); setPhonePw(''); setShowPhone(true); }}>
            <div className="setting-icon"><Phone size={18} /></div>
            <div className="setting-text"><strong>Phone Number</strong><span>For password reset via SMS</span></div>
            <ChevronRight size={16} color="var(--text-muted)" />
          </div>
          <div className="divider" />
          <div className="setting-row" onClick={() => { setPwError(''); setPwSuccess(''); setCurPw(''); setNewPw(''); setConfPw(''); setShowPw(true); }}>
            <div className="setting-icon"><Lock size={18} /></div>
            <div className="setting-text"><strong>Change Password</strong><span>Update your password</span></div>
            <ChevronRight size={16} color="var(--text-muted)" />
          </div>
        </div>

        <p className="section-label">APPEARANCE</p>
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden', marginBottom: 20 }}>
          <div className="setting-row" onClick={toggleTheme} style={{ cursor: 'pointer' }}>
            <div className="setting-icon"><Moon size={18} /></div>
            <div className="setting-text"><strong>Dark Mode</strong><span>{darkMode ? 'On' : 'Off'}</span></div>
            <div style={{ width: 44, height: 26, borderRadius: 13, background: darkMode ? 'var(--primary)' : 'var(--border)', position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}>
              <div style={{ position: 'absolute', top: 3, left: darkMode ? 21 : 3, width: 20, height: 20, borderRadius: 10, background: '#fff', transition: 'left 0.2s' }} />
            </div>
          </div>
        </div>

        <p className="section-label">ABOUT</p>
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden', marginBottom: 20 }}>
          <div className="setting-row">
            <div className="setting-icon" style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)' }}>ℹ️</div>
            <div className="setting-text"><strong>Version</strong><span>FitTime 1.0.0</span></div>
          </div>
        </div>

        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden', marginBottom: 20 }}>
          <div className="setting-row" onClick={handleLogout}>
            <div className="setting-icon danger"><LogOut size={18} /></div>
            <div className="setting-text"><strong style={{ color: 'var(--error)' }}>Sign Out</strong></div>
          </div>
        </div>

        <p className="section-label">DANGER ZONE</p>
        <div style={{ background: 'var(--card)', border: '1.5px solid var(--error)', borderRadius: 14, overflow: 'hidden' }}>
          <div className="setting-row" onClick={() => { setDeleteError(''); setDeletePw(''); setShowDelete(true); }}>
            <div className="setting-icon danger"><Trash2 size={18} /></div>
            <div className="setting-text">
              <strong style={{ color: 'var(--error)' }}>Delete Account</strong>
              <span>Permanently remove your account and all data</span>
            </div>
            <ChevronRight size={16} color="var(--error)" />
          </div>
        </div>
      </div>

      {/* Change Password Modal */}
      <Modal show={showPw} title="Change Password" onClose={() => setShowPw(false)} onSubmit={submitPw} loading={pwLoading} error={pwError} success={pwSuccess}>
        <ModalInput placeholder="Current Password" type="password" value={curPw} onChange={setCurPw} />
        <ModalInput placeholder="New Password" type="password" value={newPw} onChange={setNewPw} />
        <ModalInput placeholder="Confirm New Password" type="password" value={confPw} onChange={setConfPw} />
      </Modal>

      {/* Phone Number Modal */}
      <Modal show={showPhone} title="Update Phone Number" onClose={() => setShowPhone(false)} onSubmit={submitPhone} loading={phoneLoading} error={phoneError} success={phoneSuccess}>
        <ModalInput placeholder="New phone number (e.g. +44 7911 123456)" type="tel" value={newPhone} onChange={setNewPhone} />
        <ModalInput placeholder="Current password (to confirm)" type="password" value={phonePw} onChange={setPhonePw} />
      </Modal>

      {/* Change Email Modal */}
      <Modal show={showEmail} title="Change Email" onClose={() => setShowEmail(false)} onSubmit={submitEmail} loading={emailLoading} error={emailError} success={emailSuccess}>
        <ModalInput placeholder="New Email Address" type="email" value={newEmail} onChange={setNewEmail} />
        <ModalInput placeholder="Current Password (to confirm)" type="password" value={emailPw} onChange={setEmailPw} />
      </Modal>

      {/* Delete Account Modal */}
      {showDelete && (
        <div className="modal-overlay" onClick={() => setShowDelete(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <div style={{ width: 56, height: 56, borderRadius: 28, background: 'rgba(239,68,68,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                <Trash2 size={26} color="var(--error)" />
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--error)', marginBottom: 6 }}>Delete Account</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                This will permanently delete your account, all workouts, progress, and achievements. <strong>This cannot be undone.</strong>
              </p>
            </div>
            <ModalInput placeholder="Enter your password to confirm" type="password" value={deletePw} onChange={setDeletePw} />
            {deleteError && <div className="error-box" style={{ marginTop: 8 }}><AlertCircle size={14} />{deleteError}</div>}
            <div className="modal-buttons">
              <button className="btn-ghost" onClick={() => setShowDelete(false)} disabled={deleteLoading}>Cancel</button>
              <button
                onClick={submitDelete}
                disabled={deleteLoading}
                style={{ flex: 1, height: 46, borderRadius: 12, background: 'var(--error)', color: '#fff', border: 'none', fontWeight: 700, fontSize: 15, cursor: deleteLoading ? 'not-allowed' : 'pointer', opacity: deleteLoading ? 0.7 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
              >
                {deleteLoading ? <span className="spinner" /> : <><Trash2 size={16} /> Delete Forever</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
