const express = require('express');
const pool = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// ─── Local Workout Generator ────────────────────────────────────────────────

const EXERCISE_DB = {
  Chest: [
    { name: 'Barbell Bench Press',     sets: 3, reps: 8,  rest: 90, instructions: 'Keep shoulder blades retracted and feet flat on the floor. Lower the bar to your mid-chest under control.' },
    { name: 'Incline Dumbbell Press',  sets: 3, reps: 10, rest: 75, instructions: 'Set bench to 30-45 degrees. Press dumbbells up and slightly inward, squeezing at the top.' },
    { name: 'Cable Fly',               sets: 3, reps: 12, rest: 60, instructions: 'Keep a slight bend in the elbows throughout. Focus on bringing your hands together in a hugging motion.' },
    { name: 'Push-Up',                 sets: 3, reps: 15, rest: 45, instructions: 'Keep your body in a straight line from head to heels. Lower until your chest nearly touches the floor.' },
    { name: 'Dumbbell Chest Press',    sets: 3, reps: 12, rest: 60, instructions: 'Lie flat on a bench, press dumbbells straight up and lower with control, keeping elbows at 45 degrees.' },
    { name: 'Decline Bench Press',     sets: 3, reps: 10, rest: 75, instructions: 'Set the bench to a slight decline. Lower the bar to the lower chest and press explosively.' },
    { name: 'Pec Deck Machine',        sets: 3, reps: 12, rest: 60, instructions: 'Keep arms parallel to the floor and squeeze the chest hard at the point of peak contraction.' },
    { name: 'Dips (Chest Focus)',      sets: 3, reps: 10, rest: 60, instructions: 'Lean slightly forward to shift emphasis to the chest. Lower until shoulders are below elbows.' },
  ],
  Back: [
    { name: 'Deadlift',                sets: 3, reps: 5,  rest: 120, instructions: 'Hinge at the hips with a neutral spine. Drive through the floor and lock out hips and knees simultaneously.' },
    { name: 'Pull-Up',                 sets: 3, reps: 8,  rest: 90,  instructions: 'Start from a dead hang. Pull elbows to your sides and drive your chest toward the bar.' },
    { name: 'Bent-Over Barbell Row',   sets: 3, reps: 8,  rest: 90,  instructions: 'Hinge at 45 degrees with a neutral spine. Pull the bar to your lower ribcage, leading with your elbows.' },
    { name: 'Lat Pulldown',            sets: 3, reps: 12, rest: 60,  instructions: 'Pull the bar to your upper chest and squeeze your lats at the bottom. Control the return.' },
    { name: 'Seated Cable Row',        sets: 3, reps: 12, rest: 60,  instructions: 'Keep your torso upright and pull the handle to your abdomen. Squeeze shoulder blades together.' },
    { name: 'Single-Arm Dumbbell Row', sets: 3, reps: 12, rest: 60,  instructions: 'Support yourself with one hand on the bench. Row the dumbbell to your hip, keeping your elbow close.' },
    { name: 'Face Pull',               sets: 3, reps: 15, rest: 45,  instructions: 'Pull the rope to your face level, flaring elbows out. Great for rear delts and rotator cuff health.' },
    { name: 'T-Bar Row',               sets: 3, reps: 10, rest: 75,  instructions: 'Keep a flat back and pull the handles toward your chest. Focus on squeezing the upper back.' },
  ],
  Legs: [
    { name: 'Barbell Back Squat',      sets: 3, reps: 8,  rest: 120, instructions: 'Keep your chest tall and knees tracking over your toes. Descend until thighs are parallel to the floor.' },
    { name: 'Romanian Deadlift',       sets: 3, reps: 10, rest: 90,  instructions: 'Push your hips back and lower the bar along your legs. Feel the hamstrings stretch, then drive hips forward.' },
    { name: 'Leg Press',               sets: 3, reps: 12, rest: 75,  instructions: 'Place feet shoulder-width apart. Lower the sled until knees are at 90 degrees and press through your heels.' },
    { name: 'Bulgarian Split Squat',   sets: 3, reps: 10, rest: 75,  instructions: 'Rear foot elevated, front foot forward. Lower your back knee toward the floor and drive up through the front heel.' },
    { name: 'Leg Extension',           sets: 3, reps: 12, rest: 60,  instructions: 'Extend fully and hold for a count at the top. Lower with control to maintain tension on the quads.' },
    { name: 'Lying Leg Curl',          sets: 3, reps: 12, rest: 60,  instructions: 'Curl heels toward glutes and squeeze at the top. Avoid lifting your hips off the pad.' },
    { name: 'Standing Calf Raise',     sets: 3, reps: 15, rest: 45,  instructions: 'Rise onto the ball of your foot fully and hold for a moment. Lower slowly for a full stretch.' },
    { name: 'Goblet Squat',            sets: 3, reps: 12, rest: 60,  instructions: 'Hold a dumbbell at chest height. Keep your torso upright and squat deep between your knees.' },
  ],
  Shoulders: [
    { name: 'Overhead Barbell Press',  sets: 3, reps: 8,  rest: 90, instructions: 'Brace your core and press the bar overhead until arms are fully extended. Lower to shoulder height.' },
    { name: 'Dumbbell Lateral Raise',  sets: 3, reps: 15, rest: 45, instructions: 'Raise dumbbells out to the sides to shoulder height with a slight forward lean. Control the descent.' },
    { name: 'Dumbbell Arnold Press',   sets: 3, reps: 12, rest: 60, instructions: 'Start with palms facing you and rotate to face forward as you press overhead. Full range of motion.' },
    { name: 'Front Raise',             sets: 3, reps: 12, rest: 45, instructions: 'Raise dumbbells in front to shoulder height with arms slightly bent. Avoid swinging the torso.' },
    { name: 'Machine Shoulder Press',  sets: 3, reps: 12, rest: 60, instructions: 'Adjust seat so handles are at shoulder height. Press up fully and lower under control.' },
    { name: 'Cable Lateral Raise',     sets: 3, reps: 15, rest: 45, instructions: 'Stand side-on to the cable. Raise the handle across your body to shoulder height with a slight bend in the elbow.' },
    { name: 'Upright Row',             sets: 3, reps: 12, rest: 60, instructions: 'Pull the bar up to chin height, leading with your elbows. Keep the bar close to your body throughout.' },
    { name: 'Rear Delt Fly',           sets: 3, reps: 15, rest: 45, instructions: 'Hinge at 45 degrees, raise dumbbells out to the sides. Pinch shoulder blades together at the top.' },
  ],
  Arms: [
    { name: 'Barbell Curl',            sets: 3, reps: 10, rest: 60, instructions: 'Keep elbows pinned at your sides. Curl the bar up fully and squeeze the biceps at the top.' },
    { name: 'Skull Crusher',           sets: 3, reps: 10, rest: 60, instructions: 'Lower the bar to your forehead keeping upper arms fixed. Extend arms fully at the top.' },
    { name: 'Hammer Curl',             sets: 3, reps: 12, rest: 45, instructions: 'Neutral grip throughout the movement. Curl both arms alternately, keeping elbows close to the body.' },
    { name: 'Tricep Pushdown',         sets: 3, reps: 12, rest: 45, instructions: 'Keep elbows tucked at your sides. Extend fully and squeeze the triceps at the bottom.' },
    { name: 'Incline Dumbbell Curl',   sets: 3, reps: 12, rest: 60, instructions: 'Set bench to 60 degrees. Let arms hang fully and curl up for a maximum bicep stretch.' },
    { name: 'Overhead Tricep Extension', sets: 3, reps: 12, rest: 60, instructions: 'Keep upper arms close to your head. Lower the dumbbell behind your head and extend fully.' },
    { name: 'Concentration Curl',      sets: 3, reps: 12, rest: 45, instructions: 'Brace your elbow on the inside of your thigh. Curl with full range of motion for peak contraction.' },
    { name: 'Close-Grip Bench Press',  sets: 3, reps: 10, rest: 75, instructions: 'Grip the bar shoulder-width. Lower to your chest and press up, keeping elbows close to your sides.' },
    { name: 'Cable Curl',              sets: 3, reps: 12, rest: 45, instructions: 'Curl the bar up and hold the contraction at the top before lowering under control.' },
  ],
  Core: [
    { name: 'Cable Crunch',            sets: 3, reps: 15, rest: 45, instructions: 'Kneel below a cable pulley and crunch down, rounding the spine. Squeeze abs hard at the bottom.' },
    { name: 'Hanging Leg Raise',       sets: 3, reps: 12, rest: 60, instructions: 'Hang from a bar and raise legs to parallel or higher. Avoid swinging — use full ab control.' },
    { name: 'Ab Wheel Rollout',        sets: 3, reps: 10, rest: 60, instructions: 'Roll forward keeping hips low and core tight. Pull back using your abs, not momentum.' },
    { name: 'Plank',                   sets: 3, reps: 1,  rest: 45, instructions: 'Hold a rigid plank for 30-45 seconds, bracing your core as if about to take a punch.' },
    { name: 'Russian Twist',           sets: 3, reps: 20, rest: 45, instructions: 'Keep your feet off the floor and rotate side to side, touching hands to the ground each rep.' },
    { name: 'Decline Sit-Up',          sets: 3, reps: 15, rest: 45, instructions: 'Full range of motion from lying flat to fully upright. Control the descent back down.' },
    { name: 'Pallof Press',            sets: 3, reps: 12, rest: 45, instructions: 'Press the cable straight out from your chest and hold for a beat. Resist rotation throughout.' },
    { name: 'Mountain Climbers',       sets: 3, reps: 20, rest: 45, instructions: 'Keep hips level and drive alternate knees to your chest rapidly. Maintain a strong plank position.' },
  ],
};

