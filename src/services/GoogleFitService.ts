import { Platform } from 'react-native';
import {
  initialize,
  requestPermission,
  readRecords,
  insertRecords,
  getSdkStatus,
  SdkAvailabilityStatus,
} from 'react-native-health-connect';

export interface HealthMetrics {
  steps?: number;
  heartRate?: number;
  calories?: number;
  distance?: number;
}

export type HealthMetricsCallback = (metrics: HealthMetrics) => void;

// Same permissions as Health Connect
const GOOGLE_FIT_PERMISSIONS = [
  { accessType: 'read', recordType: 'Steps' },
  { accessType: 'read', recordType: 'HeartRate' },
  { accessType: 'read', recordType: 'ActiveCaloriesBurned' },
  { accessType: 'read', recordType: 'Distance' },
  { accessType: 'write', recordType: 'ExerciseSession' },
] as const;

class GoogleFitServiceClass {
  private isInitialized: boolean = false;
  private pollingInterval: NodeJS.Timeout | null = null;
  private metricsCallbacks: HealthMetricsCallback[] = [];
  private workoutStartTime: Date | null = null;

  isAvailable(): boolean {
    return Platform.OS === 'android';
  }

  async checkSdkAvailability(): Promise<boolean> {
    if (!this.isAvailable()) {
      return false;
    }

    try {
      const status = await getSdkStatus();
      return status === SdkAvailabilityStatus.SDK_AVAILABLE;
    } catch (error) {
      console.error('Error checking Google Fit SDK status:', error);
      return false;
    }
  }

  async initialize(): Promise<boolean> {
    if (!this.isAvailable()) {
      console.log('Google Fit is not available on this platform (requires Android)');
      return false;
    }

    if (this.isInitialized) {
      return true;
    }

    try {
      // Check if Health Connect SDK is available
      const sdkAvailable = await this.checkSdkAvailability();
      if (!sdkAvailable) {
        console.log('Health Connect SDK is not available on this device');
        return false;
      }

      // Initialize the Health Connect client
      const initialized = await initialize();
      if (!initialized) {
        console.error('Failed to initialize Google Fit (Health Connect)');
        return false;
      }

      this.isInitialized = true;
      console.log('Google Fit initialized successfully via Health Connect');
      return true;
    } catch (err: any) {
      console.error('Google Fit initialization exception:', err?.message || err);
      this.isInitialized = false;
      return false;
    }
  }

  async requestPermissions(): Promise<boolean> {
    if (!this.isInitialized) {
      const initialized = await this.initialize();
      if (!initialized) {
        return false;
      }
    }

    try {
      const grantedPermissions = await requestPermission(GOOGLE_FIT_PERMISSIONS as any);
      const hasAllPermissions = grantedPermissions.length === GOOGLE_FIT_PERMISSIONS.length;
      console.log('Google Fit permissions granted:', grantedPermissions);
      return hasAllPermissions;
    } catch (error) {
      console.error('Error requesting Google Fit permissions:', error);
      return false;
    }
  }

  isReady(): boolean {
    return this.isInitialized;
  }

  subscribeToMetrics(callback: HealthMetricsCallback): () => void {
    this.metricsCallbacks.push(callback);
    return () => {
      this.metricsCallbacks = this.metricsCallbacks.filter((cb) => cb !== callback);
    };
  }

  private notifySubscribers(metrics: HealthMetrics) {
    this.metricsCallbacks.forEach((cb) => cb(metrics));
  }

  startTracking(workoutStartTime?: Date) {
    if (!this.isInitialized) {
      console.warn('Google Fit not initialized, cannot start tracking');
      return;
    }

    // Stop existing tracking FIRST, then set start time
    // (stopTracking nulls workoutStartTime, so order matters)
    this.stopTracking();
    this.workoutStartTime = workoutStartTime || new Date();

    // Poll every 2 seconds
    this.pollingInterval = setInterval(() => {
      this.fetchAllMetrics();
    }, 2000);

    // Fetch immediately
    this.fetchAllMetrics();
  }

  private async fetchAllMetrics() {
    if (!this.workoutStartTime) return;

    const startTime = this.workoutStartTime.toISOString();
    const endTime = new Date().toISOString();

    const metrics: HealthMetrics = {};

    // Fetch all metrics in parallel
    await Promise.all([
      this.fetchSteps(startTime, endTime).then((steps) => {
        metrics.steps = steps;
      }),
      this.fetchHeartRate().then((hr) => {
        metrics.heartRate = hr;
      }),
      this.fetchCalories(startTime, endTime).then((cal) => {
        metrics.calories = cal;
      }),
      this.fetchDistance(startTime, endTime).then((dist) => {
        metrics.distance = dist;
      }),
    ]);

    this.notifySubscribers(metrics);
  }

