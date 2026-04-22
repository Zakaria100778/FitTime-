import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  ActivityIndicator, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, BORDER_RADIUS, MUSCLE_COLORS, MUSCLE_ICONS } from '../constants/theme';
import { workoutAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';

const MUSCLE_GROUPS = ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core'];
const TIME_PRESETS = [15, 30, 45, 60, 90];

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeScreen({ navigation }) {
  const [availableMinutes, setAvailableMinutes] = useState(30);
  const [selectedMuscles, setSelectedMuscles] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const toggleMuscle = (muscle) => {
    setSelectedMuscles(prev =>
      prev.includes(muscle) ? prev.filter(m => m !== muscle) : [...prev, muscle]
    );
  };

  const adjustTime = (delta) => {
    setAvailableMinutes(prev => Math.min(120, Math.max(5, prev + delta)));
  };

  const handleGenerate = async () => {
    if (selectedMuscles.length === 0) {
      Alert.alert('Select Muscle Groups', 'Please select at least one muscle group to target.');
      return;
    }
    setLoading(true);
    try {
      const response = await workoutAPI.generate(availableMinutes, selectedMuscles);
      navigation.navigate('WorkoutResults', {
        workout: response.data.workout,
        stats: response.data.stats,
        newAchievements: response.data.new_achievements,
      });
    } catch (err) {
      Alert.alert(
        'Generation Failed',
        err.response?.data?.message || 'Could not generate workout. Please check your connection and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <Logo size={38} />
          <Text style={styles.appName}>FitTime</Text>
          <View style={styles.streakBadge}>
            <Ionicons name="flame" size={16} color={COLORS.primary} />
            <Text style={styles.streakText}>{user?.streak ?? 0}</Text>
          </View>
        </View>

        <Text style={styles.greeting}>{getGreeting()}, {user?.username}!</Text>
        <Text style={styles.greetingSubtext}>What are we training today?</Text>

        {/* Time Selector */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            <Ionicons name="time-outline" size={18} color={COLORS.primary} /> Available Time
          </Text>

          <View style={styles.timePresets}>
            {TIME_PRESETS.map(t => (
              <TouchableOpacity
                key={t}
                style={[styles.presetBtn, availableMinutes === t && styles.presetBtnActive]}
                onPress={() => setAvailableMinutes(t)}
              >
                <Text style={[styles.presetText, availableMinutes === t && styles.presetTextActive]}>
                  {t}m
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.timeControls}>
            <TouchableOpacity
              style={styles.timeBtn}
              onPress={() => adjustTime(-5)}
              disabled={availableMinutes <= 5}
            >
              <Ionicons name="remove" size={22} color={availableMinutes <= 5 ? COLORS.textMuted : COLORS.text} />
            </TouchableOpacity>

            <LinearGradient
              colors={[COLORS.primaryDark, COLORS.primary]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={styles.timeDisplay}
            >
              <Text style={styles.timeNumber}>{availableMinutes}</Text>
              <Text style={styles.timeLabel}>minutes</Text>
            </LinearGradient>

            <TouchableOpacity
              style={styles.timeBtn}
              onPress={() => adjustTime(5)}
              disabled={availableMinutes >= 120}
            >
              <Ionicons name="add" size={22} color={availableMinutes >= 120 ? COLORS.textMuted : COLORS.text} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Muscle Group Selector */}
        <View style={styles.section}>
          <View style={styles.sectionTitleRow}>
            <Text style={styles.sectionTitle}>
              <Ionicons name="barbell-outline" size={18} color={COLORS.primary} /> Target Muscles
            </Text>
            {selectedMuscles.length > 0 && (
              <TouchableOpacity onPress={() => setSelectedMuscles([])}>
                <Text style={styles.clearText}>Clear</Text>
              </TouchableOpacity>
            )}
          </View>
          <Text style={styles.sectionSubtext}>
            {selectedMuscles.length === 0
              ? 'Select one or more muscle groups'
              : `${selectedMuscles.length} selected`}
          </Text>

          <View style={styles.muscleGrid}>
            {MUSCLE_GROUPS.map(muscle => {
              const isSelected = selectedMuscles.includes(muscle);
              const color = MUSCLE_COLORS[muscle];
              return (
                <TouchableOpacity
                  key={muscle}
                  style={[
                    styles.muscleCard,
                    isSelected && { borderColor: color, backgroundColor: `${color}20` },
                  ]}
                  onPress={() => toggleMuscle(muscle)}
                  activeOpacity={0.75}
                >
                  <View style={[styles.muscleIconBg, { backgroundColor: isSelected ? `${color}30` : COLORS.background }]}>
                    <Ionicons
                      name={MUSCLE_ICONS[muscle]}
                      size={24}
                      color={isSelected ? color : COLORS.textSecondary}
                    />
                  </View>
                  <Text style={[styles.muscleName, isSelected && { color }]}>{muscle}</Text>
                  {isSelected && (
                    <View style={[styles.checkMark, { backgroundColor: color }]}>
                      <Ionicons name="checkmark" size={10} color="#fff" />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Generate Button */}
        <TouchableOpacity
          style={[styles.generateBtn, (loading || selectedMuscles.length === 0) && styles.generateBtnDisabled]}
          onPress={handleGenerate}
          disabled={loading || selectedMuscles.length === 0}
          activeOpacity={0.85}
        >
          {loading ? (
            <View style={styles.generateBtnContent}>
              <ActivityIndicator color="#fff" size="small" />
              <Text style={styles.generateBtnText}>Generating...</Text>
            </View>
          ) : (
            <View style={styles.generateBtnContent}>
              <Ionicons name="flash" size={20} color="#fff" />
              <Text style={styles.generateBtnText}>Generate Workout</Text>
            </View>
          )}
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xl },
  header: { flexDirection: 'row', alignItems: 'center', paddingTop: SPACING.md, marginBottom: SPACING.lg },
  appName: { fontSize: 22, fontWeight: '900', color: COLORS.text, marginLeft: SPACING.sm, flex: 1, letterSpacing: 0.5 },
  streakBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: COLORS.primaryFaded, borderRadius: BORDER_RADIUS.full,
    paddingHorizontal: SPACING.sm, paddingVertical: 4,
  },
  streakText: { color: COLORS.primary, fontWeight: '700', fontSize: 14 },
  greeting: { fontSize: 24, fontWeight: '700', color: COLORS.text },
  greetingSubtext: { fontSize: 15, color: COLORS.textSecondary, marginTop: 2, marginBottom: SPACING.xl },
  section: { marginBottom: SPACING.xl },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.sm },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.xs },
  sectionSubtext: { fontSize: 13, color: COLORS.textSecondary, marginBottom: SPACING.md },
  clearText: { color: COLORS.primary, fontSize: 13, fontWeight: '600' },
  timePresets: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.md },
  presetBtn: {
    flex: 1, paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm, borderWidth: 1.5, borderColor: COLORS.border,
    alignItems: 'center',
  },
  presetBtnActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryFaded },
  presetText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '600' },
  presetTextActive: { color: COLORS.primary },
  timeControls: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  timeBtn: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border,
    alignItems: 'center', justifyContent: 'center',
  },
  timeDisplay: {
    flex: 1, height: 68, borderRadius: BORDER_RADIUS.md,
    alignItems: 'center', justifyContent: 'center',
  },
  timeNumber: { fontSize: 32, fontWeight: '900', color: '#fff' },
  timeLabel: { fontSize: 12, color: 'rgba(255,255,255,0.8)', fontWeight: '600', marginTop: -2 },
  muscleGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  muscleCard: {
    width: '30.5%', paddingVertical: SPACING.md, paddingHorizontal: SPACING.sm,
    backgroundColor: COLORS.card, borderRadius: BORDER_RADIUS.md,
    borderWidth: 1.5, borderColor: COLORS.border,
    alignItems: 'center', position: 'relative',
  },
  muscleIconBg: {
    width: 48, height: 48, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  muscleName: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary, textAlign: 'center' },
  checkMark: {
    position: 'absolute', top: 6, right: 6,
    width: 18, height: 18, borderRadius: 9,
    alignItems: 'center', justifyContent: 'center',
  },
  generateBtn: {
    backgroundColor: COLORS.primary, borderRadius: BORDER_RADIUS.md,
    height: 58, alignItems: 'center', justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  generateBtnDisabled: { opacity: 0.45 },
  generateBtnContent: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  generateBtnText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  aiNote: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  aiNoteText: { color: COLORS.textMuted, fontSize: 12 },
});
