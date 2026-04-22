import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, FlatList,
  Alert, Animated, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS, MUSCLE_COLORS } from '../constants/theme';
import { workoutAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

function formatDuration(seconds) {
  if (!seconds) return '—';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m === 0) return `${s}s`;
  if (s === 0) return `${m}m`;
  return `${m}m ${s}s`;
}

function ExerciseCard({ exercise, index }) {
  const [expanded, setExpanded] = useState(false);
  const color = MUSCLE_COLORS[exercise.muscle_group] || COLORS.primary;

  return (
    <View style={styles.exerciseCard}>
      <View style={styles.exerciseHeader}>
        <View style={[styles.numberBadge, { backgroundColor: color }]}>
          <Text style={styles.numberText}>{index + 1}</Text>
        </View>
        <View style={styles.exerciseTitleBlock}>
          <Text style={styles.exerciseName}>{exercise.name}</Text>
          <View style={[styles.muscleTag, { backgroundColor: `${color}25` }]}>
            <Text style={[styles.muscleTagText, { color }]}>{exercise.muscle_group}</Text>
          </View>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{exercise.sets}</Text>
          <Text style={styles.statLabel}>Sets</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{exercise.reps}</Text>
          <Text style={styles.statLabel}>Reps</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{exercise.rest_seconds}s</Text>
          <Text style={styles.statLabel}>Rest</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{formatDuration(exercise.duration_seconds)}</Text>
          <Text style={styles.statLabel}>Duration</Text>
        </View>
      </View>

      {exercise.instructions && (
        <TouchableOpacity
          style={styles.instructionToggle}
          onPress={() => setExpanded(v => !v)}
          activeOpacity={0.7}
        >
          <Text style={styles.instructionToggleText}>
            {expanded ? 'Hide instructions' : 'View instructions'}
          </Text>
          <Ionicons
            name={expanded ? 'chevron-up' : 'chevron-down'}
            size={14}
            color={COLORS.primary}
          />
        </TouchableOpacity>
      )}

      {expanded && (
        <View style={styles.instructionBox}>
          <Text style={styles.instructionText}>{exercise.instructions}</Text>
        </View>
      )}
    </View>
  );
}

