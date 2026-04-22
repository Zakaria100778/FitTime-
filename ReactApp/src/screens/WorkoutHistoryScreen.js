import React, { useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  FlatList, ActivityIndicator, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS, SPACING, BORDER_RADIUS, MUSCLE_COLORS } from '../constants/theme';
import { workoutAPI } from '../services/api';

function formatDate(dateString) {
  const date = new Date(dateString);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatTime(dateString) {
  return new Date(dateString).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

function WorkoutCard({ workout }) {
  const [expanded, setExpanded] = useState(false);
  const exercises = Array.isArray(workout.exercises) ? workout.exercises : JSON.parse(workout.exercises || '[]');

  return (
    <View style={styles.card}>
      <TouchableOpacity onPress={() => setExpanded(v => !v)} activeOpacity={0.8}>
        <View style={styles.cardHeader}>
          <View style={styles.cardIcon}>
            <Ionicons name="barbell-outline" size={20} color={COLORS.primary} />
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.cardTitle} numberOfLines={1}>{workout.workout_name}</Text>
            <Text style={styles.cardDate}>{formatDate(workout.created_at)} at {formatTime(workout.created_at)}</Text>
          </View>
          <Ionicons
            name={expanded ? 'chevron-up' : 'chevron-down'}
            size={18}
            color={COLORS.textSecondary}
          />
        </View>

        <View style={styles.cardStats}>
          <View style={styles.cardStat}>
            <Ionicons name="time-outline" size={14} color={COLORS.textSecondary} />
            <Text style={styles.cardStatText}>{Math.round(workout.total_duration_minutes)} min</Text>
          </View>
          <View style={styles.cardStat}>
            <Ionicons name="list-outline" size={14} color={COLORS.textSecondary} />
            <Text style={styles.cardStatText}>{exercises.length} exercises</Text>
          </View>
        </View>

        <View style={styles.muscleTags}>
          {(workout.muscle_groups || []).map(mg => (
            <View
              key={mg}
              style={[styles.muscleTag, { backgroundColor: `${MUSCLE_COLORS[mg] || COLORS.primary}20` }]}
            >
              <Text style={[styles.muscleTagText, { color: MUSCLE_COLORS[mg] || COLORS.primary }]}>{mg}</Text>
            </View>
          ))}
        </View>
      </TouchableOpacity>

      {expanded && (
        <View style={styles.exerciseList}>
          <View style={styles.expandDivider} />
          {exercises.map((ex, i) => (
            <View key={i} style={styles.exerciseRow}>
              <View style={[styles.exDot, { backgroundColor: MUSCLE_COLORS[ex.muscle_group] || COLORS.primary }]} />
              <View style={styles.exInfo}>
                <Text style={styles.exName}>{ex.name}</Text>
                <Text style={styles.exDetail}>{ex.sets} × {ex.reps} reps · {ex.rest_seconds}s rest</Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

export default function WorkoutHistoryScreen() {
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const fetchHistory = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError('');
    try {
      const response = await workoutAPI.getHistory();
      setWorkouts(response.data.workouts);
    } catch (err) {
      setError('Failed to load workout history.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchHistory(); }, []));

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>History</Text>
        </View>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>History</Text>
        <Text style={styles.headerSubtitle}>{workouts.length} workout{workouts.length !== 1 ? 's' : ''}</Text>
      </View>

      {error ? (
        <View style={styles.centered}>
          <Ionicons name="cloud-offline-outline" size={48} color={COLORS.textMuted} />
          <Text style={styles.emptyText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => fetchHistory()}>
            <Text style={styles.retryText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : workouts.length === 0 ? (
        <View style={styles.centered}>
          <Ionicons name="barbell-outline" size={64} color={COLORS.textMuted} />
          <Text style={styles.emptyTitle}>No workouts yet</Text>
          <Text style={styles.emptyText}>Generate your first workout on the Home tab!</Text>
        </View>
      ) : (
        <FlatList
          data={workouts}
          keyExtractor={item => String(item.id)}
          renderItem={({ item }) => <WorkoutCard workout={item} />}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchHistory(true)}
              tintColor={COLORS.primary}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingHorizontal: SPACING.lg, paddingTop: SPACING.md, paddingBottom: SPACING.md,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  headerTitle: { fontSize: 26, fontWeight: '800', color: COLORS.text },
  headerSubtitle: { fontSize: 14, color: COLORS.textSecondary, marginTop: 2 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xl },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: COLORS.text, marginTop: SPACING.md },
  emptyText: { fontSize: 15, color: COLORS.textSecondary, textAlign: 'center', marginTop: SPACING.sm },
  retryBtn: {
    backgroundColor: COLORS.primaryFaded, borderRadius: BORDER_RADIUS.sm,
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm, marginTop: SPACING.lg,
  },
  retryText: { color: COLORS.primary, fontWeight: '700' },
  list: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  card: {
    backgroundColor: COLORS.card, borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1, borderColor: COLORS.border,
    padding: SPACING.md, marginBottom: SPACING.md,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.sm },
  cardIcon: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: COLORS.primaryFaded,
    alignItems: 'center', justifyContent: 'center',
    marginRight: SPACING.md,
  },
  cardInfo: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  cardDate: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  cardStats: { flexDirection: 'row', gap: SPACING.lg, marginBottom: SPACING.sm },
  cardStat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  cardStatText: { fontSize: 13, color: COLORS.textSecondary },
  muscleTags: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  muscleTag: { borderRadius: BORDER_RADIUS.full, paddingHorizontal: SPACING.sm, paddingVertical: 3 },
  muscleTagText: { fontSize: 11, fontWeight: '700' },
  expandDivider: { height: 1, backgroundColor: COLORS.border, marginVertical: SPACING.md },
  exerciseList: {},
  exerciseRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: SPACING.sm },
  exDot: { width: 8, height: 8, borderRadius: 4, marginTop: 5, marginRight: SPACING.sm },
  exInfo: { flex: 1 },
  exName: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  exDetail: { fontSize: 12, color: COLORS.textSecondary, marginTop: 1 },
});
