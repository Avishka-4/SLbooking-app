import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { api } from '../../src/lib/mobileApi';
import { SUPPORT } from '../../src/lib/config';
import { Button } from '../../src/components/ui/Button';
import { useAuth } from '../../src/context/AuthContext';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../src/lib/theme';

export default function VerifyEmailScreen() {
  const { refresh } = useAuth();
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const inputs = useRef<Array<TextInput | null>>([]);

  const handleInput = (value: string, index: number) => {
    const next = [...code];
    next[index] = value;
    setCode(next);
    if (value && index < 5) inputs.current[index + 1]?.focus();
  };

  const handleBackspace = (index: number) => {
    if (!code[index] && index > 0) {
      const next = [...code];
      next[index - 1] = '';
      setCode(next);
      inputs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const otp = code.join('');
    if (otp.length < 6) {
      Toast.show({ type: 'error', text1: 'Enter the 6-digit code' });
      return;
    }
    setLoading(true);
    try {
      await api.auth.verifyEmailConfirm(otp);
      await refresh();
      Toast.show({ type: 'success', text1: 'Email verified!', text2: 'Welcome to SLbooking' });
      router.replace('/(tabs)');
    } catch {
      Toast.show({ type: 'error', text1: 'Invalid code', text2: 'Please try again' });
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await api.auth.verifyEmailResend();
      Toast.show({ type: 'success', text1: 'Code sent!', text2: 'Check your email' });
    } catch {
      Toast.show({ type: 'error', text1: 'Could not resend code' });
    } finally {
      setResending(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.card, Shadow.md]}>
          <View style={styles.iconWrap}>
            <Ionicons name="mail-open-outline" size={40} color={Colors.primary} />
          </View>
          <Text style={styles.title}>Verify your email</Text>
          <Text style={styles.desc}>
            We sent a 6-digit code to your email address. Enter it below to verify.
          </Text>
          <Text style={styles.desc}>Look for an email from {SUPPORT.email}. Check your spam folder too.</Text>

          <View style={styles.otpRow}>
            {code.map((digit, i) => (
              <TextInput
                key={i}
                ref={(r) => { inputs.current[i] = r; }}
                style={[styles.otpInput, digit && styles.otpFilled]}
                value={digit}
                onChangeText={(v) => handleInput(v.slice(-1), i)}
                onKeyPress={({ nativeEvent }) => {
                  if (nativeEvent.key === 'Backspace') handleBackspace(i);
                }}
                keyboardType="numeric"
                maxLength={1}
                textAlign="center"
              />
            ))}
          </View>

          <Button title="Verify Email" onPress={handleVerify} loading={loading} fullWidth size="lg" style={{ marginTop: 8 }} />

          <View style={styles.resendRow}>
            <Text style={styles.resendText}>Didn't receive a code? </Text>
            <TouchableOpacity onPress={handleResend} disabled={resending}>
              <Text style={styles.resendLink}>{resending ? 'Sending...' : 'Resend'}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={() => router.replace('/(tabs)')} style={styles.skipBtn}>
            <Text style={styles.skipText}>Skip for now</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { flexGrow: 1, padding: Spacing.base, justifyContent: 'center' },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.md,
  },
  iconWrap: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: Colors.primaryLighter,
    alignItems: 'center', justifyContent: 'center',
  },
  title: { fontSize: FontSize['2xl'], fontWeight: FontWeight.bold, color: Colors.text.primary },
  desc: { fontSize: FontSize.base, color: Colors.text.secondary, textAlign: 'center', lineHeight: 22 },
  otpRow: { flexDirection: 'row', gap: Spacing.sm, marginVertical: Spacing.md },
  otpInput: {
    width: 46, height: 56,
    borderWidth: 1.5, borderColor: Colors.border,
    borderRadius: Radius.md,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.text.primary,
    backgroundColor: Colors.surface,
  },
  otpFilled: { borderColor: Colors.primary, backgroundColor: Colors.primaryLighter },
  resendRow: { flexDirection: 'row', marginTop: 4 },
  resendText: { fontSize: FontSize.sm, color: Colors.text.secondary },
  resendLink: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.bold },
  skipBtn: { marginTop: 4 },
  skipText: { fontSize: FontSize.sm, color: Colors.text.tertiary, textDecorationLine: 'underline' },
});
