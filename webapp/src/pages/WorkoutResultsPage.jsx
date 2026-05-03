import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Clock, List, Repeat, ChevronDown, ChevronUp, CheckCircle, Award, Play } from 'lucide-react';
import { youtubeAPI, workoutAPI } from '../services/api';

const MUSCLE_COLORS = { Chest: '#FF6B00', Back: '#2196F3', Legs: '#4CAF50', Shoulders: '#9C27B0', Arms: '#F44336', Core: '#FF9800' };

function fmtDuration(s) {
  if (!s) return '—';
  const m = Math.floor(s / 60), sec = s % 60;
  if (m === 0) return `${sec}s`;
  if (sec === 0) return `${m}m`;
  return `${m}m ${sec}s`;
}

function ExerciseCard({ ex, index }) {
  const [open, setOpen] = useState(false);
  const [videoId, setVideoId] = useState(null);
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const color = MUSCLE_COLORS[ex.muscle_group] || '#FF6B00';

  const handleToggle = async () => {
    const next = !open;
    setOpen(next);
    if (next && videoId === null && !videoError) {
      setVideoLoading(true);
      try {
        const res = await youtubeAPI.getExerciseVideo(ex.name);
        setVideoId(res.data.videoId);
      } catch {
        setVideoError(true);
      } finally {
        setVideoLoading(false);
      }
    }
  };

  return (
    <div className="card" style={{ marginBottom: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        <div style={{ width: 30, height: 30, borderRadius: 15, background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontWeight: 800, fontSize: 13, color: '#fff' }}>{index + 1}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 16 }}>{ex.name}</div>
          <span className="tag" style={{ background: `${color}22`, color, fontSize: 11, marginTop: 3 }}>{ex.muscle_group}</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', background: 'var(--bg)', borderRadius: 8, padding: '10px 0' }}>
        {[['Sets', ex.sets], ['Reps', ex.reps], ['Rest', `${ex.rest_seconds}s`], ['Time', fmtDuration(ex.duration_seconds)]].map(([label, value]) => (
          <div key={label} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 18, fontWeight: 900 }}>{value}</div>
            <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 2 }}>{label}</div>
          </div>
        ))}
      </div>

      <button onClick={handleToggle} style={{
        display: 'flex', alignItems: 'center', gap: 4, marginTop: 10, paddingTop: 10,
        borderTop: '1px solid var(--border)', width: '100%',
        background: 'none', border: 'none',
        color: 'var(--primary)', fontSize: 13, fontWeight: 600, cursor: 'pointer',
      }}>
        {open ? 'Hide' : 'Instructions & Demo'} {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>

      {open && (
        <div style={{ marginTop: 10 }}>
          {ex.instructions && (
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, background: 'var(--bg)', padding: 12, borderRadius: 8, marginBottom: 10 }}>
              {ex.instructions}
            </p>
          )}
          {videoLoading && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 60, color: 'var(--text-muted)', fontSize: 13 }}>
              <span className="spinner" style={{ width: 20, height: 20, marginRight: 8 }} /> Loading video...
            </div>
          )}
          {videoId && !videoLoading && (
            <div style={{ borderRadius: 10, overflow: 'hidden', aspectRatio: '16/9' }}>
              <iframe
                width="100%"
                height="100%"
                src={`https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`}
                title={`${ex.name} tutorial`}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{ display: 'block' }}
              />
            </div>
          )}
          {videoError && !videoLoading && (
            <p style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', padding: '8px 0' }}>
              Could not load video. Check your internet connection.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default function WorkoutResultsPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { workout } = state || {};
  const [marking, setMarking] = useState(false);

  const markDone = async () => {
    setMarking(true);
    try { await workoutAPI.complete(workout.id); } catch {}
    navigate('/');
  };

  if (!workout) return (
    <div style={{ padding: 24 }}>
      <p style={{ color: 'var(--text-secondary)' }}>No workout data. <button onClick={() => navigate('/')} style={{ color: 'var(--primary)', background: 'none', border: 'none', cursor: 'pointer' }}>Go Home</button></p>
    </div>
  );

  const exercises = workout.exercises || [];
  const totalSets = exercises.reduce((s, e) => s + e.sets, 0);

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 20px', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, background: 'var(--bg)', zIndex: 10 }}>
        <button onClick={() => navigate('/')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text)', display: 'flex' }}><ArrowLeft size={24} /></button>
        <span style={{ flex: 1, fontWeight: 700, fontSize: 18 }}>Your Workout</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'var(--primary-faded)', borderRadius: 20, padding: '4px 10px', color: 'var(--primary)', fontSize: 13, fontWeight: 700 }}>
          <Clock size={14} />{Math.round(workout.total_duration_minutes)}m
        </span>
      </div>

      <div style={{ padding: '16px 20px 32px' }}>
        {/* Summary */}
        <div className="card" style={{ marginBottom: 12 }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 14 }}>{workout.workout_name}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 14 }}>
            {[[List, exercises.length, 'Exercises'], [Repeat, totalSets, 'Total Sets'], [Clock, Math.round(workout.total_duration_minutes), 'Minutes']].map(([Icon, v, l]) => (
              <div key={l} style={{ textAlign: 'center' }}>
                <Icon size={18} color="var(--primary)" style={{ margin: '0 auto 4px', display: 'block' }} />
                <div style={{ fontSize: 22, fontWeight: 900 }}>{v}</div>
                <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{l}</div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {(workout.muscle_groups || []).map(mg => (
              <span key={mg} className="tag" style={{ background: `${MUSCLE_COLORS[mg] || '#FF6B00'}20`, color: MUSCLE_COLORS[mg] || 'var(--primary)' }}>{mg}</span>
            ))}
          </div>
        </div>

        <div className="success-box" style={{ marginBottom: 16 }}>
          <CheckCircle size={16} /> Workout ready — start when you are!
        </div>

        <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 12 }}>Exercises</h3>
        {exercises.map((ex, i) => <ExerciseCard key={i} ex={ex} index={i} />)}

        <button className="btn-primary" onClick={() => navigate('/workout-active', { state: { workout } })} style={{ marginTop: 8 }}>
          <Play size={20} fill="white" /> Start Workout
        </button>
        <button onClick={markDone} disabled={marking} style={{ width: '100%', marginTop: 10, color: 'var(--text-secondary)', fontSize: 14, fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}>
          {marking ? 'Saving...' : 'Already done it — mark complete'}
        </button>
      </div>
    </div>
  );
}
