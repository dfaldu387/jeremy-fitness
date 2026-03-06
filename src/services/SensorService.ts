import Geolocation from '@react-native-community/geolocation';
import { Platform } from 'react-native';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import { LocationPoint } from '../types/workout.types';
import { HealthKitService } from './HealthKitService';
import { GoogleFitService } from './GoogleFitService';
import { HealthConnectService } from './HealthConnectService';
import { NativeSensorService } from './NativeSensorService';
import { BLEHeartRateService } from './BLEHeartRateService';
import LocalGetHelper from '../helper/LocalGetHelper';

// Configure Geolocation module — allow it to handle its own permission requests
Geolocation.setRNConfiguration({
  skipPermissionRequests: false,
  authorizationLevel: 'whenInUse',
  locationProvider: 'playServices',
});

export interface SensorData {
  location?: LocationPoint;
  heartRate?: number;
  steps?: number;
  cadence?: number;
  respiratoryRate?: number;
  calories?: number;
  healthKitDistance?: number;
  baroElevationGain?: number;
  baroElevationLoss?: number;
}

export type SensorCallback = (data: SensorData) => void;

class SensorServiceClass {
  private locationWatchId: number | null = null;
  private callbacks: SensorCallback[] = [];
  private lastLocation: LocationPoint | null = null;
  private stepCount: number = 0;

  // HealthKit integration (iOS)
  private useHealthKit: boolean = false;
  private healthKitUnsubscribe: (() => void) | null = null;

  // Google Fit integration (Android)
  private useGoogleFit: boolean = false;
  private googleFitUnsubscribe: (() => void) | null = null;

  // Health Connect integration (Android)
  private useHealthConnect: boolean = false;
  private healthConnectUnsubscribe: (() => void) | null = null;

  // Native sensors integration (accelerometer, step counter)
  private useNativeSensors: boolean = true;
  private nativeSensorUnsubscribe: (() => void) | null = null;

  // BLE Heart Rate integration
  private useBLEHeartRate: boolean = false;
  private bleHRUnsubscribe: (() => void) | null = null;

  // Logging
  private enableLogging: boolean = true;
  private lastLoggedSensorData: Partial<SensorData> = {};

  // Pause state
  private isPaused: boolean = false;

  // GPS health tracking
  private gpsDataReceived: boolean = false;
  private gpsHealthInterval: NodeJS.Timeout | null = null;

  async requestLocationPermission(): Promise<boolean> {
    try {
      console.log('[SensorService] >>> Checking location permission...');
      const permission =
        Platform.OS === 'ios'
          ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
          : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;

      let result = await check(permission);
      console.log(`[SensorService] Location permission check result: "${result}"`);

      if (result === RESULTS.DENIED) {
        console.log('[SensorService] Permission DENIED, requesting...');
        result = await request(permission);
        console.log(`[SensorService] Permission request result: "${result}"`);
      }

      const granted = result === RESULTS.GRANTED;
      console.log(`[SensorService] Location permission granted: ${granted}`);
      return granted;
    } catch (error) {
      console.error('[SensorService] Location permission error:', error);
      return false;
    }
  }

  subscribe(callback: SensorCallback): () => void {
    this.callbacks.push(callback);
    return () => {
      this.callbacks = this.callbacks.filter(cb => cb !== callback);
    };
  }

  private notifySubscribers(data: SensorData) {
    // Log changes
    if (this.enableLogging) {
      this.logSensorDataChanges(data);
    }
    this.callbacks.forEach(cb => cb(data));
  }

