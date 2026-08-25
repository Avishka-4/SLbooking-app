import { Platform } from 'react-native';
import { API_BASE_URL } from './config';

type CookieManagerModule = typeof import('@preeternal/react-native-cookie-manager').default;
let managerPromise: Promise<CookieManagerModule | null> | null = null;

async function getManager(): Promise<CookieManagerModule | null> {
  if (Platform.OS === 'web') return null;
  if (!managerPromise) {
    managerPromise = import('@preeternal/react-native-cookie-manager')
      .then((module) => module.default)
      .catch(() => null);
  }
  return managerPromise;
}

export const CookieJar = {
  async load(): Promise<void> {
    const manager = await getManager();
    if (!manager) return;
    // Reading once at startup hydrates the platform-native persistent store.
    await manager.get(API_BASE_URL);
  },

  async persist(): Promise<void> {
    const manager = await getManager();
    if (!manager) return;
    // Android uses this as a persistence barrier; it is a safe no-op on iOS.
    await manager.flush();
  },

  async clearSession(): Promise<void> {
    const manager = await getManager();
    if (!manager) return;
    await Promise.all([
      manager.clearByName(API_BASE_URL, 'slb_access'),
      manager.clearByName(API_BASE_URL, 'slb_refresh'),
    ]);
  },
};
