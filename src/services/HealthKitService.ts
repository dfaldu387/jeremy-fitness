import { Platform, NativeModules } from 'react-native';
import AppleHealthKit, {
  HealthKitPermissions,
  HealthInputOptions,
  HealthValue,
  HealthActivity,
  HealthActivityOptions,
} from 'react-native-health';

export interface HealthMetrics {
  steps?: number;
  heartRate?: number;
  calories?: number;
  distance?: number;
}

export type HealthMetricsCallback = (metrics: HealthMetrics) => void;

class HealthKitServiceClass {
  private isInitialized: boolean = false;
  private pollingInterval: NodeJS.Timeout | null = null;
  private metricsCallbacks: HealthMetricsCallback[] = [];
  private workoutStartTime: Date | null = null;

  private permissions: HealthKitPermissions = {
    permissions: {
      read: [
        AppleHealthKit.Constants.Permissions.StepCount,
        AppleHealthKit.Constants.Permissions.HeartRate,
        AppleHealthKit.Constants.Permissions.ActiveEnergyBurned,
        AppleHealthKit.Constants.Permissions.DistanceWalkingRunning,
        AppleHealthKit.Constants.Permissions.DistanceCycling,
      ],
      write: [AppleHealthKit.Constants.Permissions.Workout],
    },
  };

  isAvailable(): boolean {
    return Platform.OS === 'ios';
  }

  // Stores the last initialization error for diagnostic purposes
  lastError: string = '';

  async initialize(): Promise<boolean> {
    if (!this.isAvailable()) {
      this.lastError = 'HealthKit is not available on this platform (requires iOS)';
      console.log(this.lastError);
      return false;
    }

    if (this.isInitialized) {
      return true;
    }

    return new Promise((resolve) => {
      try {
        // Diagnostic: check NativeModules directly
        const nativeModule = NativeModules.AppleHealthKit;
        console.log('[HealthKit] NativeModules.AppleHealthKit:', nativeModule ? 'EXISTS' : 'NULL/UNDEFINED');
        console.log('[HealthKit] AppleHealthKit import:', AppleHealthKit ? 'EXISTS' : 'NULL/UNDEFINED');
        console.log('[HealthKit] initHealthKit method:', AppleHealthKit?.initHealthKit ? 'EXISTS' : 'MISSING');

        if (!AppleHealthKit || !AppleHealthKit.initHealthKit) {
          this.lastError = `Native module not loaded. NativeModules.AppleHealthKit=${nativeModule ? 'exists' : 'null'}, initHealthKit=${AppleHealthKit?.initHealthKit ? 'exists' : 'missing'}`;
          console.error('[HealthKit]', this.lastError);
          this.isInitialized = false;
          resolve(false);
          return;
        }

        console.log('[HealthKit] Calling initHealthKit - permission dialog should appear...');
        AppleHealthKit.initHealthKit(this.permissions, (error: string) => {
          if (error) {
            this.lastError = `initHealthKit error: ${error}`;
            console.error('[HealthKit]', this.lastError);
            this.isInitialized = false;
            resolve(false);
          } else {
            console.log('[HealthKit] initHealthKit SUCCESS - permissions granted');
            this.lastError = '';
            this.isInitialized = true;
            resolve(true);
          }
        });
      } catch (err: any) {
        this.lastError = `Exception: ${err?.message || err}`;
        console.error('[HealthKit]', this.lastError);
        this.isInitialized = false;
        resolve(false);
      }
    });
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
      console.warn('HealthKit not initialized, cannot start tracking');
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

    const options: HealthInputOptions = {
      startDate: this.workoutStartTime.toISOString(),
      endDate: new Date().toISOString(),
    };

    const metrics: HealthMetrics = {};

    // Fetch all metrics in parallel
    await Promise.all([
      this.fetchSteps(options).then((steps) => {
        metrics.steps = steps;
      }),
      this.fetchHeartRate().then((hr) => {
        metrics.heartRate = hr;
      }),
      this.fetchCalories(options).then((cal) => {
        metrics.calories = cal;
      }),
      this.fetchDistance(options).then((dist) => {
        metrics.distance = dist;
      }),
    ]);

    this.notifySubscribers(metrics);
  }

  private fetchSteps(options: HealthInputOptions): Promise<number> {
    return new Promise((resolve) => {
      AppleHealthKit.getStepCount(options, (error: string, results: HealthValue) => {
        if (error) {
          resolve(0);
          return;
        }
        resolve(Math.round(results?.value ?? 0));
      });
    });
  }