  // Log sensor data changes with timestamp and source
  private logSensorDataChanges(data: SensorData) {
    const timestamp = new Date().toLocaleTimeString();
    const sources: string[] = [];
    if (this.useHealthKit) sources.push('HealthKit');
    if (this.useGoogleFit) sources.push('GoogleFit');
    if (this.useHealthConnect) sources.push('HealthConnect');
    if (this.useNativeSensors) sources.push('NativeSensor');
    if (this.useBLEHeartRate) sources.push('BLE-HR');
    const source = sources.length > 0 ? sources.join('+') : 'None';
    const changes: string[] = [];

    if (data.steps !== undefined && data.steps !== this.lastLoggedSensorData.steps) {
      changes.push(`Steps: ${data.steps}`);
      this.lastLoggedSensorData.steps = data.steps;
    }

    if (data.heartRate !== undefined && data.heartRate !== this.lastLoggedSensorData.heartRate) {
      changes.push(`HR: ${data.heartRate} bpm`);
      this.lastLoggedSensorData.heartRate = data.heartRate;
    }

    if (data.cadence !== undefined && data.cadence !== this.lastLoggedSensorData.cadence) {
      changes.push(`Cadence: ${data.cadence} spm`);
      this.lastLoggedSensorData.cadence = data.cadence;
    }

    if (data.respiratoryRate !== undefined && data.respiratoryRate !== this.lastLoggedSensorData.respiratoryRate) {
      changes.push(`RespRate: ${data.respiratoryRate} br/min`);
      this.lastLoggedSensorData.respiratoryRate = data.respiratoryRate;
    }

    if (data.calories !== undefined && data.calories !== this.lastLoggedSensorData.calories) {
      changes.push(`Calories: ${data.calories} kcal`);
      this.lastLoggedSensorData.calories = data.calories;
    }

    if (data.location !== undefined) {
      const locChanged = !this.lastLoggedSensorData.location ||
        data.location.latitude !== this.lastLoggedSensorData.location.latitude ||
        data.location.longitude !== this.lastLoggedSensorData.location.longitude;

      if (locChanged) {
        changes.push(`Location: ${data.location.latitude.toFixed(5)}, ${data.location.longitude.toFixed(5)}`);
        if (data.location.speed) {
          changes.push(`Speed: ${data.location.speed.toFixed(2)} m/s`);
        }
        if (data.location.altitude) {
          changes.push(`Alt: ${data.location.altitude.toFixed(1)} m`);
        }
        this.lastLoggedSensorData.location = data.location;
      }
    }

    if (data.healthKitDistance !== undefined && data.healthKitDistance !== this.lastLoggedSensorData.healthKitDistance) {
      changes.push(`Distance: ${data.healthKitDistance.toFixed(1)} m`);
      this.lastLoggedSensorData.healthKitDistance = data.healthKitDistance;
    }

    if (changes.length > 0) {
      console.log(`[SensorService ${timestamp}] [${source}] ${changes.join(' | ')}`);
    }
  }

  // Enable or disable logging
  setLogging(enabled: boolean) {
    this.enableLogging = enabled;
    console.log(`[SensorService] Logging ${enabled ? 'enabled' : 'disabled'}`);
  }

  // Get current logging state
  isLoggingEnabled(): boolean {
    return this.enableLogging;
  }

  // Pause all sensor tracking
  pauseTracking() {
    this.isPaused = true;
    NativeSensorService.pause();
    console.log('[SensorService] Tracking PAUSED');
  }

  // Resume all sensor tracking
  resumeTracking() {
    this.isPaused = false;
    NativeSensorService.resume();
    console.log('[SensorService] Tracking RESUMED');
  }

  // Check if tracking is paused
  isTrackingPaused(): boolean {
    return this.isPaused;
  }

