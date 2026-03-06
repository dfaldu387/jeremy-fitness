import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { HealthKitService } from '../services/HealthKitService';
import LocalGetHelper from '../helper/LocalGetHelper';
import LocalSetHelper from '../helper/LocalSetHelper';

interface HealthKitContextType {
  isAvailable: boolean;
  isEnabled: boolean;
  isAuthorized: boolean;
  isLoading: boolean;
  error: string | null;
  enableHealthKit: () => Promise<boolean>;
  disableHealthKit: () => Promise<void>;
  checkAuthorizationStatus: () => Promise<void>;
}

const HealthKitContext = createContext<HealthKitContextType | undefined>(undefined);

interface HealthKitProviderProps {
  children: ReactNode;
}

export function HealthKitProvider({ children }: HealthKitProviderProps) {
  const [isAvailable] = useState(() => HealthKitService.isAvailable());
  const [isEnabled, setIsEnabled] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load initial state from storage
  useEffect(() => {
    const loadInitialState = async () => {
      try {
        const enabled = LocalGetHelper.isHealthKitEnabled();
        const authorized = LocalGetHelper.isHealthKitAuthorized();
        setIsEnabled(enabled);
        setIsAuthorized(authorized);

        // If enabled and authorized, reinitialize HealthKit
        if (enabled && authorized && isAvailable) {
          await HealthKitService.initialize();
        }
      } catch (err) {
        console.error('Error loading HealthKit state:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadInitialState();
  }, [isAvailable]);

  // Re-check authorization when app comes to foreground
  // This catches permission changes made in Settings
  useEffect(() => {
    const handleAppStateChange = async (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active' && isEnabled && isAvailable) {
        const authorized = await HealthKitService.checkAuthorizationStatus();
        setIsAuthorized(authorized);
        await LocalSetHelper.setHealthKitAuthorized(authorized);
        console.log('[HealthKit] App returned to foreground, authorization:', authorized);
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription.remove();
  }, [isEnabled, isAvailable]);

  const checkAuthorizationStatus = useCallback(async () => {
    if (!isAvailable) return;

    try {
      const authorized = await HealthKitService.checkAuthorizationStatus();
      setIsAuthorized(authorized);
      await LocalSetHelper.setHealthKitAuthorized(authorized);
    } catch (err) {
      console.error('Error checking authorization status:', err);
    }
  }, [isAvailable]);

  const enableHealthKit = useCallback(async (): Promise<boolean> => {
    if (!isAvailable) {
      setError('HealthKit is only available on iOS devices.');
      return false;
    }

    setIsLoading(true);
    setError(null);

    try {
      console.log('[HealthKit] Enabling HealthKit...');

      // Enable the switch immediately
      setIsEnabled(true);
      await LocalSetHelper.setHealthKitEnabled(true);

      // Try to initialize HealthKit silently in background
      const initialized = await HealthKitService.initialize();
      if (initialized) {
        // Check authorization silently
        const authorized = await HealthKitService.checkAuthorizationStatus();
        setIsAuthorized(authorized);
        await LocalSetHelper.setHealthKitAuthorized(authorized);
        console.log('[HealthKit] Initialized and authorized:', authorized);
      } else {
        console.warn('[HealthKit] Initialization failed, but switch is enabled for sensor data');
      }

      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      console.error('HealthKit enable error:', errorMessage);
      // Still keep enabled for sensor data (BLE, accelerometer, GPS)
      return true;
    } finally {
      setIsLoading(false);
    }
  }, [isAvailable]);

  const disableHealthKit = useCallback(async () => {
    setIsEnabled(false);
    await LocalSetHelper.setHealthKitEnabled(false);
  }, []);

  const value: HealthKitContextType = {
    isAvailable,
    isEnabled,
    isAuthorized,
    isLoading,
    error,
    enableHealthKit,
    disableHealthKit,
    checkAuthorizationStatus,
  };

  return (
    <HealthKitContext.Provider value={value}>
      {children}
    </HealthKitContext.Provider>
  );
}

export function useHealthKit(): HealthKitContextType {
  const context = useContext(HealthKitContext);
  if (context === undefined) {
    throw new Error('useHealthKit must be used within a HealthKitProvider');
  }
  return context;
}
