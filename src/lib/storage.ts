import * as SecureStore from 'expo-secure-store';
import type { CheckoutDraft } from './types';

const LEGACY_ACCESS_KEY = 'slb_access';
const LEGACY_REFRESH_KEY = 'slb_refresh';
const CHECKOUT_DRAFT_KEY = 'slb_listing_checkout_draft';

export const Storage = {
  async clearLegacyAuth(): Promise<void> {
    await Promise.all([
      SecureStore.deleteItemAsync(LEGACY_ACCESS_KEY),
      SecureStore.deleteItemAsync(LEGACY_REFRESH_KEY),
    ]);
  },

  async saveCheckoutDraft(draft: CheckoutDraft): Promise<void> {
    await SecureStore.setItemAsync(CHECKOUT_DRAFT_KEY, JSON.stringify(draft));
  },

  async getCheckoutDraft(): Promise<CheckoutDraft | null> {
    try {
      const value = await SecureStore.getItemAsync(CHECKOUT_DRAFT_KEY);
      return value ? JSON.parse(value) as CheckoutDraft : null;
    } catch {
      return null;
    }
  },

  async clearCheckoutDraft(): Promise<void> {
    await SecureStore.deleteItemAsync(CHECKOUT_DRAFT_KEY);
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
