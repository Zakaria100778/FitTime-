import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, Zap, Minus, Plus, AlertCircle, Clock, Target, Check, Sparkles } from 'lucide-react';
import { GiMuscularTorso, GiLeg, GiShoulderArmor, GiBiceps, GiAbdominalArmor } from 'react-icons/gi';

const BackMusclesIcon = ({ size = 26, color }) => (
  <img src="/back.png" alt="Back" width={size} height={size} style={{ objectFit: 'contain', filter: color && color !== 'currentColor' ? `opacity(1)` : undefined }} />
);
import { workoutAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const MUSCLES = [
  { name: 'Chest',     color: '#FF6B00', Icon: GiMuscularTorso },
  { name: 'Back',      color: '#2196F3', Icon: BackMusclesIcon },
  { name: 'Legs',      color: '#4CAF50', Icon: GiLeg },
  { name: 'Shoulders', color: '#9C27B0', Icon: GiShoulderArmor },
  { name: 'Arms',      color: '#F44336', Icon: GiBiceps },
  { name: 'Core',      color: '#FF9800', Icon: GiAbdominalArmor },
];

const PRESETS = [15, 30, 45, 60, 90];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function HomePage() {
  const [minutes, setMinutes] = useState(30);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showOnboarding, setShowOnboarding] = useState(() => !localStorage.getItem('fittime_onboarded'));
  const { user } = useAuth();
  const navigate = useNavigate();

  const dismissOnboarding = () => {
    localStorage.setItem('fittime_onboarded', '1');
    setShowOnboarding(false);
  };

  const toggleMuscle = (name) => setSelected(p => p.includes(name) ? p.filter(m => m !== name) : [...p, name]);
  const adjust = (d) => setMinutes(p => Math.min(120, Math.max(5, p + d)));

  const generate = async () => {
    if (selected.length === 0) { setError('Please select at least one muscle group'); return; }
    setError('');
    setLoading(true);
    try {
      const res = await workoutAPI.generate(minutes, selected);
      navigate('/workout-results', { state: { workout: res.data.workout, stats: res.data.stats, newAchievements: res.data.new_achievements } });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate workout. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '16px 20px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20, paddingTop: 8 }}>
        <img src="/logo.png" alt="FitTime" style={{ width: 36, height: 36, objectFit: 'contain' }} />
        <span style={{ fontWeight: 900, fontSize: 20, flex: 1 }}>FitTime</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'var(--primary-faded)', borderRadius: 20, padding: '4px 10px' }}>
          <Flame size={16} color="var(--primary)" />
          <span style={{ color: 'var(--primary)', fontWeight: 700, fontSize: 14 }}>{user?.streak ?? 0}</span>
        </div>
      </div>

      <h2 style={{ fontSize: 22, fontWeight: 700 }}>{getGreeting()}, {user?.username}!</h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 28, marginTop: 2 }}>What are we training today?</p>

      {showOnboarding && (
        <div style={{ background: 'linear-gradient(135deg, #CC5200, #FF6B00)', borderRadius: 16, padding: 16, marginBottom: 20, position: 'relative' }}>
          <button onClick={dismissOnboarding} style={{ position: 'absolute', top: 10, right: 12, color: 'rgba(255,255,255,0.7)', fontSize: 18, lineHeight: 1 }}>✕</button>
          <p style={{ color: '#fff', fontWeight: 800, fontSize: 16, marginBottom: 6 }}>Welcome to FitTime!</p>
          <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, lineHeight: 1.5 }}>
            Pick how long you have and which muscles to train, then tap <strong>Generate Workout</strong>. Your personalised workout is ready in seconds.
          </p>
        </div>
      )}

      {error && <div className="error-box" style={{ marginBottom: 16 }}><AlertCircle size={16} />{error}</div>}

      {/* Time Selector */}
      <section style={{ marginBottom: 28 }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 16, fontWeight: 700, marginBottom: 12 }}>
          <Clock size={17} color="var(--primary)" /> Available Time
        </h3>

        <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
          {PRESETS.map(t => (
            <button key={t} onClick={() => setMinutes(t)} style={{
              flex: 1, height: 36, borderRadius: 8,
              border: `1.5px solid ${minutes === t ? 'var(--primary)' : 'var(--border)'}`,
              background: minutes === t ? 'var(--primary-faded)' : 'var(--card)',
              color: minutes === t ? 'var(--primary)' : 'var(--text-secondary)',
              fontWeight: 700, fontSize: 12, cursor: 'pointer',
            }}>{t}m</button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={() => adjust(-5)} disabled={minutes <= 5} style={{
            width: 48, height: 48, borderRadius: 24,
            background: 'var(--card)', border: '1px solid var(--border)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: minutes <= 5 ? 'not-allowed' : 'pointer',
            color: minutes <= 5 ? 'var(--text-muted)' : 'var(--text)',
          }}><Minus size={20} /></button>

          <div style={{
            flex: 1, height: 68, borderRadius: 12,
            background: 'linear-gradient(90deg, #CC5200, #FF6B00)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          }}>
            <span style={{ fontSize: 32, fontWeight: 900, color: '#fff', lineHeight: 1 }}>{minutes}</span>
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.8)', fontWeight: 600 }}>minutes</span>
          </div>

          <button onClick={() => adjust(5)} disabled={minutes >= 120} style={{
            width: 48, height: 48, borderRadius: 24,
            background: 'var(--card)', border: '1px solid var(--border)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: minutes >= 120 ? 'not-allowed' : 'pointer',
            color: minutes >= 120 ? 'var(--text-muted)' : 'var(--text)',
          }}><Plus size={20} /></button>
        </div>
      </section>

      {/* Muscle Groups */}
      <section style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 16, fontWeight: 700 }}>
            <Target size={17} color="var(--primary)" /> Target Muscles
          </h3>
          {selected.length > 0 && (
            <button onClick={() => setSelected([])} style={{ color: 'var(--primary)', fontSize: 13, fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}>Clear</button>
          )}
        </div>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>
          {selected.length === 0 ? 'Select one or more muscle groups' : `${selected.length} selected`}
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
          {MUSCLES.map(({ name, color, Icon }) => {
            const active = selected.includes(name);
            return (
              <button key={name} onClick={() => toggleMuscle(name)} style={{
                padding: '14px 8px',
                background: active ? `${color}18` : 'var(--card)',
                border: `1.5px solid ${active ? color : 'var(--border)'}`,
                borderRadius: 12, cursor: 'pointer',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                position: 'relative', transition: 'all 0.15s',
              }}>
                <div style={{ width: 44, height: 44, borderRadius: 22, background: active ? `${color}25` : 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={26} color={active ? color : 'var(--text-muted)'} />
                </div>
                <span style={{ fontSize: 12, fontWeight: 700, color: active ? color : 'var(--text-secondary)' }}>{name}</span>
                {active && (
                  <div style={{ position: 'absolute', top: 6, right: 6, width: 18, height: 18, borderRadius: 9, background: color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Check size={11} color="#fff" strokeWidth={3} />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>

      <button className="btn-primary" onClick={generate} disabled={loading || selected.length === 0} style={{ fontSize: 17, height: 56 }}>
        {loading ? <><span className="spinner" /> Generating with AI...</> : <><Zap size={20} /> Generate Workout</>}
      </button>
      <p style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, fontSize: 12, color: 'var(--text-muted)', marginTop: 10 }}>
        <Sparkles size={13} /> Powered by AI — workouts tailored to your exact time
      </p>
    </div>
  );
}
