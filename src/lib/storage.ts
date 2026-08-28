import * as SecureStore from 'expo-secure-store';
import type { CheckoutDraft } from './types';

const LEGACY_ACCESS_KEY = 'slb_access';
const LEGACY_REFRESH_KEY = 'slb_refresh';
const CHECKOUT_DRAFT_KEY = 'slb_listing_checkout_draft';
let checkoutDraftCache: CheckoutDraft | null = null;

export const Storage = {
  async clearLegacyAuth(): Promise<void> {
    await Promise.all([
      SecureStore.deleteItemAsync(LEGACY_ACCESS_KEY),
      SecureStore.deleteItemAsync(LEGACY_REFRESH_KEY),
    ]);
  },

  async saveCheckoutDraft(draft: CheckoutDraft): Promise<void> {
    checkoutDraftCache = draft;
    try {
      await SecureStore.setItemAsync(CHECKOUT_DRAFT_KEY, JSON.stringify(draft));
    } catch (error) {
      // Checkout route parameters still carry the listing ID. Persistence is
      // only crash/restart recovery and must never turn a successful listing
      // creation into a false failure.
      console.warn('[SLbooking] Checkout draft could not be persisted:', error);
    }
  },

  async getCheckoutDraft(): Promise<CheckoutDraft | null> {
    try {
      const value = await SecureStore.getItemAsync(CHECKOUT_DRAFT_KEY);
      checkoutDraftCache = value ? JSON.parse(value) as CheckoutDraft : checkoutDraftCache;
      return checkoutDraftCache;
    } catch {
      return checkoutDraftCache;
    }
  },

  async clearCheckoutDraft(): Promise<void> {
    checkoutDraftCache = null;
    try {
      await SecureStore.deleteItemAsync(CHECKOUT_DRAFT_KEY);
    } catch (error) {
      console.warn('[SLbooking] Checkout draft could not be cleared:', error);
    }
  },

  async setItem(key: string, value: string): Promise<void> {
    await SecureStore.setItemAsync(key, value);
  },

  async getItem(key: string): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(key);
    } catch {
      return null;
    }
  },

  async removeItem(key: string): Promise<void> {
    await SecureStore.deleteItemAsync(key);
  },
};
