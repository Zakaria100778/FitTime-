import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Switch,
  ScrollView, Modal, TextInput, ActivityIndicator, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS } from '../constants/theme';
import { authAPI, userAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

function SettingRow({ icon, label, sublabel, onPress, rightElement, destructive }) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={onPress ? 0.7 : 1}>
      <View style={[styles.rowIcon, destructive && styles.rowIconDestructive]}>
        <Ionicons name={icon} size={20} color={destructive ? COLORS.error : COLORS.primary} />
      </View>
      <View style={styles.rowText}>
        <Text style={[styles.rowLabel, destructive && styles.rowLabelDestructive]}>{label}</Text>
        {sublabel ? <Text style={styles.rowSublabel}>{sublabel}</Text> : null}
      </View>
      {rightElement || (onPress && !destructive && (
        <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
      ))}
    </TouchableOpacity>
  );
}

function InputModal({ visible, title, fields, loading, error, onCancel, onSubmit }) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <Text style={styles.modalTitle}>{title}</Text>
          {fields}
          {!!error && (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={14} color={COLORS.error} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}
          <View style={styles.modalButtons}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onCancel} disabled={loading}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.submitBtn} onPress={onSubmit} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.submitText}>Save</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export default function SettingsScreen() {
  const { user, logout, updateUser } = useAuth();
  const [darkMode] = useState(true); // Always dark — UI placeholder

  // Change Password modal
  const [showPwModal, setShowPwModal] = useState(false);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState('');

  // Change Email modal
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [emailPw, setEmailPw] = useState('');
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailError, setEmailError] = useState('');

  const handleChangePassword = async () => {
    setPwError('');
    if (!currentPw || !newPw || !confirmPw) { setPwError('All fields are required'); return; }
    if (newPw.length < 6) { setPwError('New password must be at least 6 characters'); return; }
    if (newPw !== confirmPw) { setPwError('Passwords do not match'); return; }
    setPwLoading(true);
    try {
      await authAPI.changePassword(currentPw, newPw);
      setShowPwModal(false);
      setCurrentPw(''); setNewPw(''); setConfirmPw('');
      Alert.alert('Success', 'Your password has been updated.');
    } catch (err) {
      setPwError(err.response?.data?.message || 'Failed to update password.');
    } finally {
      setPwLoading(false);
    }
  };

  const handleChangeEmail = async () => {
    setEmailError('');
    if (!newEmail.trim() || !emailPw) { setEmailError('All fields are required'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail.trim())) { setEmailError('Invalid email format'); return; }
    setEmailLoading(true);
    try {
      await userAPI.changeEmail(newEmail.trim(), emailPw);
      await updateUser({ email: newEmail.trim() });
      setShowEmailModal(false);
      setNewEmail(''); setEmailPw('');
      Alert.alert('Success', 'Your email has been updated.');
    } catch (err) {
      setEmailError(err.response?.data?.message || 'Failed to update email.');
    } finally {
      setEmailLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: logout },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Account Info */}
        <View style={styles.profileBanner}>
          <View style={styles.avatarSmall}>
            <Text style={styles.avatarText}>{(user?.username || 'U').slice(0, 2).toUpperCase()}</Text>
          </View>
          <View>
            <Text style={styles.profileName}>{user?.username}</Text>
            <Text style={styles.profileEmail}>{user?.email}</Text>
          </View>
        </View>

        {/* Account Section */}
        <Text style={styles.sectionLabel}>ACCOUNT</Text>
        <View style={styles.sectionCard}>
          <SettingRow
            icon="mail-outline"
            label="Change Email"
            sublabel={user?.email}
            onPress={() => { setEmailError(''); setNewEmail(''); setEmailPw(''); setShowEmailModal(true); }}
          />
          <View style={styles.rowDivider} />
          <SettingRow
            icon="lock-closed-outline"
            label="Change Password"
            sublabel="Update your password"
            onPress={() => { setPwError(''); setCurrentPw(''); setNewPw(''); setConfirmPw(''); setShowPwModal(true); }}
          />
        </View>

        {/* Appearance Section */}
        <Text style={styles.sectionLabel}>APPEARANCE</Text>
        <View style={styles.sectionCard}>
          <SettingRow
            icon="moon-outline"
            label="Dark Mode"
            sublabel="Dark theme is always enabled"
            rightElement={
              <Switch
                value={darkMode}
                onValueChange={() => {}}
                trackColor={{ false: COLORS.border, true: COLORS.primary }}
                thumbColor="#fff"
              />
            }
          />
        </View>

        {/* About Section */}
        <Text style={styles.sectionLabel}>ABOUT</Text>
        <View style={styles.sectionCard}>
          <SettingRow
            icon="information-circle-outline"
            label="Version"
            sublabel="FitTime 1.0.0"
          />
        </View>

        {/* Danger Zone */}
        <View style={styles.sectionCard}>
          <SettingRow
            icon="log-out-outline"
            label="Sign Out"
            onPress={handleLogout}
            destructive
          />
        </View>
      </ScrollView>

      {/* Change Password Modal */}
      <InputModal
        visible={showPwModal}
        title="Change Password"
        loading={pwLoading}
        error={pwError}
        onCancel={() => setShowPwModal(false)}
        onSubmit={handleChangePassword}
        fields={
          <>
            <ModalInput placeholder="Current Password" value={currentPw} onChangeText={setCurrentPw} secureTextEntry />
            <ModalInput placeholder="New Password" value={newPw} onChangeText={setNewPw} secureTextEntry />
            <ModalInput placeholder="Confirm New Password" value={confirmPw} onChangeText={setConfirmPw} secureTextEntry />
          </>
        }
      />

      {/* Change Email Modal */}
      <InputModal
        visible={showEmailModal}
        title="Change Email"
        loading={emailLoading}
        error={emailError}
        onCancel={() => setShowEmailModal(false)}
        onSubmit={handleChangeEmail}
        fields={
          <>
            <ModalInput placeholder="New Email Address" value={newEmail} onChangeText={setNewEmail} keyboardType="email-address" autoCapitalize="none" />
            <ModalInput placeholder="Current Password (to confirm)" value={emailPw} onChangeText={setEmailPw} secureTextEntry />
          </>
        }
      />
    </SafeAreaView>
  );
}