  private fetchHeartRate(): Promise<number> {
    return new Promise((resolve) => {
      // Get the most recent heart rate sample
      const options: HealthInputOptions = {
        startDate: new Date(Date.now() - 60000).toISOString(), // Last 1 minute
        endDate: new Date().toISOString(),
      };

      AppleHealthKit.getHeartRateSamples(options, (error: string, results: HealthValue[]) => {
        if (error || !results || results.length === 0) {
          resolve(0);
          return;
        }
        // Get the most recent heart rate
        const latestHR = results[0]?.value ?? 0;
        resolve(Math.round(latestHR));
      });
    });
  }

  private fetchCalories(options: HealthInputOptions): Promise<number> {
    return new Promise((resolve) => {
      AppleHealthKit.getActiveEnergyBurned(options, (error: string, results: HealthValue[]) => {
        if (error || !results || results.length === 0) {
          resolve(0);
          return;
        }
        // Sum all calorie entries
        let totalCalories = 0;
        for (const entry of results) {
          totalCalories += entry.value || 0;
        }
        resolve(Math.round(totalCalories));
      });
    });
  }

  private fetchDistance(options: HealthInputOptions): Promise<number> {
    return new Promise((resolve) => {
      AppleHealthKit.getDistanceWalkingRunning(options, (error: string, results: HealthValue) => {
        if (error || !results) {
          resolve(0);
          return;
        }
        // Distance is returned as a single value in meters
        resolve(Math.round(results.value || 0));
      });
    });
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

    return new Promise((resolve) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const options: HealthInputOptions = {
        startDate: today.toISOString(),
        endDate: new Date().toISOString(),
      };

      AppleHealthKit.getStepCount(options, (error: string, results: HealthValue) => {
        if (error) {
          resolve(0);
          return;
        }
        resolve(Math.round(results?.value ?? 0));
      });
    });
  }

  async saveWorkout(
    startDate: Date,
    endDate: Date,
    _energyBurned: number,
    _distance: number,
    workoutType: string = 'Walking'
  ): Promise<boolean> {
    if (!this.isInitialized) {
      console.warn('HealthKit not initialized, cannot save workout');
      return false;
    }

    return new Promise((resolve) => {
      const workoutTypeMap: { [key: string]: HealthActivity } = {
        Walking: AppleHealthKit.Constants.Activities.Walking,
        Running: AppleHealthKit.Constants.Activities.Running,
        Cycling: AppleHealthKit.Constants.Activities.Cycling,
        Swimming: AppleHealthKit.Constants.Activities.Swimming,
        Hiking: AppleHealthKit.Constants.Activities.Hiking,
      };

      const activityType =
        workoutTypeMap[workoutType] || AppleHealthKit.Constants.Activities.Walking;

      const options: HealthActivityOptions = {
        type: activityType,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      };

      AppleHealthKit.saveWorkout(options, (error: string, result: HealthValue) => {
        if (error) {
          console.error('Error saving workout to HealthKit:', error);
          resolve(false);
        } else {
          console.log('Workout saved to HealthKit:', result);
          resolve(true);
        }
      });
    });
  }

  async checkAuthorizationStatus(): Promise<boolean> {
    if (!this.isAvailable()) {
      return false;
    }

    if (!this.isInitialized) {
      await this.initialize();
    }

    return new Promise((resolve) => {
      try {
        AppleHealthKit.getAuthStatus(this.permissions, (error: string, result: any) => {
          if (error) {
            console.log('Auth status check response:', error);
            this.testAccess().then(resolve);
            return;
          }
          const hasPermissions = result?.permissions?.read?.length > 0 || result?.permissions?.write?.length > 0;
          console.log('HealthKit authorization status:', hasPermissions, result);
          resolve(hasPermissions);
        });
      } catch (err) {
        console.error('Error checking auth status:', err);
        resolve(false);
      }
    });
  }

  private async testAccess(): Promise<boolean> {
    return new Promise((resolve) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const options: HealthInputOptions = {
        startDate: today.toISOString(),
        endDate: new Date().toISOString(),
      };

      AppleHealthKit.getStepCount(options, (error: string, _results: HealthValue) => {
        if (error) {
          console.log('HealthKit test access failed:', error);
          resolve(false);
        } else {
          console.log('HealthKit test access succeeded');
          resolve(true);
        }
      });
    });
  }
}

export const HealthKitService = new HealthKitServiceClass();
export default HealthKitService;
