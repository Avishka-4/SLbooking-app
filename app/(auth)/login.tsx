import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  KeyboardAvoidingView, Platform, Animated, ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import Toast from 'react-native-toast-message';
import { useAuth } from '../../src/context/AuthContext';
import { Input } from '../../src/components/ui/Input';
import { Button } from '../../src/components/ui/Button';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../src/lib/theme';

export default function LoginScreen() {
  const { login, loginWithGoogle } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const logoScale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(logoScale, { toValue: 1, useNativeDriver: true, tension: 80, friction: 8 }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true, delay: 150 }),
      Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, tension: 70, friction: 9, delay: 200 }),
    ]).start();
  }, []);

  const validate = () => {
    const e: typeof errors = {};
    if (!email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Invalid email';
    if (!password) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    setLoading(true);
    try {
      await login(email.trim().toLowerCase(), password);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Toast.show({ type: 'success', text1: 'Welcome back!' });
      router.replace('/(tabs)');
    } catch (err: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      const msg = err?.message || 'Invalid credentials';
      Toast.show({ type: 'error', text1: 'Login failed', text2: msg });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (loading || googleLoading) return;
    Haptics.selectionAsync();
    setGoogleLoading(true);
    try {
      const signedIn = await loginWithGoogle();
      if (!signedIn) return;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Toast.show({ type: 'success', text1: 'Signed in with Google' });
      router.replace('/(tabs)');
    } catch (err: any) {
      if (err?.code === 'ACCESS_DENIED') return;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Toast.show({
        type: 'error',
        text1: 'Google sign-in failed',
        text2: err?.message || 'Please try again.',
      });
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#f0fdf4', '#dcfce7', Colors.background]} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

            {/* Top Bar with Skip/Guest Button */}
            <View style={styles.topBar}>
              <View style={{ flex: 1 }} />
              <TouchableOpacity
                style={styles.skipBtn}
                onPress={() => {
                  Haptics.selectionAsync();
                  router.replace('/(tabs)');
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.skipText}>Explore as Guest</Text>
                <Ionicons name="arrow-forward" size={15} color={Colors.primary} />
              </TouchableOpacity>
            </View>

            {/* Logo */}
            <Animated.View style={[styles.logoWrap, { transform: [{ scale: logoScale }] }]}>
              <Image
                source={require('../../assets/company-logo-splash.png')}
                style={styles.logo}
                contentFit="contain"
              />
              <Text style={styles.tagline}>Explore Sri Lanka. Discover more.</Text>
            </Animated.View>

            {/* Card */}
            <Animated.View style={[styles.card, Shadow.lg, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
              <View style={styles.cardHeader}>
                <Text style={styles.title}>Welcome back</Text>
                <Text style={styles.subtitle}>Sign in to continue exploring</Text>
              </View>

              <View style={styles.form}>
                <Input
                  label="Email address"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  error={errors.email}
                  leftIcon={<Ionicons name="mail-outline" size={20} color={Colors.text.tertiary} />}
                  placeholder="you@example.com"
                />
                <Input
                  label="Password"
                  value={password}
                  onChangeText={setPassword}
                  isPassword
                  error={errors.password}
                  leftIcon={<Ionicons name="lock-closed-outline" size={20} color={Colors.text.tertiary} />}
                  placeholder="Your password"
                />

                <TouchableOpacity
                  onPress={() => {
                    Haptics.selectionAsync();
                    router.push('/(auth)/forgot-password');
                  }}
                  style={{ alignSelf: 'flex-end' }}
                >
                  <Text style={styles.forgotLink}>Forgot password?</Text>
                </TouchableOpacity>

                <Button title="Sign In" onPress={handleLogin} loading={loading} fullWidth size="lg" />
              </View>

              {/* Social Login Divider */}
              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>or continue with</Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Google Login */}
              <View style={styles.socialRow}>
                <TouchableOpacity
                  style={[styles.socialBtn, Shadow.sm, (loading || googleLoading) && styles.socialBtnDisabled]}
                  onPress={handleGoogleLogin}
                  disabled={loading || googleLoading}
                  activeOpacity={0.8}
                >
                  {googleLoading ? (
                    <ActivityIndicator size="small" color={Colors.primary} />
                  ) : (
                    <>
                      <Ionicons name="logo-google" size={18} color="#EA4335" />
                      <Text style={styles.socialBtnText}>Google</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>

              {/* Continue as Guest Button */}
              <TouchableOpacity
                style={styles.guestBtn}
                onPress={() => {
                  Haptics.selectionAsync();
                  router.replace('/(tabs)');
                }}
                activeOpacity={0.8}
              >
                <Ionicons name="compass-outline" size={18} color={Colors.text.secondary} />
                <Text style={styles.guestBtnText}>Continue as Guest</Text>
              </TouchableOpacity>

              <View style={styles.dividerCompact}>
                <View style={styles.dividerLine} />
              </View>

              <TouchableOpacity
                style={styles.registerBtn}
                onPress={() => {
                  Haptics.selectionAsync();
                  router.push('/(auth)/register');
                }}
              >
                <Text style={styles.registerText}>Don’t have an account? </Text>
                <Text style={styles.registerLink}>Sign up free</Text>
              </TouchableOpacity>
            </Animated.View>

            {/* Bottom trust row */}
            <Animated.View style={[styles.trustRow, { opacity: fadeAnim }]}>
              {[
                { icon: 'shield-checkmark-outline', text: 'Secure' },
                { icon: 'people-outline', text: 'Community' },
                { icon: 'star-outline', text: 'Trusted' },
              ].map((item) => (
                <View key={item.text} style={styles.trustItem}>
                  <Ionicons name={item.icon as any} size={16} color={Colors.primary} />
                  <Text style={styles.trustText}>{item.text}</Text>
                </View>
              ))}
            </Animated.View>

          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, paddingBottom: 40, paddingHorizontal: Spacing.base },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  skipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primaryLighter,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  skipText: {
    fontSize: FontSize.xs,
    color: Colors.primary,
    fontWeight: FontWeight.bold,
  },

  logoWrap: { alignItems: 'center', paddingTop: 8, paddingBottom: 8 },
  logo: { width: 200, height: 110 },
  tagline: { fontSize: FontSize.sm, color: Colors.text.secondary, marginTop: 4, fontWeight: FontWeight.medium },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius['2xl'],
    padding: Spacing.xl,
    marginTop: 4,
  },
  cardHeader: { marginBottom: Spacing.xl },
  title: { fontSize: FontSize['2xl'], fontWeight: FontWeight.bold, color: Colors.text.primary },
  subtitle: { fontSize: FontSize.base, color: Colors.text.secondary, marginTop: 4 },

  form: { gap: Spacing.md },
  forgotLink: {
    fontSize: FontSize.sm, color: Colors.primary,
    fontWeight: FontWeight.semibold, marginTop: -4,
  },

  divider: {
    flexDirection: 'row', alignItems: 'center',
    gap: Spacing.sm, marginTop: Spacing.lg, marginBottom: Spacing.md,
  },
  dividerCompact: {
    marginVertical: Spacing.sm,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: Colors.border },
  dividerText: { fontSize: FontSize.xs, color: Colors.text.tertiary, textTransform: 'uppercase', letterSpacing: 0.5 },

  socialRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  socialBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    paddingVertical: 12,
  },
  socialBtnText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.text.primary,
  },
  socialBtnDisabled: { opacity: 0.65 },

  guestBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    marginTop: 4,
  },
  guestBtnText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.text.secondary,
  },

  registerBtn: { flexDirection: 'row', justifyContent: 'center', paddingVertical: 4, marginTop: 4 },
  registerText: { fontSize: FontSize.base, color: Colors.text.secondary },
  registerLink: { fontSize: FontSize.base, color: Colors.primary, fontWeight: FontWeight.bold },

  trustRow: {
    flexDirection: 'row', justifyContent: 'center', gap: Spacing.xl,
    marginTop: Spacing.xl, paddingBottom: 8,
  },
  trustItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  trustText: { fontSize: FontSize.xs, color: Colors.text.secondary, fontWeight: FontWeight.medium },
});