  private async fetchSteps(startTime: string, endTime: string): Promise<number> {
    try {
      const result = await readRecords('Steps', {
        timeRangeFilter: {
          operator: 'between',
          startTime,
          endTime,
        },
      });

      let totalSteps = 0;
      for (const record of result.records) {
        totalSteps += record.count || 0;
      }
      return Math.round(totalSteps);
    } catch (error) {
      console.error('Error fetching steps from Google Fit:', error);
      return 0;
    }
  }

  private async fetchHeartRate(): Promise<number> {
    try {
      // Get the most recent heart rate sample from the last minute
      const endTime = new Date().toISOString();
      const startTime = new Date(Date.now() - 60000).toISOString();

      const result = await readRecords('HeartRate', {
        timeRangeFilter: {
          operator: 'between',
          startTime,
          endTime,
        },
      });

      if (result.records.length === 0) {
        return 0;
      }

      // Get the most recent heart rate sample
      const latestRecord = result.records[result.records.length - 1];
      if (latestRecord.samples && latestRecord.samples.length > 0) {
        const latestSample = latestRecord.samples[latestRecord.samples.length - 1];
        return Math.round(latestSample.beatsPerMinute || 0);
      }

      return 0;
    } catch (error) {
      console.error('Error fetching heart rate from Google Fit:', error);
      return 0;
    }
  }

  private async fetchCalories(startTime: string, endTime: string): Promise<number> {
    try {
      const result = await readRecords('ActiveCaloriesBurned', {
        timeRangeFilter: {
          operator: 'between',
          startTime,
          endTime,
        },
      });

      let totalCalories = 0;
      for (const record of result.records) {
        totalCalories += record.energy?.inKilocalories || 0;
      }
      return Math.round(totalCalories);
    } catch (error) {
      console.error('Error fetching calories from Google Fit:', error);
      return 0;
    }
  }

  private async fetchDistance(startTime: string, endTime: string): Promise<number> {
    try {
      const result = await readRecords('Distance', {
        timeRangeFilter: {
          operator: 'between',
          startTime,
          endTime,
        },
      });

      let totalDistance = 0;
      for (const record of result.records) {
        totalDistance += record.distance?.inMeters || 0;
      }
      return Math.round(totalDistance);
    } catch (error) {
      console.error('Error fetching distance from Google Fit:', error);
      return 0;
    }
  }

  stopTracking() {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
    this.workoutStartTime = null;
  }

  async getTodayStepCount(): Promise<number> {
    if (!this.isInitialized) {
      return 0;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return this.fetchSteps(today.toISOString(), new Date().toISOString());
  }

  async getTodayCalories(): Promise<number> {
    if (!this.isInitialized) {
      return 0;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return this.fetchCalories(today.toISOString(), new Date().toISOString());
  }

  async getTodayDistance(): Promise<number> {
    if (!this.isInitialized) {
      return 0;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return this.fetchDistance(today.toISOString(), new Date().toISOString());
  }

  async saveWorkout(
    startDate: Date,
    endDate: Date,
    _energyBurned: number,
    _distance: number,
    workoutType: string = 'Walking'
  ): Promise<boolean> {
    if (!this.isInitialized) {
      console.warn('Google Fit not initialized, cannot save workout');
      return false;
    }

    try {
      // Map workout types to Health Connect exercise types
      const exerciseTypeMap: { [key: string]: number } = {
        Walking: 79, // EXERCISE_TYPE_WALKING
        Running: 56, // EXERCISE_TYPE_RUNNING
        Cycling: 8, // EXERCISE_TYPE_BIKING
        Swimming: 74, // EXERCISE_TYPE_SWIMMING_POOL
        Hiking: 37, // EXERCISE_TYPE_HIKING
      };

      const exerciseType = exerciseTypeMap[workoutType] || 79; // Default to walking

      await insertRecords([
        {
          recordType: 'ExerciseSession',
          startTime: startDate.toISOString(),
          endTime: endDate.toISOString(),
          exerciseType,
        },
      ]);

      console.log('Workout saved to Google Fit via Health Connect');
      return true;
    } catch (error) {
      console.error('Error saving workout to Google Fit:', error);
      return false;
    }
  }

  async checkAuthorizationStatus(): Promise<boolean> {
    if (!this.isAvailable()) {
      return false;
    }

    if (!this.isInitialized) {
      await this.initialize();
    }

    // Try to read data to check if permissions are granted
    return this.testAccess();
  }

  private async testAccess(): Promise<boolean> {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      await readRecords('Steps', {
        timeRangeFilter: {
          operator: 'between',
          startTime: today.toISOString(),
          endTime: new Date().toISOString(),
        },
      });

      console.log('Google Fit test access succeeded');
      return true;
    } catch (error) {
      console.log('Google Fit test access failed:', error);
      return false;
    }
  }

  disconnect() {
    this.isInitialized = false;
    console.log('Google Fit disconnected');
  }
}

export const GoogleFitService = new GoogleFitServiceClass();
export default GoogleFitService;
