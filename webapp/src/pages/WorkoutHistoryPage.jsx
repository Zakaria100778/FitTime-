import React, { useState, useEffect } from 'react';
import { Dumbbell, Clock, List, ChevronDown, ChevronUp, RefreshCw, Play } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { workoutAPI } from '../services/api';

const MUSCLE_COLORS = { Chest: '#FF6B00', Back: '#2196F3', Legs: '#4CAF50', Shoulders: '#9C27B0', Arms: '#F44336', Core: '#FF9800' };

function fmtDate(d) {
  const date = new Date(d), today = new Date(), yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function WorkoutCard({ workout }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const exercises = Array.isArray(workout.exercises) ? workout.exercises : (JSON.parse(workout.exercises || '[]'));

  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }} onClick={() => setOpen(v => !v)} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
        <div style={{ width: 40, height: 40, borderRadius: 20, background: 'var(--primary-faded)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Dumbbell size={18} color="var(--primary)" />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: 15, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{workout.workout_name}</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
            {fmtDate(workout.created_at)} · {new Date(workout.created_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>
        {open ? <ChevronUp size={18} color="var(--text-muted)" /> : <ChevronDown size={18} color="var(--text-muted)" />}
      </div>

      <div style={{ display: 'flex', gap: 16, marginBottom: 10 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: 'var(--text-secondary)' }}>
          <Clock size={13} />{Math.round(workout.total_duration_minutes)} min
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: 'var(--text-secondary)' }}>
          <List size={13} />{exercises.length} exercises
        </span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {(workout.muscle_groups || []).map(mg => (
          <span key={mg} className="tag" style={{ background: `${MUSCLE_COLORS[mg] || '#FF6B00'}20`, color: MUSCLE_COLORS[mg] || 'var(--primary)' }}>{mg}</span>
        ))}
      </div>

      {open && (
        <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
          {exercises.map((ex, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 8, alignItems: 'flex-start' }}>
              <div style={{ width: 8, height: 8, borderRadius: 4, background: MUSCLE_COLORS[ex.muscle_group] || 'var(--primary)', marginTop: 5, flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{ex.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{ex.sets} × {ex.reps} reps · {ex.rest_seconds}s rest</div>
              </div>
            </div>
          ))}
          <button
            onClick={() => navigate('/workout-active', { state: { workout: { ...workout, exercises } } })}
            style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 12, color: 'var(--primary)', fontWeight: 700, fontSize: 14, background: 'var(--primary-faded)', border: 'none', borderRadius: 10, padding: '10px 16px', cursor: 'pointer', width: '100%', justifyContent: 'center' }}
          >
            <Play size={15} fill="var(--primary)" /> Do Again
          </button>
        </div>
      )}
    </div>
  );
}

export default function WorkoutHistoryPage() {
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchHistory = async () => {
    setLoading(true); setError('');
    try {
      const res = await workoutAPI.getHistory();
      setWorkouts(res.data.workouts);
    } catch { setError('Failed to load history.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchHistory(); }, []);

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1>History</h1>
          <p>{workouts.length} workout{workouts.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={fetchHistory} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', display: 'flex' }}><RefreshCw size={18} /></button>
      </div>

      <div className="page-body">
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}><span className="spinner" style={{ width: 32, height: 32, borderWidth: 3 }} /></div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: 48 }}>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>{error}</p>
            <button className="btn-ghost" onClick={fetchHistory}>Try Again</button>
          </div>
        ) : workouts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 48 }}>
            <div style={{ width: 72, height: 72, borderRadius: 36, background: 'var(--card)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <Dumbbell size={32} color="var(--text-muted)" />
            </div>
            <p style={{ fontWeight: 700, fontSize: 18, marginBottom: 6 }}>No workouts yet</p>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Generate your first workout on the Home tab!</p>
          </div>
        ) : (
          workouts.map(w => <WorkoutCard key={w.id} workout={w} />)
        )}
      </div>
    </div>
  );
}
