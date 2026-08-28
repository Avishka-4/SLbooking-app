import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../src/context/AuthContext';
import type { GoogleOAuthCallbackParams } from '../../src/lib/googleOAuth';
import { Colors, FontSize, FontWeight, Radius, Spacing } from '../../src/lib/theme';

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) || '';
}

export default function GoogleAuthCallbackScreen() {
  const params = useLocalSearchParams() as GoogleOAuthCallbackParams;
  const { completeGoogleLogin, loading } = useAuth();
  const handledKey = useRef('');
  const [failure, setFailure] = useState('');

  const callbackKey = useMemo(() => [
    first(params.code),
    first(params.state),
    first(params.error),
    first(params.error_description),
  ].join(':'), [params.code, params.error, params.error_description, params.state]);

  useEffect(() => {
    // On a cold start, let the persisted-cookie restore finish first. Otherwise
    // its earlier /api/auth/me request could resolve after this exchange and
    // overwrite the newly authenticated Google user with a signed-out state.
    if (loading) return;
    if (!callbackKey || callbackKey === ':::') {
      setFailure('Google returned an incomplete sign-in response.');
      return;
    }
    if (handledKey.current === callbackKey) return;
    handledKey.current = callbackKey;

    completeGoogleLogin(params)
      .then(() => router.replace('/(tabs)'))
      .catch((error: any) => {
        setFailure(error?.message || 'Google sign-in could not be completed.');
      });
  }, [callbackKey, completeGoogleLogin, loading, params]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <Image
          source={require('../../assets/company-logo-splash.png')}
          style={styles.logo}
          contentFit="contain"
          accessibilityLabel="SLbooking"
        />

        {failure ? (
          <>
            <Text style={styles.title}>Could not sign in</Text>
            <Text style={styles.message}>{failure}</Text>
            <TouchableOpacity
              style={styles.button}
              onPress={() => router.replace('/(auth)/login')}
              activeOpacity={0.8}
            >
              <Text style={styles.buttonText}>Back to Sign In</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.title}>Finishing Google sign-in</Text>
            <Text style={styles.message}>Securely connecting your SLbooking account...</Text>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  logo: { width: 210, height: 120, marginBottom: Spacing.xl },
  title: {
    color: Colors.text.primary,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    marginTop: Spacing.lg,
    textAlign: 'center',
  },
  message: {
    color: Colors.text.secondary,
    fontSize: FontSize.sm,
    lineHeight: 21,
    marginTop: Spacing.sm,
    textAlign: 'center',
  },
  button: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.xl,
    marginTop: Spacing.xl,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
  },
  buttonText: { color: '#FFFFFF', fontSize: FontSize.base, fontWeight: FontWeight.bold },
});
