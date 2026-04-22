import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS, SPACING, BORDER_RADIUS } from '../constants/theme';
import { userAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

function StatCard({ icon, value, label, color }) {
  return (
    <View style={styles.statCard}>
      <Ionicons name={icon} size={22} color={color || COLORS.primary} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function AchievementCard({ achievement }) {
  return (
    <View style={[styles.achievementCard, !achievement.unlocked && styles.achievementLocked]}>
      <Text style={[styles.achievementIcon, !achievement.unlocked && styles.achievementIconLocked]}>
        {achievement.icon}
      </Text>
      <Text style={[styles.achievementTitle, !achievement.unlocked && styles.achievementTextLocked]}>
        {achievement.title}
      </Text>
      <Text style={[styles.achievementDesc, !achievement.unlocked && styles.achievementTextLocked]}>
        {achievement.description}
      </Text>
      {achievement.unlocked && (
        <View style={styles.unlockedBadge}>
          <Ionicons name="checkmark-circle" size={12} color={COLORS.success} />
          <Text style={styles.unlockedText}>Unlocked</Text>
        </View>
      )}
    </View>
  );
}

export default function ProfileScreen() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useAuth();

  const fetchProfile = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const response = await userAPI.getProfile();
      setData(response.data);
    } catch (err) {
      console.error('Profile fetch error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchProfile(); }, []));

  const initials = (user?.username || 'U').slice(0, 2).toUpperCase();
  const unlockedCount = data?.achievements?.filter(a => a.unlocked).length || 0;

  const memberSince = data?.user?.created_at
    ? new Date(data.user.created_at).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
    : '';

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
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
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => fetchProfile(true)} tintColor={COLORS.primary} />
        }
      >
        {/* Avatar & Info */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.username}>{data?.user?.username || user?.username}</Text>
          <Text style={styles.email}>{data?.user?.email}</Text>
          {memberSince ? (
            <Text style={styles.memberSince}>Member since {memberSince}</Text>
          ) : null}
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <StatCard
            icon="flame"
            value={data?.user?.streak ?? 0}
            label="Streak"
            color="#FF6B00"
          />
          <StatCard
            icon="barbell-outline"
            value={data?.user?.total_workouts ?? 0}
            label="Workouts"
            color={COLORS.primary}
          />
          <StatCard
            icon="time-outline"
            value={data?.stats?.total_minutes ?? 0}
            label="Minutes"
            color="#2196F3"
          />
          <StatCard
            icon="trophy-outline"
            value={`${unlockedCount}/${data?.achievements?.length || 0}`}
            label="Badges"
            color="#FFC107"
          />
        </View>

        {data?.user?.longest_streak > 1 && (
          <View style={styles.bestStreak}>
            <Ionicons name="star" size={14} color="#FFC107" />
            <Text style={styles.bestStreakText}>Best streak: {data.user.longest_streak} days</Text>
          </View>
        )}

        {/* Achievements */}
        <Text style={styles.sectionTitle}>Achievements</Text>
        <Text style={styles.sectionSubtitle}>
          {unlockedCount} of {data?.achievements?.length || 0} unlocked
        </Text>

        <View style={styles.achievementsGrid}>
          {(data?.achievements || []).map(a => (
            <AchievementCard key={a.key} achievement={a} />
          ))}
        </View>
      </ScrollView>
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
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  profileCard: {
    alignItems: 'center', paddingVertical: SPACING.xl,
    backgroundColor: COLORS.card, borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1, borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: COLORS.primary,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  avatarText: { fontSize: 30, fontWeight: '900', color: '#fff' },
  username: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  email: { fontSize: 14, color: COLORS.textSecondary, marginTop: 4 },
  memberSince: { fontSize: 12, color: COLORS.textMuted, marginTop: 6 },
  statsRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.sm },
  statCard: {
    flex: 1, backgroundColor: COLORS.card, borderRadius: BORDER_RADIUS.md,
    borderWidth: 1, borderColor: COLORS.border,
    padding: SPACING.md, alignItems: 'center', gap: 4,
  },
  statValue: { fontSize: 22, fontWeight: '900', color: COLORS.text },
  statLabel: { fontSize: 11, color: COLORS.textSecondary, fontWeight: '600' },
  bestStreak: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    backgroundColor: '#1A1500', borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.sm, marginBottom: SPACING.lg,
  },
  bestStreakText: { color: '#FFC107', fontSize: 13, fontWeight: '600' },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: COLORS.text, marginBottom: 2 },
  sectionSubtitle: { fontSize: 13, color: COLORS.textSecondary, marginBottom: SPACING.md },
  achievementsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  achievementCard: {
    width: '47%', backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.md, borderWidth: 1, borderColor: COLORS.border,
    padding: SPACING.md, alignItems: 'center',
  },
  achievementLocked: { opacity: 0.4 },
  achievementIcon: { fontSize: 28, marginBottom: SPACING.sm },
  achievementIconLocked: { fontSize: 28, marginBottom: SPACING.sm },
  achievementTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text, textAlign: 'center' },
  achievementDesc: { fontSize: 11, color: COLORS.textSecondary, textAlign: 'center', marginTop: 4, lineHeight: 16 },
  achievementTextLocked: { color: COLORS.textMuted },
  unlockedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    marginTop: SPACING.sm,
  },
  unlockedText: { color: COLORS.success, fontSize: 11, fontWeight: '600' },
});