const WORKOUT_NAMES = {
  Chest:     ['Chest Builder', 'Push Day', 'Chest & Pump', 'Upper Chest Focus'],
  Back:      ['Back Attack', 'Pull Day', 'Back Thickness', 'Lat Focus'],
  Legs:      ['Leg Day', 'Lower Body Blast', 'Quad Crusher', 'Hamstring Focus'],
  Shoulders: ['Shoulder Session', 'Delt Destroyer', 'Boulder Shoulders', 'Press Day'],
  Arms:      ['Arm Day', 'Guns & Glamour', 'Biceps & Triceps', 'Arm Blast'],
  Core:      ['Core Session', 'Ab Blast', 'Core Strength', 'Midsection Focus'],
};

const COMBO_NAMES = {
  'Chest,Back':      ['Push & Pull', 'Upper Body Day', 'Chest & Back'],
  'Chest,Shoulders': ['Push Day', 'Chest & Shoulders', 'Upper Push'],
  'Back,Arms':       ['Pull Day', 'Back & Biceps'],
  'Chest,Arms':      ['Push & Arms', 'Chest & Triceps'],
  'Legs,Core':       ['Lower Body & Core', 'Leg & Ab Day'],
  'Shoulders,Arms':  ['Shoulder & Arms', 'Upper Finisher'],
};

