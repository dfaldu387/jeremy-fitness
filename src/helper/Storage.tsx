import { MMKV } from 'react-native-mmkv';
import AsyncStorage from '@react-native-async-storage/async-storage';

let storage: MMKV | null = null;
let usingFallback = false;

const asyncStorageCache = new Map<string, string>();
let cacheInitialized = false;
let initializationPromise: Promise<void> | null = null;

try {
  storage = new MMKV();
  storage.set('__mmkv_test__', 'test');
  const testValue = storage.getString('__mmkv_test__');
  if (testValue !== 'test') {
    throw new Error('MMKV read/write test failed');
  }
  storage.delete('__mmkv_test__');
} catch (e) {
  storage = null;
  usingFallback = true;
}

const initAsyncStorageCache = async (): Promise<void> => {
  if (!usingFallback || cacheInitialized) return;

  try {
    const keys = await AsyncStorage.getAllKeys();
    const items = await AsyncStorage.multiGet(keys);
    items.forEach(([key, value]) => {
      if (value !== null) {
        asyncStorageCache.set(key, value);
      }
    });
    cacheInitialized = true;
  } catch (e) {
    console.warn('Failed to initialize AsyncStorage cache:', e);
  }
};

// Start initialization immediately
if (usingFallback) {
  initializationPromise = initAsyncStorageCache();
}

export const Storage = {
  // Wait for initialization to complete (call this before reading data on app start)
  ensureInitialized: async (): Promise<void> => {
    if (initializationPromise) {
      await initializationPromise;
    }
  },

  getString: (key: string): string | undefined => {
    if (storage) return storage.getString(key);
    return asyncStorageCache.get(key);
  },

  // Async version that ensures cache is initialized before reading
  getStringAsync: async (key: string): Promise<string | undefined> => {
    if (storage) return storage.getString(key);

    // Ensure cache is initialized
    if (!cacheInitialized && initializationPromise) {
      await initializationPromise;
    }

    // If still not in cache, try direct AsyncStorage read
    const cachedValue = asyncStorageCache.get(key);
    if (cachedValue !== undefined) {
      return cachedValue;
    }

    // Fallback to direct read
    try {
      const value = await AsyncStorage.getItem(key);
      if (value !== null) {
        asyncStorageCache.set(key, value);
        return value;
      }
    } catch (e) {
      console.warn('AsyncStorage getItem failed:', e);
    }
    return undefined;
  },

  set: (key: string, value: string | number | boolean): void => {
    if (storage) {
      storage.set(key, value);
    } else {
      const stringValue = String(value);
      asyncStorageCache.set(key, stringValue);
      AsyncStorage.setItem(key, stringValue).catch(e =>
        console.warn('AsyncStorage setItem failed:', e)
      );
    }
  },

  // Async version that ensures data is persisted
  setAsync: async (key: string, value: string | number | boolean): Promise<void> => {
    if (storage) {
      storage.set(key, value);
      return;
    }

    const stringValue = String(value);
    asyncStorageCache.set(key, stringValue);
    try {
      await AsyncStorage.setItem(key, stringValue);
    } catch (e) {
      console.warn('AsyncStorage setItem failed:', e);
    }
  },

  getBoolean: (key: string): boolean | undefined => {
    if (storage) return storage.getBoolean(key);
    const val = asyncStorageCache.get(key);
    if (val === undefined) return undefined;
    return val === 'true';
  },

  getBooleanAsync: async (key: string): Promise<boolean | undefined> => {
    const val = await Storage.getStringAsync(key);
    if (val === undefined) return undefined;
    return val === 'true';
  },

  getNumber: (key: string): number | undefined => {
    if (storage) return storage.getNumber(key);
    const val = asyncStorageCache.get(key);
    if (val === undefined) return undefined;
    return Number(val);
  },

  getNumberAsync: async (key: string): Promise<number | undefined> => {
    const val = await Storage.getStringAsync(key);
    if (val === undefined) return undefined;
    return Number(val);
  },

  delete: (key: string): void => {
    if (storage) {
      storage.delete(key);
    } else {
      asyncStorageCache.delete(key);
      AsyncStorage.removeItem(key).catch(e =>
        console.warn('AsyncStorage removeItem failed:', e)
      );
    }
  },

  deleteAsync: async (key: string): Promise<void> => {
    if (storage) {
      storage.delete(key);
      return;
    }

    asyncStorageCache.delete(key);
    try {
      await AsyncStorage.removeItem(key);
    } catch (e) {
      console.warn('AsyncStorage removeItem failed:', e);
    }
  },

  contains: (key: string): boolean => {
    if (storage) return storage.contains(key);
    return asyncStorageCache.has(key);
  },

  containsAsync: async (key: string): Promise<boolean> => {
    if (storage) return storage.contains(key);

    if (!cacheInitialized && initializationPromise) {
      await initializationPromise;
    }

    if (asyncStorageCache.has(key)) {
      return true;
    }

    // Check AsyncStorage directly
    try {
      const value = await AsyncStorage.getItem(key);
      return value !== null;
    } catch (e) {
      return false;
    }
  },

  clearAll: (): void => {
    if (storage) {
      storage.clearAll();
    } else {
      asyncStorageCache.clear();
      AsyncStorage.clear().catch(e =>
        console.warn('AsyncStorage clear failed:', e)
      );
    }
  },

  isUsingFallback: (): boolean => usingFallback,

  isInitialized: (): boolean => {
    if (storage) return true;
    return cacheInitialized;
  },
};
