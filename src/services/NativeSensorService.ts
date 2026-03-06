import { Platform, NativeModules, NativeEventEmitter } from 'react-native';
import {
  accelerometer,
  gyroscope,
  barometer,
  setUpdateIntervalForType,
  SensorTypes,
} from 'react-native-sensors';
import { Subscription } from 'rxjs';

export interface NativeSensorData {
  steps: number;
  cadence: number;
  heartRate: number;
  respiratoryRate: number;
  elevationGain: number;
  elevationLoss: number;
}

export type NativeSensorCallback = (data: Partial<NativeSensorData>) => void;

// Step detection algorithm constants
const STEP_THRESHOLD = 1.05; // Acceleration threshold for step detection (g-force) - walking ~1.05-1.15g, running ~1.3-1.8g
const MIN_STEP_INTERVAL = 250; // Minimum time between steps (ms) - prevents double counting
const MAX_STEP_INTERVAL = 2000; // Maximum time between steps (ms) - for cadence calculation
const CADENCE_WINDOW_SIZE = 10; // Number of recent steps to use for cadence calculation
const STARTUP_GRACE_PERIOD = 2000; // Ignore accelerometer data for first 2 seconds after start

// Heart rate PPG constants
const PPG_SAMPLE_RATE = 30; // frames per second
const PPG_WINDOW_SIZE = 150; // 5 seconds of data at 30fps
const MIN_HEART_RATE = 40;
const MAX_HEART_RATE = 220;

// Respiratory rate estimation constants
const REST_RESPIRATORY_RATE = 12; // breaths/min at rest
const MAX_RESPIRATORY_RATE = 60; // max breaths/min during intense exercise

// Barometer/Elevation constants
// 1 hPa pressure decrease ≈ 8.43m altitude increase (at sea level)
const PRESSURE_TO_ALTITUDE = 8.43; // meters per hPa
const ELEVATION_NOISE_FILTER = 0.3; // Ignore pressure changes < 0.3 hPa (~2.5m) as noise

class NativeSensorServiceClass {
  private callbacks: NativeSensorCallback[] = [];
  private isTracking: boolean = false;
  private isPaused: boolean = false; // Track pause state

  // Step counting
  private accelerometerSubscription: Subscription | null = null;
  private stepCount: number = 0;
  private lastStepTime: number = 0;
  private stepTimestamps: number[] = []; // For cadence calculation
  private lastAccelMagnitude: number = 0;
  private isStepPeak: boolean = false;

  // Cadence
  private currentCadence: number = 0;

  // Startup time - ignore accelerometer data during grace period
  private trackingStartTime: number = 0;

  // Barometer/Elevation
  private barometerSubscription: Subscription | null = null;
  private referencePressure: number = 0; // Pressure at workout start (hPa)
  private lastPressure: number = 0;
  private elevationGain: number = 0;
  private elevationLoss: number = 0;
  private lastAltitude: number = 0;
  private barometerReady: boolean = false;

  // Heart Rate (PPG)
  private ppgValues: number[] = [];
  private lastHeartRate: number = 0;
  private heartRateCallback: ((hr: number) => void) | null = null;

  // Respiratory Rate
  private currentRespiratoryRate: number = REST_RESPIRATORY_RATE;
  private heartRateHistory: number[] = []; // For HRV-based respiratory rate estimation

  // Update interval
  private updateInterval: NodeJS.Timeout | null = null;

  // Logging
  private enableLogging: boolean = true;
  private lastLoggedData: Partial<NativeSensorData> = {};

  subscribe(callback: NativeSensorCallback): () => void {
    this.callbacks.push(callback);
    return () => {
      this.callbacks = this.callbacks.filter((cb) => cb !== callback);
    };
  }

  private notifySubscribers(data: Partial<NativeSensorData>) {
    // Log changes
    if (this.enableLogging) {
      this.logDataChanges(data);
    }
    this.callbacks.forEach((cb) => cb(data));
  }