function calcExerciseDuration(ex) {
  // time per rep ~4s for compound, 3s for isolation; + rest between sets
  const secPerRep = ex.reps > 1 ? 4 : 40; // planks etc use a fixed hold
  return (ex.sets * ex.reps * secPerRep) + ((ex.sets - 1) * ex.rest);
}

function generateWorkoutLocal(availableMinutes, muscleGroups, fitnessLevel = 'beginner') {
  const totalSeconds = availableMinutes * 60;
  const warmupCooldown = 120; // 2 min overhead
  const transitionPerExercise = 25;
  let budget = totalSeconds - warmupCooldown;

  // Cap sets based on time AND fitness level
  const maxSetsByTime =
    availableMinutes < 20 ? 2 :
    availableMinutes < 60 ? 3 : 4;

  // Fitness level adjusts reps and rest
  const levelMultiplier = {
    beginner:     { repsScale: 0.8, restScale: 1.2, maxSetsOverride: Math.min(maxSetsByTime, 2) },
    intermediate: { repsScale: 1.0, restScale: 1.0, maxSetsOverride: maxSetsByTime },
    advanced:     { repsScale: 1.2, restScale: 0.85, maxSetsOverride: Math.min(maxSetsByTime + 1, 5) },
  }[fitnessLevel] || { repsScale: 1.0, restScale: 1.0, maxSetsOverride: maxSetsByTime };

  const maxSets = levelMultiplier.maxSetsOverride;

  const shuffled = (arr) => arr.slice().sort(() => Math.random() - 0.5);

  // Build a large pool of exercises spread across muscle groups, cycling through
  // each group repeatedly so the budget — not a fixed count — determines how many we use
  const poolPerGroup = 8; // max unique exercises per group
  const exercises = [];
  const perGroup = muscleGroups.map(g => shuffled(EXERCISE_DB[g] || []));
  let round = 0;
  while (exercises.length < poolPerGroup * muscleGroups.length) {
    let added = false;
    for (let i = 0; i < muscleGroups.length; i++) {
      if (round < perGroup[i].length) {
        exercises.push({ ...perGroup[i][round], _group: muscleGroups[i] });
        added = true;
      }
    }
    if (!added) break;
    round++;
  }

  // Fill the time budget — keep adding exercises until time runs out
  let chosen = [];
  let usedSeconds = 0;
  for (const ex of exercises) {
    const sets = Math.min(ex.sets, maxSets);
    const reps = ex.reps === 1 ? 1 : Math.max(1, Math.round(ex.reps * levelMultiplier.repsScale));
    const rest = Math.round(ex.rest * levelMultiplier.restScale);
    const adjusted = { ...ex, sets, reps, rest };
    const dur = calcExerciseDuration(adjusted) + transitionPerExercise;
    if (usedSeconds + dur <= budget) {
      chosen.push({ name: ex.name, muscle_group: ex._group, sets, reps, rest_seconds: rest, duration_seconds: calcExerciseDuration(adjusted), instructions: ex.instructions });
      usedSeconds += dur;
    }
  }

  // If we ended up with nothing (very short time), force at least 1
  if (chosen.length === 0 && exercises.length > 0) {
    const ex = exercises[0];
    const sets = 2;
    chosen.push({ name: ex.name, muscle_group: muscleGroups[0], sets, reps: ex.reps, rest_seconds: ex.rest, duration_seconds: calcExerciseDuration({ ...ex, sets }), instructions: ex.instructions });
  }

  const totalDurationMinutes = Math.round((usedSeconds + warmupCooldown) / 60);

  // Build workout name
  const key = muscleGroups.sort().join(',');
  const namePool = COMBO_NAMES[key] || WORKOUT_NAMES[muscleGroups[0]] || ['Custom Workout'];
  const workoutName = namePool[Math.floor(Math.random() * namePool.length)];

  return {
    workout_name: workoutName,
    total_duration_minutes: Math.min(totalDurationMinutes, availableMinutes),
    exercises: chosen,
  };
}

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