function ModalInput({ placeholder, value, onChangeText, secureTextEntry, keyboardType, autoCapitalize }) {
  return (
    <TextInput
      style={styles.modalInput}
      placeholder={placeholder}
      placeholderTextColor={COLORS.textMuted}
      value={value}
      onChangeText={onChangeText}
      secureTextEntry={secureTextEntry}
      keyboardType={keyboardType}
      autoCapitalize={autoCapitalize || 'none'}
      autoCorrect={false}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingHorizontal: SPACING.lg, paddingTop: SPACING.md, paddingBottom: SPACING.md,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  headerTitle: { fontSize: 26, fontWeight: '800', color: COLORS.text },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  profileBanner: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    backgroundColor: COLORS.card, borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1, borderColor: COLORS.border,
    padding: SPACING.md, marginBottom: SPACING.xl,
  },
  avatarSmall: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: COLORS.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: 18, fontWeight: '900', color: '#fff' },
  profileName: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  profileEmail: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  sectionLabel: {
    fontSize: 11, fontWeight: '700', color: COLORS.textMuted,
    letterSpacing: 1, marginBottom: SPACING.sm, marginLeft: SPACING.sm,
  },
  sectionCard: {
    backgroundColor: COLORS.card, borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1, borderColor: COLORS.border,
    marginBottom: SPACING.xl, overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', padding: SPACING.md },
  rowIcon: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: COLORS.primaryFaded,
    alignItems: 'center', justifyContent: 'center',
    marginRight: SPACING.md,
  },
  rowIconDestructive: { backgroundColor: COLORS.errorFaded },
  rowText: { flex: 1 },
  rowLabel: { fontSize: 16, fontWeight: '600', color: COLORS.text },
  rowLabelDestructive: { color: COLORS.error },
  rowSublabel: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  rowDivider: { height: 1, backgroundColor: COLORS.border, marginLeft: 52 },
  // Modal
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.7)',
    alignItems: 'center', justifyContent: 'center',
    padding: SPACING.lg,
  },
  modalCard: {
    backgroundColor: COLORS.surface, borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1, borderColor: COLORS.border,
    padding: SPACING.lg, width: '100%',
  },
  modalTitle: { fontSize: 20, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.lg },
  modalInput: {
    backgroundColor: COLORS.card, borderRadius: BORDER_RADIUS.md,
    borderWidth: 1, borderColor: COLORS.border,
    height: 48, paddingHorizontal: SPACING.md,
    color: COLORS.text, fontSize: 15, marginBottom: SPACING.sm,
  },
  errorBox: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    backgroundColor: COLORS.errorFaded, borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.sm, marginBottom: SPACING.sm,
  },
  errorText: { color: COLORS.error, fontSize: 13, flex: 1 },
  modalButtons: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.sm },
  cancelBtn: {
    flex: 1, height: 46, borderRadius: BORDER_RADIUS.md,
    borderWidth: 1.5, borderColor: COLORS.border,
    alignItems: 'center', justifyContent: 'center',
  },
  cancelText: { color: COLORS.textSecondary, fontWeight: '600' },
  submitBtn: {
    flex: 1, height: 46, borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  submitText: { color: '#fff', fontWeight: '700' },
});
