import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { GoogleFitService } from '../services/GoogleFitService';
import LocalGetHelper from '../helper/LocalGetHelper';
import LocalSetHelper from '../helper/LocalSetHelper';

interface GoogleFitContextType {
  isAvailable: boolean;
  isSdkAvailable: boolean;
  isEnabled: boolean;
  isAuthorized: boolean;
  isLoading: boolean;
  error: string | null;
  todaySteps: number;
  todayCalories: number;
  todayDistance: number;
  enableGoogleFit: () => Promise<boolean>;
  disableGoogleFit: () => Promise<void>;
  checkAuthorizationStatus: () => Promise<void>;
  refreshTodayStats: () => Promise<void>;
}

const GoogleFitContext = createContext<GoogleFitContextType | undefined>(undefined);

interface GoogleFitProviderProps {
  children: ReactNode;
}

export function GoogleFitProvider({ children }: GoogleFitProviderProps) {
  const [isAvailable] = useState(() => GoogleFitService.isAvailable());
  const [isSdkAvailable, setIsSdkAvailable] = useState(false);
  const [isEnabled, setIsEnabled] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [todaySteps, setTodaySteps] = useState(0);
  const [todayCalories, setTodayCalories] = useState(0);
  const [todayDistance, setTodayDistance] = useState(0);

  // Check SDK availability on mount
  useEffect(() => {
    const checkSdk = async () => {
      if (isAvailable) {
        const available = await GoogleFitService.checkSdkAvailability();
        setIsSdkAvailable(available);
      }
    };
    checkSdk();
  }, [isAvailable]);

  // Load initial state from storage
  useEffect(() => {
    const loadInitialState = async () => {
      try {
        const enabled = LocalGetHelper.isGoogleFitEnabled();
        const authorized = LocalGetHelper.isGoogleFitAuthorized();
        setIsEnabled(enabled);
        setIsAuthorized(authorized);

        // If enabled and authorized, reinitialize Google Fit
        if (enabled && authorized && isAvailable) {
          await GoogleFitService.initialize();
        }
      } catch (err) {
        console.error('Error loading Google Fit state:', err);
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
      const authorized = await GoogleFitService.checkAuthorizationStatus();
      setIsAuthorized(authorized);
      await LocalSetHelper.setGoogleFitAuthorized(authorized);
    } catch (err) {
      console.error('Error checking Google Fit authorization status:', err);
    }
  }, [isAvailable]);

  const refreshTodayStats = useCallback(async () => {
    if (!isAvailable || !GoogleFitService.isReady()) return;

    try {
      const [steps, calories, distance] = await Promise.all([
        GoogleFitService.getTodayStepCount(),
        GoogleFitService.getTodayCalories(),
        GoogleFitService.getTodayDistance(),
      ]);

      setTodaySteps(steps);
      setTodayCalories(calories);
      setTodayDistance(distance);
    } catch (err) {
      console.error('Error refreshing today stats:', err);
    }
  }, [isAvailable]);

  const enableGoogleFit = useCallback(async (): Promise<boolean> => {
    if (!isAvailable) {
      setError('Google Fit is only available on Android devices.');
      return false;
    }

    if (!isSdkAvailable) {
      setError('Health Connect app is not installed. Please install it from Play Store.');
      return false;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Initialize Google Fit
      const initialized = await GoogleFitService.initialize();
      if (!initialized) {
        setError('Failed to initialize Google Fit.');
        return false;
      }

      // Request permissions
      const permissionsGranted = await GoogleFitService.requestPermissions();

      // Enable Google Fit in settings
      setIsEnabled(true);
      await LocalSetHelper.setGoogleFitEnabled(true);

      // Update authorization status
      setIsAuthorized(permissionsGranted);
      await LocalSetHelper.setGoogleFitAuthorized(permissionsGranted);

      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      console.error('Google Fit enable error:', errorMessage);
      setError(errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [isAvailable, isSdkAvailable]);

  const disableGoogleFit = useCallback(async () => {
    setIsEnabled(false);
    await LocalSetHelper.setGoogleFitEnabled(false);
    // Keep authorization status - user can re-enable without re-authorizing
  }, []);

  const value: GoogleFitContextType = {
    isAvailable,
    isSdkAvailable,
    isEnabled,
    isAuthorized,
    isLoading,
    error,
    todaySteps,
    todayCalories,
    todayDistance,
    enableGoogleFit,
    disableGoogleFit,
    checkAuthorizationStatus,
    refreshTodayStats,
  };

  return (
    <GoogleFitContext.Provider value={value}>
      {children}
    </GoogleFitContext.Provider>
  );
}

export function useGoogleFit(): GoogleFitContextType {
  const context = useContext(GoogleFitContext);
  if (context === undefined) {
    throw new Error('useGoogleFit must be used within a GoogleFitProvider');
  }
  return context;
}