  async startLocationTracking(): Promise<boolean> {
    console.log('='.repeat(50));
    console.log('[SensorService] startLocationTracking called - checking data sources...');

    // Check if HealthKit is enabled and authorized (iOS)
    const healthKitEnabled = LocalGetHelper.isHealthKitEnabled();
    const healthKitAuthorized = LocalGetHelper.isHealthKitAuthorized();
    this.useHealthKit = healthKitEnabled && healthKitAuthorized && HealthKitService.isAvailable();
    console.log(`[SensorService] HealthKit: enabled=${healthKitEnabled}, authorized=${healthKitAuthorized}, available=${HealthKitService.isAvailable()}, USE=${this.useHealthKit}`);

    // Check if Google Fit is enabled and authorized (Android)
    const googleFitEnabled = LocalGetHelper.isGoogleFitEnabled();
    const googleFitAuthorized = LocalGetHelper.isGoogleFitAuthorized();
    this.useGoogleFit = googleFitEnabled && googleFitAuthorized && GoogleFitService.isAvailable();

    // Check if Health Connect is enabled and authorized (Android)
    const healthConnectEnabled = LocalGetHelper.isHealthConnectEnabled();
    const healthConnectAuthorized = LocalGetHelper.isHealthConnectAuthorized();
    this.useHealthConnect = !this.useGoogleFit && healthConnectEnabled && healthConnectAuthorized && HealthConnectService.isAvailable();

    // Always use native sensors alongside health platforms for cadence, elevation & respiratory rate
    // Health platforms (HealthKit/GoogleFit/HealthConnect) provide steps/HR/calories/distance
    // NativeSensors supplement with cadence, barometer elevation and respiratory rate from accelerometer
    this.useNativeSensors = NativeSensorService.isAvailable();
    console.log(`[SensorService] NativeSensors: available=${NativeSensorService.isAvailable()}, USE=${this.useNativeSensors}`);
    console.log(`[SensorService] GoogleFit: USE=${this.useGoogleFit}, HealthConnect: USE=${this.useHealthConnect}`);
    console.log('='.repeat(50));

    if (this.useHealthKit) {
      console.log('='.repeat(50));
      console.log('[SensorService] Starting HEALTHKIT for real-time tracking');
      console.log('[SensorService] Data sources:');
      console.log('  - Steps: HealthKit (REAL)');
      console.log('  - HeartRate: HealthKit / Apple Watch (REAL)');
      console.log('  - Calories: HealthKit (REAL)');
      console.log('  - Distance: HealthKit (REAL)');
      console.log('='.repeat(50));
      // Start HealthKit tracking for all metrics (steps, HR, calories, distance)
      this.healthKitUnsubscribe = HealthKitService.subscribeToMetrics((metrics) => {
        const sensorData: SensorData = {};

        if (metrics.steps !== undefined) {
          sensorData.steps = metrics.steps;
        }
        if (metrics.heartRate !== undefined && metrics.heartRate > 0) {
          sensorData.heartRate = metrics.heartRate;
        }
        if (metrics.calories !== undefined) {
          sensorData.calories = metrics.calories;
        }
        if (metrics.distance !== undefined) {
          sensorData.healthKitDistance = metrics.distance;
        }

        this.notifySubscribers(sensorData);
      });
      HealthKitService.startTracking(new Date());
    }

    if (this.useGoogleFit) {
      console.log('='.repeat(50));
      console.log('[SensorService] Starting GOOGLE FIT for real-time tracking');
      console.log('[SensorService] Data sources:');
      console.log('  - Steps: Google Fit (REAL)');
      console.log('  - HeartRate: Google Fit / Wearable (REAL)');
      console.log('  - Calories: Google Fit (REAL)');
      console.log('  - Distance: Google Fit (REAL)');
      console.log('='.repeat(50));
      // Start Google Fit tracking for all metrics (steps, HR, calories, distance)
      this.googleFitUnsubscribe = GoogleFitService.subscribeToMetrics((metrics) => {
        const sensorData: SensorData = {};

        if (metrics.steps !== undefined) {
          sensorData.steps = metrics.steps;
        }
        if (metrics.heartRate !== undefined && metrics.heartRate > 0) {
          sensorData.heartRate = metrics.heartRate;
        }
        if (metrics.calories !== undefined) {
          sensorData.calories = metrics.calories;
        }
        if (metrics.distance !== undefined) {
          sensorData.healthKitDistance = metrics.distance; // Reuse same field for distance
        }

        this.notifySubscribers(sensorData);
      });
      GoogleFitService.startTracking(new Date());
    }

    // Start Health Connect if enabled (Android - alternative to Google Fit)
    if (this.useHealthConnect) {
      console.log('='.repeat(50));
      console.log('[SensorService] Starting HEALTH CONNECT for real-time tracking');
      console.log('[SensorService] Data sources:');
      console.log('  - Steps: Health Connect (REAL)');
      console.log('  - HeartRate: Health Connect / Wearable (REAL)');
      console.log('  - Calories: Health Connect (REAL)');
      console.log('  - Distance: Health Connect (REAL)');
      console.log('='.repeat(50));
      this.healthConnectUnsubscribe = HealthConnectService.subscribeToMetrics((metrics) => {
        const sensorData: SensorData = {};

        if (metrics.steps !== undefined) {
          sensorData.steps = metrics.steps;
        }
        if (metrics.heartRate !== undefined && metrics.heartRate > 0) {
          sensorData.heartRate = metrics.heartRate;
        }
        if (metrics.calories !== undefined) {
          sensorData.calories = metrics.calories;
        }
        if (metrics.distance !== undefined) {
          sensorData.healthKitDistance = metrics.distance;
        }

        this.notifySubscribers(sensorData);
      });
      HealthConnectService.startTracking(new Date());
    }

    // Start native sensors (primary when no health platform, or supplement to HealthKit/HealthConnect)
    if (this.useNativeSensors) {
      const isSupplemental = this.useHealthKit || this.useHealthConnect;
      console.log('='.repeat(50));
      console.log(`[SensorService] Starting NATIVE SENSORS ${isSupplemental ? '(supplementing ' + (this.useHealthKit ? 'HealthKit' : 'Health Connect') + ')' : 'for real-time tracking'}`);
      console.log('[SensorService] Data sources:');
      console.log('  - Steps: Accelerometer step detection (REAL)');
      console.log('  - Cadence: Step frequency analysis (REAL)');
      console.log('  - HeartRate: Camera PPG when enabled (REAL)');
      console.log('  - RespRate: Estimated from HR + activity');
      console.log('='.repeat(50));
      await NativeSensorService.startTracking();
      NativeSensorService.resetStepCount();

      this.nativeSensorUnsubscribe = NativeSensorService.subscribe((data) => {
        const sensorData: SensorData = {};

        // Forward all native sensor data - consumer uses Math.max for steps
        // so whichever source (HealthKit/HealthConnect or NativeSensor) has higher count wins
        if (data.steps !== undefined) {
          sensorData.steps = data.steps;
        }
        if (data.heartRate !== undefined && data.heartRate > 0) {
          sensorData.heartRate = data.heartRate;
        }
        if (data.cadence !== undefined) {
          sensorData.cadence = data.cadence;
        }
        if (data.respiratoryRate !== undefined) {
          sensorData.respiratoryRate = data.respiratoryRate;
        }
        if (data.elevationGain !== undefined) {
          sensorData.baroElevationGain = data.elevationGain;
        }
        if (data.elevationLoss !== undefined) {
          sensorData.baroElevationLoss = data.elevationLoss;
        }

        this.notifySubscribers(sensorData);
      });
    }

    // Start BLE Heart Rate if a device is already connected
    if (BLEHeartRateService.isConnected()) {
      this.startBLEHeartRate();
    }

    console.log('[SensorService] >>> Starting GPS setup...');

    // Step 1: Request authorization from the Geolocation module directly (iOS)
    // authorizationLevel is set via setRNConfiguration above
    if (Platform.OS === 'ios') {
      console.log('[SensorService] Calling Geolocation.requestAuthorization...');
      Geolocation.requestAuthorization(
        () => console.log('[SensorService] Geolocation.requestAuthorization SUCCESS'),
        (error: any) => console.warn('[SensorService] Geolocation.requestAuthorization FAILED:', error),
      );
    }

    // Step 2: Also check via react-native-permissions
    const hasPermission = await this.requestLocationPermission();
    if (!hasPermission) {
      console.warn('[SensorService] Location permission not granted — GPS will NOT start');
      return false;
    }

    console.log('[SensorService] Location permission GRANTED — starting GPS tracking...');

    // Reset GPS health tracking
    this.gpsDataReceived = false;

    try {
      // Get initial position
      console.log('[SensorService] Calling Geolocation.getCurrentPosition...');
      Geolocation.getCurrentPosition(
        position => {
          this.gpsDataReceived = true;
          console.log(`[SensorService] GPS INITIAL FIX: lat=${position.coords.latitude.toFixed(5)}, lng=${position.coords.longitude.toFixed(5)}, accuracy=${position.coords.accuracy?.toFixed(1)}m, speed=${position.coords.speed}, alt=${position.coords.altitude}`);
          const location: LocationPoint = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            altitude: position.coords.altitude ?? undefined,
            timestamp: position.timestamp,
            accuracy: position.coords.accuracy,
            speed: position.coords.speed != null && position.coords.speed >= 0
              ? position.coords.speed : undefined,
          };
          this.lastLocation = location;
          this.notifySubscribers({ location });
        },
        error => {
          console.warn(`[SensorService] getCurrentPosition error: code=${error.code}, message=${error.message}`);
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
      );

      // Watch position changes — low distanceFilter for responsive walking/running updates
      console.log('[SensorService] Calling Geolocation.watchPosition...');
      this.locationWatchId = Geolocation.watchPosition(
        position => {
          this.gpsDataReceived = true;
          const location: LocationPoint = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            altitude: position.coords.altitude ?? undefined,
            timestamp: position.timestamp,
            accuracy: position.coords.accuracy,
            speed: position.coords.speed != null && position.coords.speed >= 0
              ? position.coords.speed
              : undefined,
          };

          // Calculate speed from distance if GPS speed not available
          if (location.speed === undefined && this.lastLocation) {
            const dist = this.calculateDistance(this.lastLocation, location);
            const timeDiff = (location.timestamp - (this.lastLocation.timestamp || 0)) / 1000;
            if (timeDiff > 0 && dist > 0.5) {
              location.speed = dist / timeDiff;
            }
          }

          this.lastLocation = location;
          this.notifySubscribers({ location });
        },
        error => {
          console.warn(`[SensorService] watchPosition error: code=${error.code}, message=${error.message}`);
        },
        {
          enableHighAccuracy: true,
          distanceFilter: 1,
        }
      );
      console.log(`[SensorService] GPS watchPosition started with watchId=${this.locationWatchId}`);

      // Start GPS health check — logs every 10 seconds so we can see GPS status in console
      this.gpsHealthInterval = setInterval(() => {
        const timestamp = new Date().toLocaleTimeString();
        if (!this.gpsDataReceived) {
          console.warn(`[SensorService ${timestamp}] GPS HEALTH: NO DATA received yet! watchId=${this.locationWatchId}`);
        } else {
          const lastLoc = this.lastLocation;
          console.log(`[SensorService ${timestamp}] GPS HEALTH: OK | lastLoc=${lastLoc?.latitude.toFixed(5)},${lastLoc?.longitude.toFixed(5)} | speed=${lastLoc?.speed?.toFixed(2) ?? 'null'}`);
        }
      }, 10000);

      return true;
    } catch (error) {
      console.error('[SensorService] Start location tracking error:', error);
      return false;
    }
  }

  // Start BLE heart rate monitoring and forward to subscribers
  startBLEHeartRate() {
    if (this.useBLEHeartRate) return;

    this.useBLEHeartRate = true;
    console.log('[SensorService] Starting BLE Heart Rate monitoring');
    this.bleHRUnsubscribe = BLEHeartRateService.onHeartRate((heartRate) => {
      if (heartRate > 0) {
        this.notifySubscribers({ heartRate });
      }
    });
  }

  // Stop BLE heart rate monitoring
  stopBLEHeartRate() {
    if (this.bleHRUnsubscribe) {
      this.bleHRUnsubscribe();
      this.bleHRUnsubscribe = null;
    }
    this.useBLEHeartRate = false;
    console.log('[SensorService] Stopped BLE Heart Rate monitoring');
  }

  stopLocationTracking() {
    if (this.locationWatchId !== null) {
      Geolocation.clearWatch(this.locationWatchId);
      this.locationWatchId = null;
    }

    // Stop GPS health check
    if (this.gpsHealthInterval) {
      clearInterval(this.gpsHealthInterval);
      this.gpsHealthInterval = null;
    }
    this.gpsDataReceived = false;

    // Clean up HealthKit subscription (iOS)
    if (this.healthKitUnsubscribe) {
      this.healthKitUnsubscribe();
      this.healthKitUnsubscribe = null;
    }
    HealthKitService.stopTracking();
    this.useHealthKit = false;

    // Clean up Google Fit subscription (Android)
    if (this.googleFitUnsubscribe) {
      this.googleFitUnsubscribe();
      this.googleFitUnsubscribe = null;
    }
    GoogleFitService.stopTracking();
    this.useGoogleFit = false;

    // Clean up Health Connect subscription (Android)
    if (this.healthConnectUnsubscribe) {
      this.healthConnectUnsubscribe();
      this.healthConnectUnsubscribe = null;
    }
    HealthConnectService.stopTracking();
    this.useHealthConnect = false;

    // Clean up native sensors subscription
    if (this.nativeSensorUnsubscribe) {
      this.nativeSensorUnsubscribe();
      this.nativeSensorUnsubscribe = null;
    }
    NativeSensorService.stopTracking();
    this.useNativeSensors = false;

    // Clean up BLE Heart Rate subscription
    this.stopBLEHeartRate();

    // Reset pause state
    this.isPaused = false;
  }

  // Haversine formula for distance calculation
  calculateDistance(from: LocationPoint, to: LocationPoint): number {
    const R = 6371000; // Earth's radius in meters
    const dLat = this.toRad(to.latitude - from.latitude);
    const dLon = this.toRad(to.longitude - from.longitude);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(from.latitude)) *
        Math.cos(this.toRad(to.latitude)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  calculateHeartRateZone(bpm: number, maxHR: number = 190): number {
    const percentage = (bpm / maxHR) * 100;
    if (percentage < 50) return 0;
    if (percentage < 60) return 1;
    if (percentage < 70) return 2;
    if (percentage < 80) return 3;
    if (percentage < 90) return 4;
    return 5;
  }

  // Keytel formula for calorie estimation
  estimateCalories(
    durationMinutes: number,
    avgHeartRate: number,
    weightKg: number = 70,
    age: number = 30,
    isMale: boolean = true
  ): number {
    if (avgHeartRate === 0 || durationMinutes === 0) return 0;

    if (isMale) {
      return Math.round(
        ((-55.0969 +
          0.6309 * avgHeartRate +
          0.1988 * weightKg +
          0.2017 * age) /
          4.184) *
          durationMinutes
      );
    }
    return Math.round(
      ((-20.4022 +
        0.4472 * avgHeartRate -
        0.1263 * weightKg +
        0.074 * age) /
        4.184) *
        durationMinutes
    );
  }

  getLastLocation(): LocationPoint | null {
    return this.lastLocation;
  }

  isTracking(): boolean {
    return this.locationWatchId !== null || this.useHealthKit || this.useGoogleFit || this.useHealthConnect || this.useNativeSensors || this.useBLEHeartRate;
  }
}

export const SensorService = new SensorServiceClass();
export default SensorService;
