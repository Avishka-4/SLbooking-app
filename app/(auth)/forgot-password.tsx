import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../src/components/ui/Button';
import { Input } from '../../src/components/ui/Input';
import { api } from '../../src/lib/mobileApi';
import { SUPPORT } from '../../src/lib/config';
import Toast from 'react-native-toast-message';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../src/lib/theme';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string>();

  const handleReset = async () => {
    if (loading) return;
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Enter a valid email address.');
      return;
    }
    setError(undefined);
    setLoading(true);
    try {
      await api.auth.resetPassword(normalizedEmail);
      setSent(true);
    } catch {
      Toast.show({ type: 'error', text1: 'Could not request a reset email', text2: 'Please try again shortly.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
          </TouchableOpacity>
        </View>

        <View style={[styles.card, Shadow.md]}>
          <View style={styles.iconWrap}>
            <Ionicons name="key-outline" size={40} color={Colors.primary} />
          </View>

          <Text style={styles.title}>{sent ? 'Check your email' : 'Password reset'}</Text>
          <Text style={styles.desc}>
            {sent
              ? `If an account exists for this email, you will receive a reset link from ${SUPPORT.email}. Check your spam folder too.`
              : 'Enter your account email address and we will send you a password reset link.'}
          </Text>
          {!sent && (
            <View style={styles.form}>
              <Input
                label="Email address"
                value={email}
                onChangeText={(value) => { setEmail(value); setError(undefined); }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                placeholder="you@example.com"
                error={error}
                editable={!loading}
                onSubmitEditing={handleReset}
              />
              <Button title="Send Reset Link" onPress={handleReset} loading={loading} fullWidth />
            </View>
          )}
          <View style={styles.notice}>
            <Ionicons name="shield-checkmark-outline" size={20} color={Colors.primary} />
            <Text style={styles.noticeText}>Follow the email link to set your password on the SLbooking website, then return to the app to sign in.</Text>
          </View>
          <Button title="Back to Login" onPress={() => router.replace('/(auth)/login')} fullWidth style={{ marginTop: 24 }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { flexGrow: 1, padding: Spacing.base },
  header: { marginBottom: Spacing.md },
  backBtn: { padding: 4 },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    marginTop: Spacing.xl,
  },
  iconWrap: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: Colors.primaryLighter,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  title: { fontSize: FontSize['2xl'], fontWeight: FontWeight.bold, color: Colors.text.primary, textAlign: 'center' },
  desc: { fontSize: FontSize.base, color: Colors.text.secondary, textAlign: 'center', marginTop: 8, lineHeight: 22 },
  notice: { flexDirection: 'row', gap: 10, backgroundColor: Colors.primaryLighter, borderRadius: Radius.md, padding: 14, marginTop: Spacing.xl },
  noticeText: { flex: 1, color: Colors.text.secondary, fontSize: FontSize.sm, lineHeight: 20 },
  form: { width: '100%', gap: Spacing.md, marginTop: Spacing.lg },
  backLink: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: Spacing.lg },
  backLinkText: { color: Colors.primary, fontWeight: FontWeight.semibold, fontSize: FontSize.base },
});
