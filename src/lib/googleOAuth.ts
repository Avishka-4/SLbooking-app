import { Platform } from 'react-native';
import * as Crypto from 'expo-crypto';
import * as WebBrowser from 'expo-web-browser';
import { ApiError } from './apiHelpers';
import { API_BASE_URL } from './config';
import { api } from './mobileApi';
import { Storage } from './storage';
import type { CurrentUser } from './types';

const GOOGLE_CLIENT_ID = 'slbooking-mobile';
const GOOGLE_REDIRECT_URI = 'slbooking://auth/callback';
const PENDING_GOOGLE_OAUTH_KEY = 'slb_google_oauth_pending';
const PENDING_MAX_AGE_MS = 10 * 60 * 1000;

type CallbackValue = string | string[] | undefined;

export interface GoogleOAuthCallbackParams {
  code?: CallbackValue;
  state?: CallbackValue;
  error?: CallbackValue;
  error_description?: CallbackValue;
}

interface PendingGoogleOAuth {
  state: string;
  codeVerifier: string;
  redirectUri: typeof GOOGLE_REDIRECT_URI;
  createdAt: number;
}

interface NormalizedCallback {
  code?: string;
  state?: string;
  error?: string;
  errorDescription?: string;
}

let activeCompletion: {
  key: string;
  promise: Promise<CurrentUser>;
} | null = null;

// Required for browser-popup completion on web and harmless in native builds.
WebBrowser.maybeCompleteAuthSession();

function first(value: CallbackValue): string | undefined {
  const candidate = Array.isArray(value) ? value[0] : value;
  return typeof candidate === 'string' && candidate.trim() ? candidate.trim() : undefined;
}