function calculateStreakUpdate(user) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (!user.last_workout_date) {
    return { streak: 1, longest_streak: Math.max(1, user.longest_streak || 0) };
  }

  const last = new Date(user.last_workout_date);
  last.setHours(0, 0, 0, 0);
  const diffDays = Math.floor((today - last) / 86400000);

  if (diffDays === 0) {
    return { streak: user.streak, longest_streak: user.longest_streak };
  } else if (diffDays === 1) {
    const newStreak = user.streak + 1;
    return { streak: newStreak, longest_streak: Math.max(newStreak, user.longest_streak || 0) };
  } else {
    return { streak: 1, longest_streak: user.longest_streak || 0 };
  }
}

async function checkAndGrantAchievements(userId, workoutData, updatedUser) {
  const existingResult = await pool.query(
    'SELECT achievement_key FROM achievements WHERE user_id = $1',
    [userId]
  );
  const existing = new Set(existingResult.rows.map(r => r.achievement_key));
  const newAchievements = [];

  const grant = async (key) => {
    if (!existing.has(key)) {
      await pool.query(
        'INSERT INTO achievements (user_id, achievement_key) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [userId, key]
      );
      existing.add(key);
      const achievement = ALL_ACHIEVEMENTS.find(a => a.key === key);
      if (achievement) newAchievements.push(achievement);
    }
  };

  if (updatedUser.total_workouts >= 1) await grant('first_workout');
  if (updatedUser.streak >= 7) await grant('streak_7');
  if (updatedUser.streak >= 14) await grant('streak_14');
  if (updatedUser.total_workouts >= 10) await grant('workouts_10');
  if (updatedUser.total_workouts >= 30) await grant('workouts_30');
  if (workoutData.total_duration_minutes <= 15) await grant('quick_burn');
  if (workoutData.total_duration_minutes >= 60) await grant('endurance');

  const allGroups = ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core'];
  if (allGroups.every(g => workoutData.muscle_groups.includes(g))) await grant('full_body');

  return newAchievements;
}

