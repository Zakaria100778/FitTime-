import React, { useState, useEffect } from 'react';
import { Flame, Dumbbell, Clock, Trophy, Crown, Zap, Target, Timer, Swords, Star, Check } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { userAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

// Map achievement keys to lucide icons
const ACHIEVEMENT_ICONS = {
  first_workout: Trophy,
  streak_7:      Flame,
  streak_14:     Crown,
  workouts_10:   Dumbbell,
  workouts_30:   Swords,
  quick_burn:    Zap,
  full_body:     Target,
  endurance:     Timer,
};

function AchievementCard({ achievement }) {
  const Icon = ACHIEVEMENT_ICONS[achievement.key] || Trophy;
  return (
    <div className={`achievement-card ${achievement.unlocked ? '' : 'locked'}`}>
      <div style={{ width: 44, height: 44, borderRadius: 22, background: achievement.unlocked ? 'var(--primary-faded)' : 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px' }}>
        <Icon size={22} color={achievement.unlocked ? 'var(--primary)' : 'var(--text-muted)'} />
      </div>
      <div className="title">{achievement.title}</div>
      <div className="desc">{achievement.description}</div>
      {achievement.unlocked && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, marginTop: 6, color: 'var(--success)', fontSize: 11, fontWeight: 600 }}>
          <Check size={12} /> Unlocked
        </div>
      )}
    </div>
  );
}

export default function ProfilePage() {
  const [data, setData] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    Promise.all([userAPI.getProfile(), userAPI.getProgress()])
      .then(([profileRes, progressRes]) => {
        setData(profileRes.data);
        setProgress(progressRes.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const initials = (user?.username || 'U').slice(0, 2).toUpperCase();
  const unlocked = data?.achievements?.filter(a => a.unlocked).length ?? 0;
  const memberSince = data?.user?.created_at
    ? new Date(data.user.created_at).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
    : '';

  return (
    <div>
      <div className="page-header"><h1>Profile</h1></div>
      <div className="page-body">
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}><span className="spinner" style={{ width: 32, height: 32, borderWidth: 3 }} /></div>
        ) : (
          <>
            <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 20, padding: '24px 16px', textAlign: 'center', marginBottom: 14 }}>
              <div style={{ width: 80, height: 80, borderRadius: 40, background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 900, color: '#fff', margin: '0 auto 12px' }}>{initials}</div>
              <h2 style={{ fontSize: 20, fontWeight: 800 }}>{data?.user?.username || user?.username}</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 3 }}>{data?.user?.email}</p>
              {data?.user?.fitness_level && (
                <span style={{
                  display: 'inline-block', marginTop: 8, padding: '3px 12px',
                  borderRadius: 20, fontSize: 12, fontWeight: 700,
                  background: data.user.fitness_level === 'advanced' ? 'rgba(244,67,54,0.12)' : data.user.fitness_level === 'intermediate' ? 'rgba(255,107,0,0.12)' : 'rgba(76,175,80,0.12)',
                  color: data.user.fitness_level === 'advanced' ? '#F44336' : data.user.fitness_level === 'intermediate' ? 'var(--primary)' : '#4CAF50',
                }}>
                  {data.user.fitness_level === 'beginner' ? '🌱' : data.user.fitness_level === 'intermediate' ? '💪' : '🔥'} {data.user.fitness_level.charAt(0).toUpperCase() + data.user.fitness_level.slice(1)}
                </span>
              )}
              {memberSince && <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 6 }}>Member since {memberSince}</p>}
            </div>

            <div className="stats-row">
              <div className="stat-card">
                <Flame size={20} color="#FF6B00" style={{ margin: '0 auto 4px', display: 'block' }} />
                <div className="value">{data?.user?.streak ?? 0}</div>
                <div className="label">Streak</div>
              </div>
              <div className="stat-card">
                <Dumbbell size={20} color="var(--primary)" style={{ margin: '0 auto 4px', display: 'block' }} />
                <div className="value">{data?.user?.total_workouts ?? 0}</div>
                <div className="label">Workouts</div>
              </div>
              <div className="stat-card">
                <Clock size={20} color="#2196F3" style={{ margin: '0 auto 4px', display: 'block' }} />
                <div className="value">{data?.stats?.total_minutes ?? 0}</div>
                <div className="label">Minutes</div>
              </div>
              <div className="stat-card">
                <Trophy size={20} color="#FFC107" style={{ margin: '0 auto 4px', display: 'block' }} />
                <div className="value">{unlocked}/{data?.achievements?.length ?? 0}</div>
                <div className="label">Badges</div>
              </div>
            </div>

            {data?.user?.longest_streak > 1 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#1A1500', borderRadius: 8, padding: '8px 12px', marginBottom: 16 }}>
                <Star size={14} color="#FFC107" fill="#FFC107" />
                <span style={{ color: '#FFC107', fontSize: 13, fontWeight: 600 }}>Best streak: {data.user.longest_streak} days</span>
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 8 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700 }}>Achievements</h3>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{unlocked} of {data?.achievements?.length ?? 0} unlocked</span>
            </div>

            <div className="achievement-grid">
              {(data?.achievements || []).map(a => <AchievementCard key={a.key} achievement={a} />)}
            </div>

            {/* Progress Charts */}
            {progress && (
              <>
                <h3 style={{ fontSize: 18, fontWeight: 700, marginTop: 24, marginBottom: 12 }}>Weekly Activity</h3>
                {progress.weekly.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 20 }}>No workouts in the last 8 weeks.</p>
                ) : (
                  <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, padding: '16px 8px', marginBottom: 16 }}>
                    <ResponsiveContainer width="100%" height={160}>
                      <BarChart data={progress.weekly.map(w => ({
                        week: new Date(w.week).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
                        workouts: parseInt(w.count),
                        minutes: Math.round(parseFloat(w.minutes)),
                      }))}>
                        <XAxis dataKey="week" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis allowDecimals={false} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} width={24} />
                        <Tooltip
                          contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13 }}
                          labelStyle={{ color: 'var(--text)', fontWeight: 700 }}
                          formatter={(v) => [v, 'Workouts']}
                        />
                        <Bar dataKey="workouts" radius={[6, 6, 0, 0]}>
                          {progress.weekly.map((_, i) => (
                            <Cell key={i} fill={i === progress.weekly.length - 1 ? '#FF6B00' : '#FF6B0055'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}

                {progress.muscles.length > 0 && (
                  <>
                    <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>Muscle Groups Trained</h3>
                    <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, padding: '16px 8px', marginBottom: 16 }}>
                      <ResponsiveContainer width="100%" height={180}>
                        <BarChart layout="vertical" data={progress.muscles.map(m => ({ muscle: m.muscle, count: parseInt(m.count) }))}>
                          <XAxis type="number" allowDecimals={false} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                          <YAxis type="category" dataKey="muscle" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} width={72} />
                          <Tooltip
                            contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13 }}
                            formatter={(v) => [v, 'Sessions']}
                          />
                          <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                            {progress.muscles.map((m, i) => {
                              const colors = { Chest: '#FF6B00', Back: '#2196F3', Legs: '#4CAF50', Shoulders: '#9C27B0', Arms: '#F44336', Core: '#FF9800' };
                              return <Cell key={i} fill={colors[m.muscle] || '#FF6B00'} />;
                            })}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