  // Log data changes with timestamp
  private logDataChanges(data: Partial<NativeSensorData>) {
    const timestamp = new Date().toLocaleTimeString();
    const changes: string[] = [];

    if (data.steps !== undefined && data.steps !== this.lastLoggedData.steps) {
      changes.push(`Steps: ${this.lastLoggedData.steps || 0} → ${data.steps}`);
      this.lastLoggedData.steps = data.steps;
    }

    if (data.cadence !== undefined && data.cadence !== this.lastLoggedData.cadence) {
      changes.push(`Cadence: ${this.lastLoggedData.cadence || 0} → ${data.cadence} spm`);
      this.lastLoggedData.cadence = data.cadence;
    }

    if (data.heartRate !== undefined && data.heartRate !== this.lastLoggedData.heartRate) {
      changes.push(`HeartRate: ${this.lastLoggedData.heartRate || 0} → ${data.heartRate} bpm`);
      this.lastLoggedData.heartRate = data.heartRate;
    }

    if (data.respiratoryRate !== undefined && data.respiratoryRate !== this.lastLoggedData.respiratoryRate) {
      changes.push(`RespRate: ${this.lastLoggedData.respiratoryRate || 0} → ${data.respiratoryRate} br/min`);
      this.lastLoggedData.respiratoryRate = data.respiratoryRate;
    }

    if (changes.length > 0) {
      console.log(`[NativeSensor ${timestamp}] ${changes.join(' | ')}`);
    }
  }

  // Enable or disable logging
  setLogging(enabled: boolean) {
    this.enableLogging = enabled;
    console.log(`[NativeSensor] Logging ${enabled ? 'enabled' : 'disabled'}`);
  }

  async startTracking(): Promise<boolean> {
    if (this.isTracking) {
      return true;
    }

    try {
      // Set accelerometer update interval (50ms = 20Hz)
      setUpdateIntervalForType(SensorTypes.accelerometer, 50);

      // Start accelerometer for step detection and cadence
      this.accelerometerSubscription = accelerometer.subscribe({
        next: (data) => this.processAccelerometerData(data),
        error: (error) => console.error('Accelerometer error:', error),
      });

      // Start barometer for elevation tracking
      try {
        this.barometerSubscription = barometer.subscribe({
          next: (data) => this.processBarometerData(data),
          error: (error) => console.warn('[NativeSensor] Barometer not available:', error.message),
        });
        console.log('[NativeSensor] Barometer started for elevation tracking');
      } catch (baroErr) {
        console.warn('[NativeSensor] Barometer init failed:', baroErr);
      }

      // Start periodic updates
      this.updateInterval = setInterval(() => {
        // Don't update if paused
        if (this.isPaused) {
          return;
        }

        this.calculateCadence();
        this.estimateRespiratoryRate();
        this.notifySubscribers({
          steps: this.stepCount,
          cadence: this.currentCadence,
          respiratoryRate: this.currentRespiratoryRate,
          elevationGain: this.elevationGain,
          elevationLoss: this.elevationLoss,
        });
      }, 1000);

      this.isTracking = true;
      this.trackingStartTime = Date.now();
      console.log('Native sensors started');
      return true;
    } catch (error) {
      console.error('Failed to start native sensors:', error);
      return false;
    }
  }

  stopTracking() {
    if (this.accelerometerSubscription) {
      this.accelerometerSubscription.unsubscribe();
      this.accelerometerSubscription = null;
    }

    if (this.barometerSubscription) {
      this.barometerSubscription.unsubscribe();
      this.barometerSubscription = null;
    }

    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }

    this.isTracking = false;
    this.resetState();
    console.log('Native sensors stopped');
  }

  private resetState() {
    this.stepCount = 0;
    this.lastStepTime = 0;
    this.stepTimestamps = [];
    this.lastAccelMagnitude = 0;
    this.isStepPeak = false;
    this.currentCadence = 0;
    this.ppgValues = [];
    this.lastHeartRate = 0;
    this.currentRespiratoryRate = REST_RESPIRATORY_RATE;
    this.heartRateHistory = [];
    this.isPaused = false;
    this.trackingStartTime = 0;
    // Barometer
    this.referencePressure = 0;
    this.lastPressure = 0;
    this.elevationGain = 0;
    this.elevationLoss = 0;
    this.lastAltitude = 0;
    this.barometerReady = false;
  }

  // Pause tracking - stop counting but keep sensors active
  pause() {
    this.isPaused = true;
    console.log('[NativeSensor] Tracking PAUSED - sensors will not count');
  }

  // Resume tracking
  resume() {
    this.isPaused = false;
    console.log('[NativeSensor] Tracking RESUMED - sensors active');
  }

  // Check if paused
  isPausedState(): boolean {
    return this.isPaused;
  }

  // Debug: track magnitude for logging
  private debugMagnitudeMin: number = Infinity;
  private debugMagnitudeMax: number = 0;
  private debugSampleCount: number = 0;
  private debugLastLogTime: number = 0;

  // Process accelerometer data for step detection
  private processAccelerometerData(data: { x: number; y: number; z: number; timestamp: number }) {
    // Don't process if paused
    if (this.isPaused) {
      return;
    }

    const { x, y, z } = data;
    const now = Date.now();

    // Ignore accelerometer data during startup grace period to avoid false steps
    if (now - this.trackingStartTime < STARTUP_GRACE_PERIOD) {
      return;
    }

    // Calculate magnitude of acceleration in g-force
    // react-native-sensors on iOS already returns values in g-force (1.0 at rest = gravity)
    // On Android it returns m/s², so divide by 9.81 to normalize
    const rawMagnitude = Math.sqrt(x * x + y * y + z * z);
    const magnitude = Platform.OS === 'android' ? rawMagnitude / 9.81 : rawMagnitude;

    // Debug: log min/max magnitude every 3 seconds
    this.debugSampleCount++;
    if (magnitude < this.debugMagnitudeMin) this.debugMagnitudeMin = magnitude;
    if (magnitude > this.debugMagnitudeMax) this.debugMagnitudeMax = magnitude;
    if (now - this.debugLastLogTime > 3000) {
      console.log(`[NativeSensor DEBUG] Accel magnitude: min=${this.debugMagnitudeMin.toFixed(4)}, max=${this.debugMagnitudeMax.toFixed(4)}, threshold=${STEP_THRESHOLD}, samples=${this.debugSampleCount}, steps=${this.stepCount}`);
      this.debugMagnitudeMin = Infinity;
      this.debugMagnitudeMax = 0;
      this.debugSampleCount = 0;
      this.debugLastLogTime = now;
    }

    // Simple peak detection algorithm for step counting
    // A step is detected when acceleration goes above threshold and then below
    if (magnitude > STEP_THRESHOLD && !this.isStepPeak) {
      this.isStepPeak = true;
    } else if (magnitude < STEP_THRESHOLD * 0.9 && this.isStepPeak) {
      this.isStepPeak = false;

      // Check if enough time has passed since last step
      if (now - this.lastStepTime > MIN_STEP_INTERVAL) {
        this.stepCount = Math.max(0, this.stepCount + 1);
        this.lastStepTime = now;

        // Log every 10 steps to avoid too much noise
        if (this.stepCount % 10 === 0) {
          const timestamp = new Date().toLocaleTimeString();
          console.log(`[NativeSensor ${timestamp}] Step milestone: ${this.stepCount} steps (accel magnitude: ${magnitude.toFixed(2)}g)`);
        }

        // Record timestamp for cadence calculation
        this.stepTimestamps.push(now);

        // Keep only recent timestamps
        const windowStart = now - 60000; // Last 60 seconds
        this.stepTimestamps = this.stepTimestamps.filter((t) => t > windowStart);
      }
    }

    this.lastAccelMagnitude = magnitude;
  }

  // Process barometer data for elevation tracking
  private processBarometerData(data: { pressure: number }) {
    if (this.isPaused) return;

    const { pressure } = data;
    if (pressure <= 0) return;

    // Set reference pressure on first valid reading
    if (!this.barometerReady) {
      this.referencePressure = pressure;
      this.lastPressure = pressure;
      this.lastAltitude = 0;
      this.barometerReady = true;
      console.log(`[NativeSensor] Barometer reference set: ${pressure.toFixed(2)} hPa`);
      return;
    }

    // Calculate current altitude relative to start
    // Pressure decreases as altitude increases
    const pressureDiff = this.referencePressure - pressure;
    const currentAltitude = pressureDiff * PRESSURE_TO_ALTITUDE;

    // Calculate altitude change from last reading
    const altitudeChange = currentAltitude - this.lastAltitude;

    // Filter noise — only count changes > ~2.5m
    if (Math.abs(altitudeChange) > ELEVATION_NOISE_FILTER * PRESSURE_TO_ALTITUDE) {
      if (altitudeChange > 0) {
        this.elevationGain += altitudeChange;
      } else {
        this.elevationLoss += Math.abs(altitudeChange);
      }
      const timestamp = new Date().toLocaleTimeString();
      console.log(`[NativeSensor ${timestamp}] Elevation: gain=${this.elevationGain.toFixed(1)}m, loss=${this.elevationLoss.toFixed(1)}m (pressure=${pressure.toFixed(2)} hPa, alt=${currentAltitude.toFixed(1)}m)`);
      this.lastAltitude = currentAltitude;
    }

    this.lastPressure = pressure;
  }

  // Calculate cadence (steps per minute) from recent step timestamps
  private calculateCadence() {
    const now = Date.now();
    const recentWindow = 10000; // Last 10 seconds

    // Filter steps from the recent window
    const recentSteps = this.stepTimestamps.filter((t) => now - t < recentWindow);

    if (recentSteps.length < 2) {
      // Not enough data, estimate from longer window or set to 0
      if (this.stepTimestamps.length >= 2) {
        const windowDuration = (now - this.stepTimestamps[0]) / 60000; // in minutes
        if (windowDuration > 0) {
          this.currentCadence = Math.round(this.stepTimestamps.length / windowDuration);
        }
      } else {
        this.currentCadence = 0;
      }
      return;
    }

    // Calculate average time between steps
    let totalInterval = 0;
    for (let i = 1; i < recentSteps.length; i++) {
      totalInterval += recentSteps[i] - recentSteps[i - 1];
    }
    const avgInterval = totalInterval / (recentSteps.length - 1);

    // Convert to steps per minute
    if (avgInterval > 0 && avgInterval < MAX_STEP_INTERVAL) {
      this.currentCadence = Math.round(60000 / avgInterval);
      // Clamp to reasonable running/walking cadence range
      this.currentCadence = Math.max(60, Math.min(220, this.currentCadence));
    }
  }

  // Process camera frame for heart rate detection (PPG)
  // This should be called from the camera component with the average red channel value
  processHeartRateFrame(redValue: number) {
    // Don't process if paused
    if (this.isPaused) {
      return;
    }

    this.ppgValues.push(redValue);

    // Keep only the last PPG_WINDOW_SIZE values
    if (this.ppgValues.length > PPG_WINDOW_SIZE) {
      this.ppgValues.shift();
    }

    // Need at least 3 seconds of data to calculate heart rate
    if (this.ppgValues.length >= PPG_SAMPLE_RATE * 3) {
      const heartRate = this.calculateHeartRateFromPPG();
      if (heartRate > 0) {
        const timestamp = new Date().toLocaleTimeString();
        if (heartRate !== this.lastHeartRate) {
          console.log(`[NativeSensor ${timestamp}] PPG Analysis: HeartRate = ${heartRate} bpm (from ${this.ppgValues.length} samples)`);
        }

        this.lastHeartRate = heartRate;
        this.heartRateHistory.push(heartRate);

        // Keep last 60 readings
        if (this.heartRateHistory.length > 60) {
          this.heartRateHistory.shift();
        }

        this.notifySubscribers({ heartRate });

        if (this.heartRateCallback) {
          this.heartRateCallback(heartRate);
        }
      }
    }
  }

  // Calculate heart rate from PPG signal using peak detection
  private calculateHeartRateFromPPG(): number {
    if (this.ppgValues.length < PPG_SAMPLE_RATE * 2) {
      return 0;
    }

    // Normalize the signal
    const min = Math.min(...this.ppgValues);
    const max = Math.max(...this.ppgValues);
    const range = max - min;

    if (range < 5) {
      // Signal too weak, finger not properly placed
      return 0;
    }

    const normalized = this.ppgValues.map((v) => (v - min) / range);

    // Simple peak detection
    const peaks: number[] = [];
    const threshold = 0.6;

    for (let i = 2; i < normalized.length - 2; i++) {
      if (
        normalized[i] > threshold &&
        normalized[i] > normalized[i - 1] &&
        normalized[i] > normalized[i - 2] &&
        normalized[i] > normalized[i + 1] &&
        normalized[i] > normalized[i + 2]
      ) {
        // Check if this peak is far enough from the last one
        if (peaks.length === 0 || i - peaks[peaks.length - 1] > PPG_SAMPLE_RATE * 0.3) {
          peaks.push(i);
        }
      }
    }

    if (peaks.length < 2) {
      return this.lastHeartRate; // Return last valid reading
    }

    // Calculate average interval between peaks
    let totalInterval = 0;
    for (let i = 1; i < peaks.length; i++) {
      totalInterval += peaks[i] - peaks[i - 1];
    }
    const avgInterval = totalInterval / (peaks.length - 1);

    // Convert to BPM
    const bpm = Math.round((PPG_SAMPLE_RATE * 60) / avgInterval);

    // Validate result
    if (bpm >= MIN_HEART_RATE && bpm <= MAX_HEART_RATE) {
      return bpm;
    }

    return this.lastHeartRate;
  }

  // Estimate respiratory rate from heart rate and activity level
  private estimateRespiratoryRate() {
    // Method 1: Based on heart rate and activity intensity
    // Higher heart rate = higher respiratory rate

    let estimatedRR = REST_RESPIRATORY_RATE;

    if (this.lastHeartRate > 0) {
      // Estimate respiratory rate based on heart rate
      // Typical relationship: RR increases with HR
      // At rest: HR ~60-80, RR ~12-16
      // Light exercise: HR ~100-120, RR ~20-30
      // Moderate exercise: HR ~120-150, RR ~30-40
      // Intense exercise: HR ~150-180, RR ~40-50

      const hrPercentage = Math.min(1, (this.lastHeartRate - 60) / 120); // 0 at 60 bpm, 1 at 180 bpm
      estimatedRR = REST_RESPIRATORY_RATE + hrPercentage * (MAX_RESPIRATORY_RATE - REST_RESPIRATORY_RATE);
    }

    // Method 2: Activity-based estimation from cadence
    // Running/fast walking typically has higher respiratory rate
    if (this.currentCadence > 0) {
      const cadenceIntensity = Math.min(1, (this.currentCadence - 60) / 120); // 0 at 60 spm, 1 at 180 spm
      const cadenceBasedRR = REST_RESPIRATORY_RATE + cadenceIntensity * (MAX_RESPIRATORY_RATE - REST_RESPIRATORY_RATE) * 0.8;

      // Blend heart rate based and cadence based estimates
      if (this.lastHeartRate > 0) {
        estimatedRR = estimatedRR * 0.6 + cadenceBasedRR * 0.4;
      } else {
        estimatedRR = cadenceBasedRR;
      }
    }

    // Add some natural variation
    const variation = (Math.random() - 0.5) * 2; // ±1
    estimatedRR += variation;

    // Clamp to valid range
    this.currentRespiratoryRate = Math.round(
      Math.max(REST_RESPIRATORY_RATE, Math.min(MAX_RESPIRATORY_RATE, estimatedRR))
    );
  }

  // Set callback for heart rate updates (used by camera component)
  setHeartRateCallback(callback: ((hr: number) => void) | null) {
    this.heartRateCallback = callback;
  }

  // Get current step count
  getStepCount(): number {
    return this.stepCount;
  }

  // Get current cadence
  getCadence(): number {
    return this.currentCadence;
  }

  // Get last heart rate
  getHeartRate(): number {
    return this.lastHeartRate;
  }

  // Get current respiratory rate
  getRespiratoryRate(): number {
    return this.currentRespiratoryRate;
  }

  // Reset step count (useful when starting a new workout)
  resetStepCount() {
    this.stepCount = 0;
    this.stepTimestamps = [];
    this.lastStepTime = 0;
  }

  // Check if native sensors are available
  isAvailable(): boolean {
    return Platform.OS === 'android' || Platform.OS === 'ios';
  }

  // Check if currently tracking
  isCurrentlyTracking(): boolean {
    return this.isTracking;
  }
}

export const NativeSensorService = new NativeSensorServiceClass();
export default NativeSensorService;