// POST /api/workout/generate
router.post('/generate', authenticateToken, async (req, res) => {
  const { availableMinutes, muscleGroups } = req.body;

  if (!availableMinutes || !muscleGroups || muscleGroups.length === 0) {
    return res.status(400).json({ message: 'Available minutes and muscle groups are required' });
  }
  if (availableMinutes < 5 || availableMinutes > 180) {
    return res.status(400).json({ message: 'Available time must be between 5 and 180 minutes' });
  }

  try {
    const userResult = await pool.query('SELECT fitness_level FROM users WHERE id = $1', [req.user.id]);
    const fitnessLevel = userResult.rows[0]?.fitness_level || 'beginner';
    const workoutData = generateWorkoutLocal(availableMinutes, muscleGroups, fitnessLevel);

    if (!workoutData.exercises || workoutData.exercises.length === 0) {
      throw new Error('Could not generate exercises for the selected muscle groups');
    }

    // Save session to DB
    const sessionResult = await pool.query(
      `INSERT INTO workout_sessions (user_id, workout_name, muscle_groups, available_minutes, total_duration_minutes, exercises)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [
        req.user.id,
        workoutData.workout_name,
        muscleGroups,
        availableMinutes,
        workoutData.total_duration_minutes,
        JSON.stringify(workoutData.exercises),
      ]
    );

    const session = sessionResult.rows[0];
    res.json({
      workout: {
        id: session.id,
        workout_name: workoutData.workout_name,
        total_duration_minutes: workoutData.total_duration_minutes,
        exercises: workoutData.exercises,
        muscle_groups: muscleGroups,
        available_minutes: availableMinutes,
        created_at: session.created_at,
      },
    });
  } catch (err) {
    console.error('Generate workout error:', err);
    res.status(500).json({ message: 'Failed to generate workout. Please try again.' });
  }
});

// POST /api/workout/complete/:id
router.post('/complete/:id', authenticateToken, async (req, res) => {
  const sessionId = req.params.id;
  try {
    const sessionResult = await pool.query(
      'SELECT * FROM workout_sessions WHERE id = $1 AND user_id = $2',
      [sessionId, req.user.id]
    );
    if (sessionResult.rows.length === 0) {
      return res.status(404).json({ message: 'Workout not found' });
    }
    const session = sessionResult.rows[0];
    if (session.completed) {
      const userResult = await pool.query('SELECT streak, total_workouts FROM users WHERE id = $1', [req.user.id]);
      return res.json({ stats: userResult.rows[0], new_achievements: [] });
    }

    await pool.query(
      'UPDATE workout_sessions SET completed = TRUE, completed_at = NOW() WHERE id = $1',
      [sessionId]
    );

    const userResult = await pool.query('SELECT * FROM users WHERE id = $1', [req.user.id]);
    const user = userResult.rows[0];
    const { streak, longest_streak } = calculateStreakUpdate(user);
    const today = new Date().toISOString().split('T')[0];
    const newTotalWorkouts = user.total_workouts + 1;

    await pool.query(
      `UPDATE users SET streak = $1, longest_streak = $2, total_workouts = $3, last_workout_date = $4 WHERE id = $5`,
      [streak, longest_streak, newTotalWorkouts, today, req.user.id]
    );

    const updatedUser = { ...user, streak, longest_streak, total_workouts: newTotalWorkouts };
    const newAchievements = await checkAndGrantAchievements(
      req.user.id,
      { total_duration_minutes: session.total_duration_minutes, muscle_groups: session.muscle_groups },
      updatedUser
    );

    res.json({
      stats: { streak, total_workouts: newTotalWorkouts },
      new_achievements: newAchievements,
    });
  } catch (err) {
    console.error('Complete workout error:', err);
    res.status(500).json({ message: 'Failed to complete workout' });
  }
});

// GET /api/workout/history
router.get('/history', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, workout_name, muscle_groups, available_minutes, total_duration_minutes, exercises, created_at
       FROM workout_sessions WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50`,
      [req.user.id]
    );
    res.json({ workouts: result.rows });
  } catch (err) {
    console.error('Get history error:', err);
    res.status(500).json({ message: 'Failed to fetch workout history' });
  }
});

// GET /api/workout/history/:id
router.get('/history/:id', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM workout_sessions WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Workout not found' });
    }
    res.json({ workout: result.rows[0] });
  } catch (err) {
    console.error('Get workout error:', err);
    res.status(500).json({ message: 'Failed to fetch workout' });
  }
});

module.exports = router;
