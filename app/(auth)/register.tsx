import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { useAuth } from '../../src/context/AuthContext';
import { Input } from '../../src/components/ui/Input';
import { Button } from '../../src/components/ui/Button';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../src/lib/theme';

export default function RegisterScreen() {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'Name is required';
    if (!email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Invalid email';
    if (!phone.trim()) e.phone = 'Phone is required';
    if (!password) e.password = 'Password is required';
    else if (password.length < 8) e.password = 'At least 8 characters';
    if (password !== confirm) e.confirm = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await register(name.trim(), email.trim().toLowerCase(), password, phone.trim());
      Toast.show({ type: 'success', text1: 'Account created!', text2: 'Please verify your email.' });
      router.push('/(auth)/verify-email');
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Registration failed';
      Toast.show({ type: 'error', text1: 'Error', text2: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
            </TouchableOpacity>
            <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={styles.logoIcon}>
              <Ionicons name="person-add" size={24} color="#fff" />
            </LinearGradient>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Join Sri Lanka's marketplace</Text>
          </View>

          <View style={[styles.card, Shadow.md]}>
            <View style={styles.form}>
              <Input
                label="Full Name"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
                error={errors.name}
                leftIcon={<Ionicons name="person-outline" size={20} color={Colors.text.tertiary} />}
                placeholder="Kamal Perera"
              />
              <Input
                label="Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                error={errors.email}
                leftIcon={<Ionicons name="mail-outline" size={20} color={Colors.text.tertiary} />}
                placeholder="kamal@example.com"
              />
              <Input
                label="Phone"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                error={errors.phone}
                leftIcon={<Ionicons name="call-outline" size={20} color={Colors.text.tertiary} />}
                placeholder="+94 77 123 4567"
              />
              <Input
                label="Password"
                value={password}
                onChangeText={setPassword}
                isPassword
                error={errors.password}
                leftIcon={<Ionicons name="lock-closed-outline" size={20} color={Colors.text.tertiary} />}
                placeholder="Min. 8 characters"
              />
              <Input
                label="Confirm Password"
                value={confirm}
                onChangeText={setConfirm}
                isPassword
                error={errors.confirm}
                leftIcon={<Ionicons name="lock-closed-outline" size={20} color={Colors.text.tertiary} />}
                placeholder="Repeat password"
              />

              <Text style={styles.terms}>
                By signing up, you agree to our{' '}
                <Text style={styles.termsLink}>Terms of Service</Text>
                {' '}and{' '}
                <Text style={styles.termsLink}>Privacy Policy</Text>
              </Text>

              <Button title="Create Account" onPress={handleRegister} loading={loading} fullWidth size="lg" />
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
                <Text style={styles.footerLink}>Sign in</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { flexGrow: 1, paddingBottom: 40 },
  header: { alignItems: 'center', paddingTop: 24, paddingBottom: 20, gap: 8, position: 'relative' },
  backBtn: { position: 'absolute', top: 24, left: Spacing.base },
  logoIcon: {
    width: 56, height: 56, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
  },
  title: { fontSize: FontSize['2xl'], fontWeight: FontWeight.bold, color: Colors.text.primary },
  subtitle: { fontSize: FontSize.base, color: Colors.text.secondary },
  card: {
    margin: Spacing.base,
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
  },
  form: { gap: Spacing.md },
  terms: { fontSize: FontSize.xs, color: Colors.text.secondary, textAlign: 'center', lineHeight: 18 },
  termsLink: { color: Colors.primary, fontWeight: FontWeight.semibold },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: Spacing.lg },
  footerText: { fontSize: FontSize.base, color: Colors.text.secondary },
  footerLink: { fontSize: FontSize.base, color: Colors.primary, fontWeight: FontWeight.bold },
});
