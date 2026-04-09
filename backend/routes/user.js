const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

const ALL_ACHIEVEMENTS = [
  { key: 'first_workout', title: 'First Step', description: 'Complete your first workout', icon: '🏆' },
  { key: 'streak_7', title: 'On Fire', description: '7-day workout streak', icon: '🔥' },
  { key: 'streak_14', title: 'Streak Master', description: '14-day workout streak', icon: '👑' },
  { key: 'workouts_10', title: 'Dedicated', description: 'Complete 10 workouts', icon: '💪' },
  { key: 'workouts_30', title: 'Warrior', description: 'Complete 30 workouts', icon: '⚔️' },
  { key: 'quick_burn', title: 'Quick Burner', description: 'Complete a workout in 15 minutes or less', icon: '⚡' },
  { key: 'full_body', title: 'Full Body', description: 'Train all 6 muscle groups', icon: '🎯' },
  { key: 'endurance', title: 'Endurance', description: 'Complete a workout over 60 minutes', icon: '🏃' },
];

// GET /api/user/profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const userResult = await pool.query(
      `SELECT id, username, email, streak, longest_streak, total_workouts, last_workout_date, fitness_level, created_at
       FROM users WHERE id = $1`,
      [req.user.id]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const user = userResult.rows[0];

    const achievementsResult = await pool.query(
      'SELECT achievement_key, achieved_at FROM achievements WHERE user_id = $1',
      [req.user.id]
    );

    const unlockedMap = {};
    achievementsResult.rows.forEach(a => {
      unlockedMap[a.achievement_key] = a.achieved_at;
    });

    const achievements = ALL_ACHIEVEMENTS.map(a => ({
      ...a,
      unlocked: !!unlockedMap[a.key],
      achieved_at: unlockedMap[a.key] || null,
    }));

    const timeResult = await pool.query(
      'SELECT COALESCE(SUM(total_duration_minutes), 0) AS total_minutes FROM workout_sessions WHERE user_id = $1',
      [req.user.id]
    );

    res.json({
      user,
      achievements,
      stats: {
        total_minutes: Math.round(parseFloat(timeResult.rows[0].total_minutes)),
      },
    });
  } catch (err) {
    console.error('Get profile error:', err);
    res.status(500).json({ message: 'Failed to fetch profile' });
  }
});

// PUT /api/user/change-email
router.put('/change-email', authenticateToken, async (req, res) => {
  const { newEmail, password } = req.body;

  if (!newEmail || !password) {
    return res.status(400).json({ message: 'New email and password are required' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(newEmail)) {
    return res.status(400).json({ message: 'Invalid email format' });
  }

  try {
    const userResult = await pool.query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
    const isMatch = await bcrypt.compare(password, userResult.rows[0].password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Incorrect password' });
    }

    const existing = await pool.query(
      'SELECT id FROM users WHERE email = $1 AND id != $2',
      [newEmail.toLowerCase(), req.user.id]
    );
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'Email already in use' });
    }

    await pool.query('UPDATE users SET email = $1 WHERE id = $2', [newEmail.toLowerCase(), req.user.id]);
    res.json({ message: 'Email updated successfully' });
  } catch (err) {
    console.error('Change email error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/user/phone
router.put('/phone', authenticateToken, async (req, res) => {
  const { phone, password } = req.body;
  if (!password) return res.status(400).json({ message: 'Password is required to confirm' });

  const clean = phone ? phone.replace(/\s+/g, '') : null;

  try {
    const userResult = await pool.query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
    const isMatch = await bcrypt.compare(password, userResult.rows[0].password_hash);
    if (!isMatch) return res.status(401).json({ message: 'Incorrect password' });

    await pool.query('UPDATE users SET phone_number = $1 WHERE id = $2', [clean, req.user.id]);
    res.json({ message: clean ? 'Phone number updated' : 'Phone number removed' });
  } catch (err) {
    console.error('Update phone error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/user/progress
router.get('/progress', authenticateToken, async (req, res) => {
  try {
    // Workouts per day for the last 8 weeks
    const weeklyResult = await pool.query(
      `SELECT
         DATE_TRUNC('week', created_at) AS week,
         COUNT(*) AS count,
         COALESCE(SUM(total_duration_minutes), 0) AS minutes
       FROM workout_sessions
       WHERE user_id = $1 AND created_at >= NOW() - INTERVAL '8 weeks'
       GROUP BY week ORDER BY week`,
      [req.user.id]
    );

    // Muscle group frequency (all time)
    const muscleResult = await pool.query(
      `SELECT UNNEST(muscle_groups) AS muscle, COUNT(*) AS count
       FROM workout_sessions WHERE user_id = $1
       GROUP BY muscle ORDER BY count DESC`,
      [req.user.id]
    );

    res.json({
      weekly: weeklyResult.rows,
      muscles: muscleResult.rows,
    });
  } catch (err) {
    console.error('Progress error:', err);
    res.status(500).json({ message: 'Failed to fetch progress' });
  }
});

// DELETE /api/user/account
router.delete('/account', authenticateToken, async (req, res) => {
  const { password } = req.body;
  if (!password) return res.status(400).json({ message: 'Password is required to confirm' });

  try {
    const userResult = await pool.query('SELECT password_hash, phone_number FROM users WHERE id = $1', [req.user.id]);
    if (userResult.rows.length === 0) return res.status(404).json({ message: 'User not found' });

    const isMatch = await bcrypt.compare(password, userResult.rows[0].password_hash);
    if (!isMatch) return res.status(401).json({ message: 'Incorrect password' });

    // Clean up phone_otps (no FK cascade on this table)
    const phoneNumber = userResult.rows[0].phone_number;
    if (phoneNumber) {
      try {
        await pool.query('DELETE FROM phone_otps WHERE phone_number = $1', [phoneNumber]);
      } catch (_) { /* table may not exist — safe to ignore */ }
    }

    // Delete user — cascades to workout_sessions, achievements, password_reset_tokens
    await pool.query('DELETE FROM users WHERE id = $1', [req.user.id]);

    res.json({ message: 'Account deleted successfully' });
  } catch (err) {
    console.error('Delete account error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
