import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { AppState, AppStateStatus, Linking } from 'react-native';
import { HealthConnectService } from '../services/HealthConnectService';
import LocalGetHelper from '../helper/LocalGetHelper';
import LocalSetHelper from '../helper/LocalSetHelper';

interface HealthConnectContextType {
  isAvailable: boolean;
  isSdkAvailable: boolean;
  isEnabled: boolean;
  isAuthorized: boolean;
  isLoading: boolean;
  error: string | null;
  enableHealthConnect: () => Promise<boolean>;
  disableHealthConnect: () => Promise<void>;
  checkAuthorizationStatus: () => Promise<void>;
  openHealthConnectSettings: () => Promise<void>;
}

const HealthConnectContext = createContext<HealthConnectContextType | undefined>(undefined);

interface HealthConnectProviderProps {
  children: ReactNode;
}

export function HealthConnectProvider({ children }: HealthConnectProviderProps) {
  const [isAvailable] = useState(() => HealthConnectService.isAvailable());
  const [isSdkAvailable, setIsSdkAvailable] = useState(false);
  const [isEnabled, setIsEnabled] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Check SDK availability on mount
  useEffect(() => {
    const checkSdk = async () => {
      if (isAvailable) {
        const available = await HealthConnectService.checkSdkAvailability();
        setIsSdkAvailable(available);
      }
    };
    checkSdk();
  }, [isAvailable]);

  // Load initial state from storage
  useEffect(() => {
    const loadInitialState = async () => {
      try {
        const enabled = LocalGetHelper.isHealthConnectEnabled();
        const authorized = LocalGetHelper.isHealthConnectAuthorized();
        setIsEnabled(enabled);
        setIsAuthorized(authorized);

        // If enabled and authorized, reinitialize Health Connect
        if (enabled && authorized && isAvailable) {
          await HealthConnectService.initialize();
        }
      } catch (err) {
        console.error('Error loading Health Connect state:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadInitialState();
  }, [isAvailable]);

  // Re-check authorization when app comes to foreground
  useEffect(() => {
    const handleAppStateChange = async (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active' && isEnabled && isAvailable) {
        await checkAuthorizationStatus();
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription.remove();
  }, [isEnabled, isAvailable]);

  const checkAuthorizationStatus = useCallback(async () => {
    if (!isAvailable) return;

    try {
      const authorized = await HealthConnectService.checkAuthorizationStatus();
      setIsAuthorized(authorized);
      await LocalSetHelper.setHealthConnectAuthorized(authorized);
    } catch (err) {
      console.error('Error checking authorization status:', err);
    }
  }, [isAvailable]);

  const enableHealthConnect = useCallback(async (): Promise<boolean> => {
    if (!isAvailable) {
      setError('Health Connect is only available on Android devices.');
      return false;
    }

    if (!isSdkAvailable) {
      setError('Health Connect app is not installed. Please install it from Play Store.');
      return false;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Initialize Health Connect
      const initialized = await HealthConnectService.initialize();
      if (!initialized) {
        setError('Failed to initialize Health Connect.');
        return false;
      }

      // Request permissions
      const permissionsGranted = await HealthConnectService.requestPermissions();

      // Enable Health Connect in settings
      setIsEnabled(true);
      await LocalSetHelper.setHealthConnectEnabled(true);

      // Update authorization status
      setIsAuthorized(permissionsGranted);
      await LocalSetHelper.setHealthConnectAuthorized(permissionsGranted);

      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      console.error('Health Connect enable error:', errorMessage);
      setError(errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [isAvailable, isSdkAvailable]);

  const disableHealthConnect = useCallback(async () => {
    setIsEnabled(false);
    await LocalSetHelper.setHealthConnectEnabled(false);
    // Keep authorization status - user can re-enable without re-authorizing
  }, []);

  const openHealthConnectSettings = useCallback(async () => {
    try {
      // Open Health Connect app settings
      await Linking.openSettings();
    } catch (err) {
      console.error('Error opening Health Connect settings:', err);
    }
  }, []);

  const value: HealthConnectContextType = {
    isAvailable,
    isSdkAvailable,
    isEnabled,
    isAuthorized,
    isLoading,
    error,
    enableHealthConnect,
    disableHealthConnect,
    checkAuthorizationStatus,
    openHealthConnectSettings,
  };

  return (
    <HealthConnectContext.Provider value={value}>
      {children}
    </HealthConnectContext.Provider>
  );
}

export function useHealthConnect(): HealthConnectContextType {
  const context = useContext(HealthConnectContext);
  if (context === undefined) {
    throw new Error('useHealthConnect must be used within a HealthConnectProvider');
  }
  return context;
}