function normalizeCallback(params: GoogleOAuthCallbackParams): NormalizedCallback {
  return {
    code: first(params.code),
    state: first(params.state),
    error: first(params.error),
    errorDescription: first(params.error_description),
  };
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function toBase64Url(value: string): string {
  return value.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

async function randomHex(byteCount: number): Promise<string> {
  return bytesToHex(await Crypto.getRandomBytesAsync(byteCount));
}

async function createPendingRequest(): Promise<PendingGoogleOAuth> {
  const state = await randomHex(32);
  const codeVerifier = await randomHex(32);
  const pending: PendingGoogleOAuth = {
    state,
    codeVerifier,
    redirectUri: GOOGLE_REDIRECT_URI,
    createdAt: Date.now(),
  };

  try {
    await Storage.setItem(PENDING_GOOGLE_OAUTH_KEY, JSON.stringify(pending));
  } catch {
    throw new ApiError(
      'Secure sign-in could not be prepared on this device. Please restart the app and try again.',
      undefined,
      'OAUTH_STORAGE_UNAVAILABLE',
    );
  }

  return pending;
}

async function readPendingRequest(): Promise<PendingGoogleOAuth | null> {
  const stored = await Storage.getItem(PENDING_GOOGLE_OAUTH_KEY);
  if (!stored) return null;

  try {
    const pending = JSON.parse(stored) as Partial<PendingGoogleOAuth>;
    const isValid = typeof pending.state === 'string'
      && typeof pending.codeVerifier === 'string'
      && pending.redirectUri === GOOGLE_REDIRECT_URI
      && typeof pending.createdAt === 'number'
      && Date.now() - pending.createdAt >= 0
      && Date.now() - pending.createdAt <= PENDING_MAX_AGE_MS;
    return isValid ? pending as PendingGoogleOAuth : null;
  } catch {
    return null;
  }
}

async function clearPendingRequest(): Promise<void> {
  try {
    await Storage.removeItem(PENDING_GOOGLE_OAUTH_KEY);
  } catch {
    // The server-side code is short-lived and single-use. Cleanup is best effort.
  }
}

async function codeChallengeFor(verifier: string): Promise<string> {
  const digest = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    verifier,
    { encoding: Crypto.CryptoEncoding.BASE64 },
  );
  return toBase64Url(digest);
}

function buildAuthorizationUrl(pending: PendingGoogleOAuth, codeChallenge: string): string {
  const url = new URL('/api/auth/google/mobile', API_BASE_URL);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('client_id', GOOGLE_CLIENT_ID);
  url.searchParams.set('redirect_uri', pending.redirectUri);
  url.searchParams.set('state', pending.state);
  url.searchParams.set('code_challenge', codeChallenge);
  url.searchParams.set('code_challenge_method', 'S256');
  return url.toString();
}

function callbackFromUrl(url: string): GoogleOAuthCallbackParams {
  const parsed = new URL(url);
  return {
    code: parsed.searchParams.get('code') || undefined,
    state: parsed.searchParams.get('state') || undefined,
    error: parsed.searchParams.get('error') || undefined,
    error_description: parsed.searchParams.get('error_description') || undefined,
  };
}

async function exchangeCallback(callback: NormalizedCallback): Promise<CurrentUser> {
  if (callback.error) {
    const pending = await readPendingRequest();
    if (callback.state && (!pending || callback.state !== pending.state)) {
      throw new ApiError(
        'Google sign-in could not be verified. Please try again.',
        400,
        'OAUTH_STATE_MISMATCH',
      );
    }
    // Only a callback carrying the matching client state may cancel the
    // pending request. State-less server errors are terminal for that browser
    // attempt, but retaining the short-lived local request prevents arbitrary
    // deep links from cancelling a legitimate flow.
    if (callback.state) await clearPendingRequest();
    const knownMessages: Record<string, string> = {
      access_denied: 'Google sign-in was cancelled.',
      admin_web_only: 'Administrator accounts must use the SLbooking website portal.',
      temporarily_unavailable: 'Google sign-in is temporarily unavailable. Please try again shortly.',
      rate_limited: 'Too many Google sign-in attempts. Please try again later.',
      invalid_or_expired_state: 'This Google sign-in request expired. Please try again.',
      unverified_google_email: 'Google did not provide a verified email address for this account.',
    };
    const message = knownMessages[callback.error] || 'Google sign-in could not be completed.';
    throw new ApiError(message, 400, callback.error.toUpperCase());
  }

  const pending = await readPendingRequest();
  if (!pending) {
    await clearPendingRequest();
    throw new ApiError('This Google sign-in request expired. Please try again.', 400, 'OAUTH_REQUEST_EXPIRED');
  }
  if (!callback.state || callback.state !== pending.state) {
    throw new ApiError('Google sign-in could not be verified. Please try again.', 400, 'OAUTH_STATE_MISMATCH');
  }
  if (!callback.code) {
    await clearPendingRequest();
    throw new ApiError('Google returned an incomplete sign-in response.', 400, 'OAUTH_CALLBACK_INVALID');
  }

  try {
    const { user } = await api.auth.exchangeGoogleCode(
      callback.code,
      pending.codeVerifier,
      pending.redirectUri,
    );
    return user;
  } finally {
    await clearPendingRequest();
  }
}

/**
 * Complete a foreground or cold-start callback. Matching callers share one
 * promise so Expo Router and WebBrowser cannot exchange the same code twice.
 */
export function completeGoogleOAuth(params: GoogleOAuthCallbackParams): Promise<CurrentUser> {
  const callback = normalizeCallback(params);
  const key = `${callback.state || ''}:${callback.code || ''}:${callback.error || ''}`;
  if (activeCompletion?.key === key) return activeCompletion.promise;

  const promise = exchangeCallback(callback);
  activeCompletion = { key, promise };
  const release = () => {
    setTimeout(() => {
      if (activeCompletion?.key === key) activeCompletion = null;
    }, 30_000);
  };
  promise.then(release, release);
  return promise;
}

/** Open Google's system-browser flow. Returns null when the user closes it. */
export async function startGoogleOAuth(): Promise<CurrentUser | null> {
  if (Platform.OS === 'web') {
    throw new ApiError('Use the SLbooking website to sign in with Google on the web.', 400, 'OAUTH_NATIVE_ONLY');
  }

  const pending = await createPendingRequest();
  try {
    const codeChallenge = await codeChallengeFor(pending.codeVerifier);
    const authorizationUrl = buildAuthorizationUrl(pending, codeChallenge);
    const result = await WebBrowser.openAuthSessionAsync(authorizationUrl, GOOGLE_REDIRECT_URI);
    if (result.type !== 'success') {
      await clearPendingRequest();
      return null;
    }
    return completeGoogleOAuth(callbackFromUrl(result.url));
  } catch (error) {
    await clearPendingRequest();
    throw error;
  }
}
