import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle, SkipForward, X, ChevronRight, Award } from 'lucide-react';
import { workoutAPI } from '../services/api';

const MUSCLE_COLORS = { Chest: '#FF6B00', Back: '#2196F3', Legs: '#4CAF50', Shoulders: '#9C27B0', Arms: '#F44336', Core: '#FF9800' };

function pad(n) { return String(n).padStart(2, '0'); }
function fmtTime(s) { return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`; }

export default function ActiveWorkoutPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const workout = state?.workout;

  const exercises = workout?.exercises || [];
  const [exIdx, setExIdx] = useState(0);
  const [setIdx, setSetIdx] = useState(0);        // current set (0-based)
  const [phase, setPhase] = useState('exercise'); // 'exercise' | 'rest' | 'done'
  const [restSeconds, setRestSeconds] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [achievements, setAchievements] = useState([]);
  const timerRef = useRef(null);
  const restRef = useRef(null);

  const ex = exercises[exIdx] || {};
  const color = MUSCLE_COLORS[ex.muscle_group] || '#FF6B00';
  const totalSets = exercises.reduce((s, e) => s + e.sets, 0);
  const completedSets = exercises.slice(0, exIdx).reduce((s, e) => s + e.sets, 0) + setIdx;
  const progress = totalSets > 0 ? completedSets / totalSets : 0;

  // Workout elapsed timer
  useEffect(() => {
    timerRef.current = setInterval(() => setElapsed(e => e + 1), 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  // Rest countdown
  useEffect(() => {
    clearInterval(restRef.current);
    if (phase === 'rest') {
      restRef.current = setInterval(() => {
        setRestSeconds(s => {
          if (s <= 1) { clearInterval(restRef.current); advanceAfterRest(); return 0; }
          return s - 1;
        });
      }, 1000);
    }
    return () => clearInterval(restRef.current);
  }, [phase]);

  const advanceAfterRest = useCallback(() => {
    setPhase('exercise');
  }, []);

  const completeSet = async () => {
    const isLastSet = setIdx >= ex.sets - 1;
    const isLastEx = exIdx >= exercises.length - 1;

    if (isLastSet && isLastEx) {
      clearInterval(timerRef.current);
      try {
        const res = await workoutAPI.complete(workout.id);
        setAchievements(res.data.new_achievements || []);
      } catch {}
      setPhase('done');
      return;
    }

    if (isLastSet) {
      setExIdx(i => i + 1);
      setSetIdx(0);
      setRestSeconds(ex.rest_seconds || 60);
      setPhase('rest');
    } else {
      setSetIdx(s => s + 1);
      setRestSeconds(ex.rest_seconds || 60);
      setPhase('rest');
    }
  };

  const skipRest = () => {
    clearInterval(restRef.current);
    setPhase('exercise');
  };

  const skipExercise = () => {
    clearInterval(restRef.current);
    const isLastEx = exIdx >= exercises.length - 1;
    if (isLastEx) {
      clearInterval(timerRef.current);
      setPhase('done');
    } else {
      setExIdx(i => i + 1);
      setSetIdx(0);
      setPhase('exercise');
    }
  };

  const quit = () => {
    if (window.confirm('Quit this workout?')) navigate('/');
  };

  if (!workout) return (
    <div style={{ padding: 24 }}>
      <p style={{ color: 'var(--text-secondary)' }}>No workout data. <button onClick={() => navigate('/')} style={{ color: 'var(--primary)', background: 'none', border: 'none', cursor: 'pointer' }}>Go Home</button></p>
    </div>
  );

  // ── DONE screen ───────────────────────────────────────────────
  if (phase === 'done') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: 32, textAlign: 'center' }}>
        <div style={{ width: 96, height: 96, borderRadius: 48, background: 'var(--primary-faded)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
          <CheckCircle size={52} color="var(--primary)" />
        </div>
        <h2 style={{ fontSize: 28, fontWeight: 900, marginBottom: 8 }}>Workout Complete!</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: 16, marginBottom: 4 }}>{workout.workout_name}</p>
        <p style={{ color: 'var(--primary)', fontSize: 22, fontWeight: 800, marginBottom: 32 }}>{fmtTime(elapsed)}</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, width: '100%', maxWidth: 320, marginBottom: 32 }}>
          {[
            ['Exercises', exercises.length],
            ['Total Sets', totalSets],
            ['Time', fmtTime(elapsed)],
            ['Muscle Groups', workout.muscle_groups?.length ?? 0],
          ].map(([label, value]) => (
            <div key={label} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 12, padding: 16, textAlign: 'center' }}>
              <div style={{ fontSize: 22, fontWeight: 900 }}>{value}</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>{label}</div>
            </div>
          ))}
        </div>
        {achievements.length > 0 && (
          <div style={{ background: '#1A1500', border: '1.5px solid var(--warning)', borderRadius: 14, padding: 16, width: '100%', maxWidth: 320, marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <Award size={18} color="var(--warning)" />
              <span style={{ color: 'var(--warning)', fontWeight: 700, fontSize: 15 }}>Achievement Unlocked!</span>
            </div>
            {achievements.map(a => (
              <p key={a.key} style={{ color: 'var(--text)', fontSize: 14, marginTop: 4 }}>
                {a.title} — {a.description}
              </p>
            ))}
          </div>
        )}
        <button className="btn-primary" style={{ width: '100%', maxWidth: 320 }} onClick={() => navigate('/')}>Back to Home</button>
      </div>
    );
  }

  // ── REST screen ───────────────────────────────────────────────
  if (phase === 'rest') {
    const nextEx = setIdx >= ex.sets - 1 ? exercises[exIdx + 1] : ex;
    const nextSetLabel = setIdx >= ex.sets - 1 ? `Set 1 of ${nextEx?.sets}` : `Set ${setIdx + 2} of ${ex.sets}`;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: 28, textAlign: 'center' }}>
        <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 16 }}>Rest</p>

        {/* Countdown circle */}
        <div style={{ position: 'relative', width: 180, height: 180, marginBottom: 28 }}>
          <svg width="180" height="180" style={{ transform: 'rotate(-90deg)' }}>
            <circle cx="90" cy="90" r="80" fill="none" stroke="var(--surface)" strokeWidth="10" />
            <circle cx="90" cy="90" r="80" fill="none" stroke="var(--primary)" strokeWidth="10"
              strokeDasharray={`${2 * Math.PI * 80}`}
              strokeDashoffset={`${2 * Math.PI * 80 * (1 - restSeconds / (ex.rest_seconds || 60))}`}
              strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1s linear' }}
            />
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontSize: 44, fontWeight: 900, color: 'var(--text)' }}>{restSeconds}</span>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>seconds</span>
          </div>
        </div>

        {nextEx && (
          <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: 16, width: '100%', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
            <div>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Up next</p>
              <p style={{ fontWeight: 700, fontSize: 16 }}>{nextEx.name}</p>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{nextSetLabel}</p>
            </div>
            <ChevronRight size={20} color="var(--text-muted)" style={{ marginLeft: 'auto' }} />
          </div>
        )}

        <button className="btn-primary" onClick={skipRest} style={{ width: '100%' }}>
          <SkipForward size={18} /> Skip Rest
        </button>
      </div>
    );
  }

  // ── EXERCISE screen ───────────────────────────────────────────
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', padding: '0 0 32px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
        <button onClick={quit} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}>
          <X size={22} />
        </button>
        <span style={{ fontWeight: 700, fontSize: 15 }}>{fmtTime(elapsed)}</span>
        <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>{exIdx + 1}/{exercises.length}</span>
      </div>

      {/* Progress bar */}
      <div style={{ height: 4, background: 'var(--surface)' }}>
        <div style={{ height: '100%', background: 'var(--primary)', width: `${progress * 100}%`, transition: 'width 0.4s ease' }} />
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '28px 24px', textAlign: 'center' }}>
        {/* Muscle tag */}
        <span className="tag" style={{ background: `${color}22`, color, fontSize: 12, marginBottom: 16 }}>{ex.muscle_group}</span>

        {/* Exercise name */}
        <h2 style={{ fontSize: 28, fontWeight: 900, marginBottom: 8, lineHeight: 1.2 }}>{ex.name}</h2>

        {/* Set indicator */}
        <p style={{ fontSize: 16, color: 'var(--text-secondary)', marginBottom: 28, fontWeight: 600 }}>
          Set {setIdx + 1} of {ex.sets}
        </p>

        {/* Set dots */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 32 }}>
          {Array.from({ length: ex.sets }).map((_, i) => (
            <div key={i} style={{
              width: 14, height: 14, borderRadius: 7,
              background: i < setIdx ? 'var(--primary)' : i === setIdx ? color : 'var(--surface)',
              border: i === setIdx ? `2px solid ${color}` : 'none',
              transition: 'all 0.2s',
            }} />
          ))}
        </div>

        {/* Reps */}
        <div style={{ background: 'var(--card)', border: `2px solid ${color}`, borderRadius: 20, padding: '24px 48px', marginBottom: 12 }}>
          <div style={{ fontSize: 64, fontWeight: 900, color, lineHeight: 1 }}>{ex.reps}</div>
          <div style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 4 }}>reps</div>
        </div>

        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 32 }}>
          {ex.rest_seconds}s rest after this set
        </p>

        {/* Instructions */}
        {ex.instructions && (
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, background: 'var(--surface)', borderRadius: 12, padding: '12px 16px', marginBottom: 32, textAlign: 'left' }}>
            {ex.instructions}
          </p>
        )}
      </div>

      {/* Action buttons */}
      <div style={{ padding: '0 24px', display: 'flex', gap: 12 }}>
        <button onClick={skipExercise} style={{
          height: 52, borderRadius: 14, border: '1.5px solid var(--border)',
          background: 'var(--card)', color: 'var(--text-secondary)',
          fontWeight: 700, fontSize: 14, cursor: 'pointer', padding: '0 20px',
          display: 'flex', alignItems: 'center', gap: 6,
        }}>
          <SkipForward size={16} /> Skip
        </button>
        <button className="btn-primary" style={{ flex: 1, height: 52 }} onClick={completeSet}>
          <CheckCircle size={20} /> Set Done
        </button>
      </div>
    </div>
  );
}
