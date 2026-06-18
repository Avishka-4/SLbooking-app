import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { api } from '../../src/lib/api';
import { Input } from '../../src/components/ui/Input';
import { Button } from '../../src/components/ui/Button';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../src/lib/theme';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim()) return;
    setLoading(true);
    try {
      await api.auth.resetPassword(email.trim().toLowerCase());
      setSent(true);
    } catch {
      Toast.show({ type: 'error', text1: 'Error', text2: 'Could not send reset email' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
          </TouchableOpacity>
        </View>

        <View style={[styles.card, Shadow.md]}>
          <View style={styles.iconWrap}>
            <Ionicons name="key-outline" size={40} color={Colors.primary} />
          </View>

          {sent ? (
            <View style={styles.sentState}>
              <Ionicons name="checkmark-circle" size={64} color={Colors.primary} />
              <Text style={styles.title}>Email Sent!</Text>
              <Text style={styles.desc}>
                We've sent a password reset link to {email}. Check your inbox.
              </Text>
              <Button title="Back to Login" onPress={() => router.push('/(auth)/login')} fullWidth style={{ marginTop: 24 }} />
            </View>
          ) : (
            <>
              <Text style={styles.title}>Forgot Password?</Text>
              <Text style={styles.desc}>
                Enter your email and we'll send you a link to reset your password.
              </Text>
              <View style={styles.form}>
                <Input
                  label="Email"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  leftIcon={<Ionicons name="mail-outline" size={20} color={Colors.text.tertiary} />}
                  placeholder="you@example.com"
                />
                <Button title="Send Reset Link" onPress={handleSubmit} loading={loading} fullWidth size="lg" />
              </View>
              <TouchableOpacity onPress={() => router.back()} style={styles.backLink}>
                <Ionicons name="arrow-back" size={16} color={Colors.primary} />
                <Text style={styles.backLinkText}>Back to login</Text>
              </TouchableOpacity>
            </>
          )}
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
  form: { width: '100%', gap: Spacing.md, marginTop: Spacing.xl },
  sentState: { alignItems: 'center', gap: Spacing.md },
  backLink: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: Spacing.lg },
  backLinkText: { color: Colors.primary, fontWeight: FontWeight.semibold, fontSize: FontSize.base },
});
