import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS } from '../constants/theme';
import { authAPI } from '../services/api';

export default function ForgotPasswordScreen({ navigation }) {
  const [method, setMethod] = useState('email'); // 'email' | 'phone'
  const [step, setStep] = useState('input'); // 'input' | 'otp' | 'reset'

  // email flow
  const [email, setEmail] = useState('');

  // phone flow
  const [phone, setPhone] = useState('');
  const [username, setUsername] = useState('');
  const [otp, setOtp] = useState('');

  // shared reset step
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const reset = () => {
    setStep('input'); setError(''); setSuccessMsg('');
    setOtp(''); setResetToken(''); setNewPassword(''); setConfirmPassword('');
    setEmail(''); setPhone(''); setUsername('');
  };

  // ─── Email flow ────────────────────────────────────────────────────────────

  const handleSendEmail = async () => {
    setError('');
    if (!email.trim()) { setError('Please enter your email address'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address'); return;
    }
    setLoading(true);
    try {
      await authAPI.forgotPassword(email.trim());
      setStep('reset');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ─── Phone flow ────────────────────────────────────────────────────────────

  const handleSendOtp = async () => {
    setError('');
    if (!phone.trim()) { setError('Please enter your phone number'); return; }
    if (!username.trim()) { setError('Please enter your username'); return; }
    setLoading(true);
    try {
      await authAPI.forgotPasswordPhone(phone.trim(), username.trim());
      setStep('otp');
      setSuccessMsg('A 6-digit code has been sent to your phone.');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setError('');
    if (!otp.trim() || otp.trim().length !== 6) { setError('Please enter the 6-digit code'); return; }
    setLoading(true);
    try {
      const res = await authAPI.verifyPhoneOtp(phone.trim(), otp.trim(), username.trim());
      setResetToken(res.data.resetToken);
      setSuccessMsg('');
      setStep('reset');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired code.');
    } finally {
      setLoading(false);
    }
  };

  // ─── Shared reset step ─────────────────────────────────────────────────────

  const handleResetPassword = async () => {
    setError('');
    if (!resetToken.trim()) { setError('Reset token is missing'); return; }
    const trimmedPassword = newPassword.trim();
    if (!trimmedPassword || trimmedPassword.length < 6) { setError('Password must be at least 6 characters'); return; }
    if (trimmedPassword !== confirmPassword.trim()) { setError('Passwords do not match'); return; }
    setLoading(true);
    try {
      await authAPI.resetPassword(resetToken.trim(), trimmedPassword);
      setSuccessMsg('Password reset successfully!');
      setTimeout(() => navigation.navigate('Login'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ─── Render ────────────────────────────────────────────────────────────────

  const getTitle = () => {
    if (step === 'otp') return 'Enter Code';
    if (step === 'reset') return 'New Password';
    return 'Forgot Password?';
  };

  const getSubtitle = () => {
    if (step === 'otp') return `Enter the 6-digit code sent to ${phone}.`;
    if (step === 'reset') return 'Choose a new password for your account.';
    return method === 'phone'
      ? 'Enter your phone number and username to receive a verification code.'
      : "Enter your email and we'll send you a reset token.";
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>

          <View style={styles.iconContainer}>
            <Ionicons name="lock-open-outline" size={48} color={COLORS.primary} />
          </View>

          <Text style={styles.title}>{getTitle()}</Text>
          <Text style={styles.subtitle}>{getSubtitle()}</Text>

          {/* Method toggle — only on the initial input step */}
          {step === 'input' && (
            <View style={styles.toggle}>
              <TouchableOpacity
                style={[styles.toggleBtn, method === 'phone' && styles.toggleBtnActive]}
                onPress={() => { setMethod('phone'); setError(''); setResetToken(''); }}
              >
                <Ionicons name="phone-portrait-outline" size={16} color={method === 'phone' ? '#fff' : COLORS.textSecondary} />
                <Text style={[styles.toggleText, method === 'phone' && styles.toggleTextActive]}>Phone</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleBtn, method === 'email' && styles.toggleBtnActive]}
                onPress={() => { setMethod('email'); setError(''); setResetToken(''); }}
              >
                <Ionicons name="mail-outline" size={16} color={method === 'email' ? '#fff' : COLORS.textSecondary} />
                <Text style={[styles.toggleText, method === 'email' && styles.toggleTextActive]}>Email</Text>
              </TouchableOpacity>
            </View>
          )}

          {!!error && (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={16} color={COLORS.error} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}
          {!!successMsg && (
            <View style={styles.successBox}>
              <Ionicons name="checkmark-circle" size={16} color={COLORS.success} />
              <Text style={styles.successText}>{successMsg}</Text>
            </View>
          )}

          {/* Phone — input step */}
          {step === 'input' && method === 'phone' && (
            <>
              <View style={styles.inputRow}>
                <Ionicons name="person-outline" size={20} color={COLORS.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Username"
                  placeholderTextColor={COLORS.textMuted}
                  value={username}
                  onChangeText={setUsername}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
              <View style={styles.inputRow}>
                <Ionicons name="phone-portrait-outline" size={20} color={COLORS.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Phone Number"
                  placeholderTextColor={COLORS.textMuted}
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                />
              </View>
              <TouchableOpacity
                style={[styles.btn, loading && styles.btnDisabled]}
                onPress={handleSendOtp}
                disabled={loading}
                activeOpacity={0.85}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Send Code</Text>}
              </TouchableOpacity>
            </>
          )}

          {/* Email — input step */}
          {step === 'input' && method === 'email' && (
            <>
              <View style={styles.inputRow}>
                <Ionicons name="mail-outline" size={20} color={COLORS.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Email Address"
                  placeholderTextColor={COLORS.textMuted}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
              <TouchableOpacity
                style={[styles.btn, loading && styles.btnDisabled]}
                onPress={handleSendEmail}
                disabled={loading}
                activeOpacity={0.85}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Send Reset Token</Text>}
              </TouchableOpacity>
            </>
          )}

          {/* OTP step (phone only) */}
          {step === 'otp' && (
            <>
              <View style={styles.inputRow}>
                <Ionicons name="keypad-outline" size={20} color={COLORS.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="6-digit code"
                  placeholderTextColor={COLORS.textMuted}
                  value={otp}
                  onChangeText={setOtp}
                  keyboardType="number-pad"
                  maxLength={6}
                />
              </View>
              <TouchableOpacity
                style={[styles.btn, loading && styles.btnDisabled]}
                onPress={handleVerifyOtp}
                disabled={loading}
                activeOpacity={0.85}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Verify Code</Text>}
              </TouchableOpacity>
              <TouchableOpacity onPress={() => { reset(); }} style={styles.resendRow}>
                <Text style={styles.resendText}>Resend code</Text>
              </TouchableOpacity>
            </>
          )}

          {/* Reset password step (shared) */}
          {step === 'reset' && (
            <>
              {method === 'email' && (
                <View style={styles.inputRow}>
                  <Ionicons name="key-outline" size={20} color={COLORS.textSecondary} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Reset Token"
                    placeholderTextColor={COLORS.textMuted}
                    value={resetToken}
                    onChangeText={setResetToken}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
              )}
              <View style={styles.inputRow}>
                <Ionicons name="lock-closed-outline" size={20} color={COLORS.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="New Password"
                  placeholderTextColor={COLORS.textMuted}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secureTextEntry
                />
              </View>
              <View style={styles.inputRow}>
                <Ionicons name="lock-closed-outline" size={20} color={COLORS.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Confirm New Password"
                  placeholderTextColor={COLORS.textMuted}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                />
              </View>
              <TouchableOpacity
                style={[styles.btn, loading && styles.btnDisabled]}
                onPress={handleResetPassword}
                disabled={loading}
                activeOpacity={0.85}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Reset Password</Text>}
              </TouchableOpacity>
              <TouchableOpacity onPress={reset} style={styles.resendRow}>
                <Text style={styles.resendText}>Start over</Text>
              </TouchableOpacity>
            </>
          )}

          <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.backToLogin}>
            <Text style={styles.backToLoginText}>Back to Sign In</Text>
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: SPACING.lg, paddingTop: SPACING.md, paddingBottom: SPACING.xl },
  backBtn: { marginBottom: SPACING.lg },
  iconContainer: {
    width: 88, height: 88, borderRadius: 44,
    backgroundColor: COLORS.primaryFaded,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: SPACING.xl,
  },
  title: { fontSize: 26, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.xs },
  subtitle: { fontSize: 15, color: COLORS.textSecondary, marginBottom: SPACING.xl, lineHeight: 22 },
  toggle: {
    flexDirection: 'row', backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.md, borderWidth: 1, borderColor: COLORS.border,
    marginBottom: SPACING.lg, padding: 4, gap: 4,
  },
  toggleBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 10, borderRadius: BORDER_RADIUS.sm,
  },
  toggleBtnActive: { backgroundColor: COLORS.primary },
  toggleText: { fontSize: 15, fontWeight: '600', color: COLORS.textSecondary },
  toggleTextActive: { color: '#fff' },
  errorBox: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    backgroundColor: COLORS.errorFaded, borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md, marginBottom: SPACING.md,
  },
  errorText: { color: COLORS.error, fontSize: 14, flex: 1 },
  successBox: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    backgroundColor: COLORS.successFaded, borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md, marginBottom: SPACING.md,
  },
  successText: { color: COLORS.success, fontSize: 14, flex: 1 },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.card, borderRadius: BORDER_RADIUS.md,
    borderWidth: 1, borderColor: COLORS.border,
    paddingHorizontal: SPACING.md, marginBottom: SPACING.md,
  },
  inputIcon: { marginRight: SPACING.sm },
  input: { flex: 1, height: 52, color: COLORS.text, fontSize: 16 },
  btn: {
    backgroundColor: COLORS.primary, borderRadius: BORDER_RADIUS.md,
    height: 54, alignItems: 'center', justifyContent: 'center',
    marginTop: SPACING.sm, marginBottom: SPACING.md,
  },
  btnDisabled: { opacity: 0.65 },
  btnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  resendRow: { alignItems: 'center', marginBottom: SPACING.md },
  resendText: { color: COLORS.primary, fontSize: 14, fontWeight: '600' },
  backToLogin: { alignItems: 'center', marginTop: SPACING.md },
  backToLoginText: { color: COLORS.textSecondary, fontSize: 15 },
});