export default function WorkoutResultsScreen({ navigation, route }) {
  const { workout, stats, newAchievements } = route.params || {};
  const [achievementAnim] = useState(new Animated.Value(0));
  const [completing, setCompleting] = useState(false);
  const { updateUser } = useAuth();

  const handleDone = async () => {
    if (!workout?.id) { navigation.navigate('MainTabs'); return; }
    setCompleting(true);
    try {
      const res = await workoutAPI.complete(workout.id);
      if (res.data?.stats) {
        updateUser(res.data.stats);
      }
    } catch (err) {
      // silently ignore — still navigate home
    } finally {
      setCompleting(false);
      navigation.navigate('MainTabs');
    }
  };

  useEffect(() => {
    if (newAchievements?.length > 0) {
      setTimeout(() => {
        Animated.spring(achievementAnim, { toValue: 1, useNativeDriver: true }).start();
      }, 600);
    }
  }, []);

  if (!workout) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={{ color: COLORS.text, padding: SPACING.lg }}>No workout data found.</Text>
      </SafeAreaView>
    );
  }

  const totalExercises = workout.exercises?.length || 0;
  const totalSets = workout.exercises?.reduce((sum, e) => sum + e.sets, 0) || 0;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.navigate('MainTabs')} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Your Workout</Text>
        <View style={styles.timeBadge}>
          <Ionicons name="time-outline" size={14} color={COLORS.primary} />
          <Text style={styles.timeBadgeText}>{Math.round(workout.total_duration_minutes)}m</Text>
        </View>
      </View>

      <FlatList
        data={workout.exercises}
        keyExtractor={(_, i) => String(i)}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <>
            {/* New Achievements Banner */}
            {newAchievements?.length > 0 && (
              <Animated.View
                style={[
                  styles.achievementBanner,
                  { opacity: achievementAnim, transform: [{ scale: achievementAnim }] },
                ]}
              >
                <Text style={styles.achievementBannerTitle}>🎉 Achievement Unlocked!</Text>
                {newAchievements.map(a => (
                  <Text key={a.key} style={styles.achievementBannerItem}>
                    {a.icon} {a.title} — {a.description}
                  </Text>
                ))}
              </Animated.View>
            )}

            {/* Workout Summary */}
            <View style={styles.summaryCard}>
              <Text style={styles.workoutName}>{workout.workout_name}</Text>
              <View style={styles.summaryStats}>
                <View style={styles.summaryStat}>
                  <Ionicons name="list-outline" size={20} color={COLORS.primary} />
                  <Text style={styles.summaryStatValue}>{totalExercises}</Text>
                  <Text style={styles.summaryStatLabel}>Exercises</Text>
                </View>
                <View style={styles.summaryDivider} />
                <View style={styles.summaryStat}>
                  <Ionicons name="repeat-outline" size={20} color={COLORS.primary} />
                  <Text style={styles.summaryStatValue}>{totalSets}</Text>
                  <Text style={styles.summaryStatLabel}>Total Sets</Text>
                </View>
                <View style={styles.summaryDivider} />
                <View style={styles.summaryStat}>
                  <Ionicons name="time-outline" size={20} color={COLORS.primary} />
                  <Text style={styles.summaryStatValue}>{Math.round(workout.total_duration_minutes)}</Text>
                  <Text style={styles.summaryStatLabel}>Minutes</Text>
                </View>
              </View>

              {/* Muscle group tags */}
              <View style={styles.muscleTags}>
                {(workout.muscle_groups || []).map(mg => (
                  <View
                    key={mg}
                    style={[styles.muscleTag, { backgroundColor: `${MUSCLE_COLORS[mg] || COLORS.primary}25` }]}
                  >
                    <Text style={[styles.muscleTagText, { color: MUSCLE_COLORS[mg] || COLORS.primary }]}>{mg}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.savedBadge}>
              <Ionicons name="checkmark-circle" size={16} color={COLORS.success} />
              <Text style={styles.savedText}>Saved to your workout history</Text>
            </View>

            <Text style={styles.exercisesHeader}>Exercises</Text>
          </>
        }
        renderItem={({ item, index }) => <ExerciseCard exercise={item} index={index} />}
        ListFooterComponent={
          <TouchableOpacity
            style={[styles.doneBtn, completing && styles.doneBtnDisabled]}
            onPress={handleDone}
            disabled={completing}
            activeOpacity={0.85}
          >
            {completing
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.doneBtnText}>Done</Text>
            }
          </TouchableOpacity>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  backBtn: { marginRight: SPACING.md },
  headerTitle: { flex: 1, fontSize: 20, fontWeight: '700', color: COLORS.text },
  timeBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: COLORS.primaryFaded, borderRadius: BORDER_RADIUS.full,
    paddingHorizontal: SPACING.sm, paddingVertical: 4,
  },
  timeBadgeText: { color: COLORS.primary, fontWeight: '700', fontSize: 13 },
  listContent: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  achievementBanner: {
    backgroundColor: '#1A1500', borderRadius: BORDER_RADIUS.md,
    borderWidth: 1.5, borderColor: '#FFC107',
    padding: SPACING.md, marginBottom: SPACING.md,
  },
  achievementBannerTitle: { color: '#FFC107', fontWeight: '700', fontSize: 16, marginBottom: SPACING.xs },
  achievementBannerItem: { color: COLORS.text, fontSize: 14, marginTop: 2 },
  summaryCard: {
    backgroundColor: COLORS.card, borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1, borderColor: COLORS.border,
    padding: SPACING.lg, marginBottom: SPACING.md,
  },
  workoutName: { fontSize: 22, fontWeight: '800', color: COLORS.text, marginBottom: SPACING.md },
  summaryStats: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.md },
  summaryStat: { flex: 1, alignItems: 'center', gap: 2 },
  summaryStatValue: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  summaryStatLabel: { fontSize: 12, color: COLORS.textSecondary },
  summaryDivider: { width: 1, height: 40, backgroundColor: COLORS.border },
  muscleTags: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  muscleTag: { borderRadius: BORDER_RADIUS.full, paddingHorizontal: SPACING.sm, paddingVertical: 4 },
  muscleTagText: { fontSize: 12, fontWeight: '700' },
  savedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    backgroundColor: COLORS.successFaded, borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.sm, marginBottom: SPACING.lg,
  },
  savedText: { color: COLORS.success, fontSize: 13, fontWeight: '600' },
  exercisesHeader: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.md },
  exerciseCard: {
    backgroundColor: COLORS.card, borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1, borderColor: COLORS.border,
    padding: SPACING.md, marginBottom: SPACING.md,
  },
  exerciseHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.md },
  numberBadge: {
    width: 32, height: 32, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center', marginRight: SPACING.md,
  },
  numberText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  exerciseTitleBlock: { flex: 1 },
  exerciseName: { fontSize: 17, fontWeight: '700', color: COLORS.text, marginBottom: 4 },
  statsRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.background, borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  statLabel: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  statDivider: { width: 1, height: 30, backgroundColor: COLORS.border },
  instructionToggle: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    marginTop: SPACING.sm, paddingTop: SPACING.sm,
    borderTopWidth: 1, borderTopColor: COLORS.border,
  },
  instructionToggleText: { color: COLORS.primary, fontSize: 13, fontWeight: '600', flex: 1 },
  instructionBox: {
    backgroundColor: COLORS.background, borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md, marginTop: SPACING.sm,
  },
  instructionText: { color: COLORS.textSecondary, fontSize: 14, lineHeight: 20 },
  doneBtn: {
    backgroundColor: COLORS.primary, borderRadius: BORDER_RADIUS.md,
    height: 54, alignItems: 'center', justifyContent: 'center',
    marginTop: SPACING.md,
  },
  doneBtnDisabled: { opacity: 0.65 },
  doneBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
