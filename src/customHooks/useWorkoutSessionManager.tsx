import { useState, useRef, useCallback, useEffect } from 'react';
import { SensorService, SensorData } from '../services/SensorService';
import { NativeSensorService } from '../services/NativeSensorService';
import LocalSetHelper from '../helper/LocalSetHelper';
import LocalGetHelper from '../helper/LocalGetHelper';
import { getExerciseByName } from '../constants/exercises';

// ==================== TYPES ====================

export interface WorkoutMetrics {
  duration: number; // seconds
  distance: number; // meters
  steps: number;
  calories: number;
  heartRate: number; // bpm
  heartRateZone: number; // 1-5
  pace: number; // seconds per km
  avgPace: number; // seconds per km
  cadence: number; // steps per minute
  elevation: number; // meters gained
  elevationLoss: number; // meters lost
  respiratoryRate: number; // breaths per minute
  power: number; // watts (estimated)
}

export interface CompletedWorkoutSession {
  id: string;
  exerciseName: string;
  exerciseCategory: string;
  startTime: number;
  endTime: number;
  metrics: WorkoutMetrics;
  createdAt: string;
}

export type WorkoutStatus = 'idle' | 'active' | 'paused' | 'completed';

interface LocationPoint {
  latitude: number;
  longitude: number;
  altitude?: number;
  speed?: number;
  timestamp: number;
}

// ==================== HOOK ====================

export const useWorkoutSessionManager = () => {
  // ========== STATE ==========
  const [status, setStatus] = useState<WorkoutStatus>('idle');
  const [exerciseName, setExerciseName] = useState<string | null>(null);
  const [exerciseCategory, setExerciseCategory] = useState<string | null>(null);

  // Live metrics state
  const [metrics, setMetrics] = useState<WorkoutMetrics>({
    duration: 0,
    distance: 0,
    steps: 0,
    calories: 0,
    heartRate: 0,
    heartRateZone: 0,
    pace: 0,
    avgPace: 0,
    cadence: 0,
    elevation: 0,
    elevationLoss: 0,
    respiratoryRate: 0,
    power: 0,
  });

  // Completed workouts list
  const [completedWorkouts, setCompletedWorkouts] = useState<CompletedWorkoutSession[]>([]);

  // Loading and error states
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ========== REFS (for tracking without re-renders) ==========
  const startTimeRef = useRef<number>(0);
  const pausedDurationRef = useRef<number>(0); // Total time spent paused
  const lastPauseTimeRef = useRef<number>(0); // When pause started
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const sensorUnsubscribeRef = useRef<(() => void) | null>(null);
  const lastLocationRef = useRef<LocationPoint | null>(null);
  const totalDistanceRef = useRef<number>(0);
  const isTrackingRef = useRef<boolean>(false); // Mutable tracking flag

  // Health platform distance tracking (Google Fit / Health Connect / HealthKit)
  const lastHealthDistanceRef = useRef<number>(0);
  const lastHealthDistanceTimeRef = useRef<number>(0);

  // Health platform step rate tracking (for cadence derivation)
  const lastHealthStepsRef = useRef<number>(0);
  const lastHealthStepTimeRef = useRef<number>(0);

  // Heart rate history tracking
  const heartRateHistoryRef = useRef<{time: number, hr: number}[]>([]);
  const maxHeartRateRef = useRef<number>(0);
  const minHeartRateRef = useRef<number>(999);
  const heartRateSumRef = useRef<number>(0);
  const heartRateCountRef = useRef<number>(0);

  // HR zone duration tracking (seconds in each zone)
  const hrZoneDurationsRef = useRef<number[]>([0, 0, 0, 0, 0]);
  const lastZoneUpdateRef = useRef<number>(0);

  // ========== HELPER FUNCTIONS ==========

  // Calculate heart rate zone (1-5)
  const calculateHeartRateZone = (heartRate: number): number => {
    if (heartRate <= 0) return 0;
    const maxHR = 220 - 30; // Assuming age 30, can be customized
    const percentage = (heartRate / maxHR) * 100;

    if (percentage < 50) return 1; // Recovery
    if (percentage < 60) return 2; // Aerobic
    if (percentage < 70) return 3; // Tempo
    if (percentage < 80) return 4; // Threshold
    return 5; // Max
  };

  // Calculate distance between two GPS points (Haversine formula)
  const calculateDistance = (point1: LocationPoint, point2: LocationPoint): number => {
    const R = 6371000; // Earth's radius in meters
    const lat1 = (point1.latitude * Math.PI) / 180;
    const lat2 = (point2.latitude * Math.PI) / 180;
    const deltaLat = ((point2.latitude - point1.latitude) * Math.PI) / 180;
    const deltaLon = ((point2.longitude - point1.longitude) * Math.PI) / 180;

    const a =
      Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
      Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) * Math.sin(deltaLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  };

  // Estimate calories burned
  const estimateCalories = (durationMinutes: number, heartRate: number, weight: number = 70): number => {
    if (durationMinutes <= 0) return 0;
    if (heartRate > 0) {
      // MET-based calculation using heart rate
      const met = (heartRate - 40) / 15;
      return Math.round(met * weight * (durationMinutes / 60));
    }
    // Fallback: basic MET calculation for moderate activity
    return Math.round(5 * weight * (durationMinutes / 60));
  };

  // Format duration for logging
  const formatDuration = (seconds: number): string => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Generate unique ID
  const generateId = (): string => {
    return `workout_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  };

  // ========== TIMER LOGIC ==========

  const startTimer = useCallback(() => {
    // Clear any existing timer
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
    }

    console.log('[WorkoutSession] Starting timer...');

    timerIntervalRef.current = setInterval(() => {
      // Only update if tracking is active
      if (!isTrackingRef.current) {
        return;
      }

      const now = Date.now();
      const elapsed = Math.floor((now - startTimeRef.current - pausedDurationRef.current) / 1000);

      setMetrics(prev => {
        const newDuration = elapsed;
        const newCalories = estimateCalories(newDuration / 60, prev.heartRate);

        // Log every 10 seconds
        if (newDuration % 10 === 0 && newDuration > 0) {
          console.log(`[WorkoutSession] Duration: ${formatDuration(newDuration)} | HR: ${prev.heartRate} | Steps: ${prev.steps} | Calories: ${newCalories}`);
        }

        return {
          ...prev,
          duration: newDuration,
          calories: newCalories,
        };
      });
    }, 1000);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
      console.log('[WorkoutSession] Timer stopped');
    }
  }, []);

  // ========== SENSOR DATA HANDLER ==========

  const handleSensorData = useCallback((data: SensorData) => {
    // CRITICAL: Only process data if actively tracking
    if (!isTrackingRef.current) {
      return;
    }

    const timestamp = new Date().toLocaleTimeString();

    setMetrics(prev => {
      const updates: Partial<WorkoutMetrics> = {};

      // Process location data
      if (data.location) {
        if (lastLocationRef.current) {
          const distance = calculateDistance(lastLocationRef.current, data.location);
          // Filter out GPS jumps > 100m
          if (distance > 0 && distance < 100) {
            totalDistanceRef.current += distance;
            updates.distance = totalDistanceRef.current;

            // Calculate average pace from total distance/time
            const distanceKm = totalDistanceRef.current / 1000;
            if (distanceKm > 0) {
              updates.avgPace = Math.round(prev.duration / distanceKm);
            }

            // Calculate current pace — try GPS speed first, fallback to distance/time
            if (data.location.speed != null && data.location.speed > 0.3) {
              // GPS speed available and moving
              updates.pace = Math.round(1000 / data.location.speed);
            } else if (data.location.timestamp && lastLocationRef.current.timestamp) {
              // Fallback: calculate speed from distance between points
              const timeDiffSec = (data.location.timestamp - lastLocationRef.current.timestamp) / 1000;
              if (timeDiffSec > 0 && distance > 1) {
                const calculatedSpeed = distance / timeDiffSec;
                if (calculatedSpeed > 0.3) {
                  updates.pace = Math.round(1000 / calculatedSpeed);
                }
              }
            }
            // If still no pace, use average pace
            if (updates.pace === undefined && updates.avgPace) {
              updates.pace = updates.avgPace;
            }

            // Calculate elevation — check altitude is a valid number (not null/undefined/0)
            const currentAlt = data.location.altitude;
            const lastAlt = lastLocationRef.current.altitude;
            if (currentAlt != null && lastAlt != null && currentAlt !== 0 && lastAlt !== 0) {
              const elevDiff = currentAlt - lastAlt;
              // Filter out GPS noise — only count changes > 0.5m
              if (Math.abs(elevDiff) > 0.5) {
                if (elevDiff > 0) {
                  updates.elevation = prev.elevation + elevDiff;
                } else {
                  updates.elevationLoss = prev.elevationLoss + Math.abs(elevDiff);
                }
              }
            }
          }
        }
        lastLocationRef.current = data.location;
      }

      // Process barometer elevation (more accurate than GPS altitude, works indoors)
      if (data.baroElevationGain !== undefined && data.baroElevationGain > 0) {
        updates.elevation = data.baroElevationGain;
      }
      if (data.baroElevationLoss !== undefined && data.baroElevationLoss > 0) {
        updates.elevationLoss = data.baroElevationLoss;
      }

      // Process heart rate
      if (data.heartRate !== undefined && data.heartRate > 0) {
        updates.heartRate = data.heartRate;
        updates.heartRateZone = calculateHeartRateZone(data.heartRate);
        console.log(`[WorkoutSession ${timestamp}] HR: ${data.heartRate} bpm | Zone: ${updates.heartRateZone}`);

        // Track HR history for final snapshot
        maxHeartRateRef.current = Math.max(maxHeartRateRef.current, data.heartRate);
        if (data.heartRate < minHeartRateRef.current) minHeartRateRef.current = data.heartRate;
        heartRateSumRef.current += data.heartRate;
        heartRateCountRef.current += 1;

        // Record HR data point every 10 seconds
        const elapsedSec = (Date.now() - startTimeRef.current) / 1000;
        const elapsedMin = Math.floor(elapsedSec / 60);
        const lastEntry = heartRateHistoryRef.current[heartRateHistoryRef.current.length - 1];
        if (!lastEntry || elapsedSec - (lastEntry.time * 60) >= 10) {
          heartRateHistoryRef.current.push({ time: elapsedMin, hr: data.heartRate });
        }

        // Track zone durations
        const zone = updates.heartRateZone;
        if (zone >= 1 && zone <= 5) {
          const now = Date.now();
          if (lastZoneUpdateRef.current > 0) {
            const elapsed = (now - lastZoneUpdateRef.current) / 1000;
            hrZoneDurationsRef.current[zone - 1] += elapsed;
          }
          lastZoneUpdateRef.current = now;
        }
      }

      // Process steps (never decrease - only go up)
      if (data.steps !== undefined && data.steps >= 0) {
        const newSteps = Math.max(prev.steps, data.steps);
        updates.steps = newSteps;

        // Estimate distance from steps when GPS distance isn't updating
        // Walking stride ~0.7m, Running stride ~1.0m
        if (newSteps > prev.steps && totalDistanceRef.current === 0) {
          const stepDiff = newSteps - prev.steps;
          const cadenceNow = data.cadence ?? prev.cadence;
          const stride = cadenceNow >= 130 ? 1.0 : 0.7;
          totalDistanceRef.current += stepDiff * stride;
          updates.distance = totalDistanceRef.current;
        }
      }

      // Process distance from health platform (Google Fit / Health Connect / HealthKit)
      if (data.healthKitDistance !== undefined && data.healthKitDistance > 0) {
        // healthKitDistance is cumulative distance in meters from session start
        // Only use it when GPS distance isn't updating (indoor or no GPS fix)
        if (totalDistanceRef.current === 0 || data.healthKitDistance > totalDistanceRef.current) {
          totalDistanceRef.current = data.healthKitDistance;
          updates.distance = data.healthKitDistance;

          // Derive pace from distance change over time
          const now = Date.now();
          const distDelta = data.healthKitDistance - lastHealthDistanceRef.current;
          const timeDelta = (now - lastHealthDistanceTimeRef.current) / 1000;

          if (distDelta > 0 && timeDelta > 0 && timeDelta < 10) {
            const speed = distDelta / timeDelta; // m/s
            if (speed > 0.3) {
              updates.pace = Math.round(1000 / speed); // sec/km
            }
          }

          // Update avg pace
          const distanceKm = data.healthKitDistance / 1000;
          if (distanceKm > 0) {
            updates.avgPace = Math.round(prev.duration / distanceKm);
          }

          lastHealthDistanceRef.current = data.healthKitDistance;
          lastHealthDistanceTimeRef.current = now;
        }
      }

      // Process cadence — use accelerometer data, derive from step rate, or estimate from GPS speed
      if (data.cadence !== undefined && data.cadence > 0) {
        updates.cadence = data.cadence;
      } else if (data.steps !== undefined && data.steps > 0 && data.cadence === undefined) {
        // Derive cadence from step count rate (health platform steps)
        const now = Date.now();
        const stepDelta = data.steps - lastHealthStepsRef.current;
        const timeDelta = (now - lastHealthStepTimeRef.current) / 1000; // seconds

        if (stepDelta > 0 && timeDelta > 0 && timeDelta < 10) {
          const stepsPerMinute = Math.round((stepDelta / timeDelta) * 60);
          if (stepsPerMinute >= 40 && stepsPerMinute <= 220) {
            updates.cadence = stepsPerMinute;
          }
        }

        lastHealthStepsRef.current = data.steps;
        lastHealthStepTimeRef.current = now;
      } else if (data.location?.speed != null && data.location.speed > 0.3 && prev.cadence === 0) {
        // Fallback: estimate cadence from GPS speed when accelerometer not detecting steps
        // Walking: ~100-130 spm | Running: ~150-180 spm
        const speedKmh = data.location.speed * 3.6;
        if (speedKmh < 7) {
          // Walking: cadence ≈ speed(km/h) × 16 + 50
          updates.cadence = Math.round(speedKmh * 16 + 50);
        } else {
          // Running: cadence ≈ speed(km/h) × 8 + 100
          updates.cadence = Math.round(speedKmh * 8 + 100);
        }
        updates.cadence = Math.max(60, Math.min(220, updates.cadence));
      }

      // Estimate pace from cadence when GPS speed is unavailable
      // This works indoors and when iOS GPS returns speed=-1
      if (updates.pace === undefined && prev.pace === 0) {
        const activeCadence = updates.cadence ?? prev.cadence;
        if (activeCadence > 40) {
          // Walking (cadence < 130): stride ~0.7m, Running: stride ~1.0m
          const strideLength = activeCadence < 130 ? 0.7 : 1.0;
          const estimatedSpeed = (activeCadence * strideLength) / 60; // m/s
          if (estimatedSpeed > 0.3) {
            updates.pace = Math.round(1000 / estimatedSpeed); // sec/km
          }
        }
      }

      // Estimate power from pace (simplified running power model)
      // P = weight × speed × terrain_factor
      const activePace = updates.pace ?? prev.pace;
      if (activePace > 0 && activePace < 1800) { // valid pace (< 30 min/km)
        const speed = 1000 / activePace; // m/s
        const weight = 70; // kg, default
        const terrainFactor = 0.98; // flat ground
        const estimatedPower = Math.round(weight * speed * terrainFactor);
        if (estimatedPower > 0 && estimatedPower < 1000) {
          updates.power = estimatedPower;
        }
      }

      // Process respiratory rate
      if (data.respiratoryRate !== undefined) {
        updates.respiratoryRate = data.respiratoryRate;
      }

      // Process calories from health service
      if (data.calories !== undefined && data.calories > 0) {
        updates.calories = data.calories;
      }

      return { ...prev, ...updates };
    });
  }, []);

  // ========== WORKOUT ACTIONS ==========

  /**
   * START - Begin a new workout session
   */
  const startWorkout = useCallback(async (name: string) => {
    if (status !== 'idle') {
      console.warn('[WorkoutSession] Cannot start - workout already in progress');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      console.log('='.repeat(50));
      console.log(`[WorkoutSession] STARTING workout: ${name}`);
      console.log('='.repeat(50));

      const exercise = getExerciseByName(name);
      if (!exercise) {
        throw new Error(`Exercise "${name}" not found`);
      }

      // Reset all tracking state
      startTimeRef.current = Date.now();
      pausedDurationRef.current = 0;
      lastPauseTimeRef.current = 0;
      lastLocationRef.current = null;
      totalDistanceRef.current = 0;
      lastHealthDistanceRef.current = 0;
      lastHealthDistanceTimeRef.current = 0;
      lastHealthStepsRef.current = 0;
      lastHealthStepTimeRef.current = 0;
      isTrackingRef.current = true;

      // Reset HR tracking refs
      heartRateHistoryRef.current = [];
      maxHeartRateRef.current = 0;
      minHeartRateRef.current = 999;
      heartRateSumRef.current = 0;
      heartRateCountRef.current = 0;
      hrZoneDurationsRef.current = [0, 0, 0, 0, 0];
      lastZoneUpdateRef.current = 0;

      // Reset metrics
      setMetrics({
        duration: 0,
        distance: 0,
        steps: 0,
        calories: 0,
        heartRate: 0,
        heartRateZone: 0,
        pace: 0,
        avgPace: 0,
        cadence: 0,
        elevation: 0,
        elevationLoss: 0,
        respiratoryRate: 0,
        power: 0,
      });

      setExerciseName(exercise.name);
      setExerciseCategory(exercise.category);
      setStatus('active');

      // Subscribe to sensor updates BEFORE starting sensors
      // This prevents race condition where sensor data arrives before subscription
      sensorUnsubscribeRef.current = SensorService.subscribe(handleSensorData);

      // Start sensor tracking (initializes health platforms, native sensors, BLE HR, and GPS)
      // All exercises benefit from HR, cadence, elevation etc. — GPS is optional but harmless
      await SensorService.startLocationTracking();

      // Start the timer
      startTimer();

      // Update recent exercises
      await LocalSetHelper.updateRecentExercises(exercise.id);

      console.log('[WorkoutSession] Workout started successfully');
    } catch (err: any) {
      console.error('[WorkoutSession] Failed to start workout:', err);
      setError(err.message);
      setStatus('idle');
    } finally {
      setIsLoading(false);
    }
  }, [status, handleSensorData, startTimer]);

  /**
   * PAUSE - Pause the current workout
   */
  const pauseWorkout = useCallback(() => {
    if (status !== 'active') {
      console.warn('[WorkoutSession] Cannot pause - workout not active');
      return;
    }

    console.log('='.repeat(50));
    console.log('[WorkoutSession] PAUSING workout');
    console.log(`  Duration at pause: ${formatDuration(metrics.duration)}`);
    console.log(`  Steps: ${metrics.steps}`);
    console.log(`  Calories: ${metrics.calories}`);
    console.log('='.repeat(50));

    // Mark tracking as inactive FIRST
    isTrackingRef.current = false;

    // Record pause time
    lastPauseTimeRef.current = Date.now();

    // Pause native sensors
    NativeSensorService.pause();
    SensorService.pauseTracking();

    // Stop the timer
    stopTimer();

    // Update status
    setStatus('paused');
  }, [status, metrics, stopTimer]);

  /**
   * RESUME - Resume a paused workout
   */
  const resumeWorkout = useCallback(() => {
    if (status !== 'paused') {
      console.warn('[WorkoutSession] Cannot resume - workout not paused');
      return;
    }

    console.log('='.repeat(50));
    console.log('[WorkoutSession] RESUMING workout');
    console.log(`  Duration at resume: ${formatDuration(metrics.duration)}`);
    console.log('='.repeat(50));

    // Calculate paused duration and add to total
    if (lastPauseTimeRef.current > 0) {
      const pausedTime = Date.now() - lastPauseTimeRef.current;
      pausedDurationRef.current += pausedTime;
      console.log(`[WorkoutSession] Time paused: ${Math.floor(pausedTime / 1000)}s`);
    }

    // Resume native sensors
    NativeSensorService.resume();
    SensorService.resumeTracking();

    // Mark tracking as active
    isTrackingRef.current = true;

    // Restart the timer
    startTimer();

    // Update status
    setStatus('active');
  }, [status, metrics, startTimer]);

  /**
   * STOP/FINISH - End the workout and save data
   */
  const finishWorkout = useCallback(async (): Promise<CompletedWorkoutSession | null> => {
    if (status !== 'active' && status !== 'paused') {
      console.warn('[WorkoutSession] Cannot finish - no active workout');
      return null;
    }

    setIsLoading(true);

    try {
      console.log('='.repeat(50));
      console.log('[WorkoutSession] FINISHING workout');
      console.log('='.repeat(50));

      // Stop tracking immediately
      isTrackingRef.current = false;

      // Stop timer
      stopTimer();

      // Stop all sensors
      NativeSensorService.stopTracking();
      SensorService.stopLocationTracking();

      // Unsubscribe from sensor updates
      if (sensorUnsubscribeRef.current) {
        sensorUnsubscribeRef.current();
        sensorUnsubscribeRef.current = null;
      }

      // Freeze final metrics
      const finalMetrics = { ...metrics };

      // Build comprehensive final data snapshot with HR history
      const avgHR = heartRateCountRef.current > 0
        ? Math.round(heartRateSumRef.current / heartRateCountRef.current) : 0;
      const maxHR = maxHeartRateRef.current;
      const minHR = minHeartRateRef.current < 999 ? minHeartRateRef.current : 0;

      const finalSnapshot = {
        ...finalMetrics,
        avgHeartRate: avgHR,
        maxHeartRate: maxHR,
        minHeartRate: minHR,
        heartRateHistory: heartRateHistoryRef.current,
        hrZoneDurations: hrZoneDurationsRef.current,
      };

      // Log final summary
      console.log('[WorkoutSession] FINAL METRICS:');
      console.log(`  Duration: ${formatDuration(finalMetrics.duration)}`);
      console.log(`  Distance: ${(finalMetrics.distance / 1000).toFixed(2)} km`);
      console.log(`  Steps: ${finalMetrics.steps}`);
      console.log(`  Calories: ${finalMetrics.calories} kcal`);
      console.log(`  Avg Heart Rate: ${avgHR} bpm`);
      console.log(`  Max Heart Rate: ${maxHR} bpm`);
      console.log(`  HR Zone: ${finalMetrics.heartRateZone}`);
      console.log(`  Avg Pace: ${formatDuration(finalMetrics.avgPace)} /km`);
      console.log(`  Cadence: ${finalMetrics.cadence} spm`);
      console.log(`  Elevation Gain: ${Math.round(finalMetrics.elevation)} m`);
      console.log(`  Power: ${finalMetrics.power} W`);
      console.log(`  Respiratory Rate: ${finalMetrics.respiratoryRate} br/min`);
      console.log('='.repeat(50));

      // Create completed workout object
      const completedWorkout: CompletedWorkoutSession = {
        id: generateId(),
        exerciseName: exerciseName || 'Unknown',
        exerciseCategory: exerciseCategory || 'Unknown',
        startTime: startTimeRef.current,
        endTime: Date.now(),
        metrics: finalSnapshot as any,
        createdAt: new Date().toISOString(),
      };

      // Add to completed workouts list
      setCompletedWorkouts(prev => [completedWorkout, ...prev]);

      // Save to local storage
      await LocalSetHelper.saveCompletedWorkout(completedWorkout);

      // Reset state
      setStatus('completed');
      setExerciseName(null);
      setExerciseCategory(null);

      // Reset metrics after a brief delay (to allow UI to show final values)
      setTimeout(() => {
        setMetrics({
          duration: 0,
          distance: 0,
          steps: 0,
          calories: 0,
          heartRate: 0,
          heartRateZone: 0,
          pace: 0,
          avgPace: 0,
          cadence: 0,
          elevation: 0,
          elevationLoss: 0,
          respiratoryRate: 0,
          power: 0,
        });
        setStatus('idle');
      }, 100);

      return completedWorkout;
    } catch (err: any) {
      console.error('[WorkoutSession] Failed to finish workout:', err);
      setError(err.message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [status, metrics, exerciseName, exerciseCategory, stopTimer]);

  /**
   * DISCARD - Cancel workout without saving
   */
  const discardWorkout = useCallback(() => {
    console.log('[WorkoutSession] DISCARDING workout');

    // Stop tracking
    isTrackingRef.current = false;

    // Stop timer
    stopTimer();

    // Stop all sensors
    NativeSensorService.stopTracking();
    SensorService.stopLocationTracking();

    // Unsubscribe from sensors
    if (sensorUnsubscribeRef.current) {
      sensorUnsubscribeRef.current();
      sensorUnsubscribeRef.current = null;
    }

    // Reset all state
    setMetrics({
      duration: 0,
      distance: 0,
      steps: 0,
      calories: 0,
      heartRate: 0,
      heartRateZone: 0,
      pace: 0,
      avgPace: 0,
      cadence: 0,
      elevation: 0,
      elevationLoss: 0,
      respiratoryRate: 0,
      power: 0,
    });

    setStatus('idle');
    setExerciseName(null);
    setExerciseCategory(null);
    setError(null);
  }, [stopTimer]);

  // ========== CLEANUP ==========

  useEffect(() => {
    // Load completed workouts from storage on mount
    const loadCompletedWorkouts = async () => {
      try {
        const saved = await LocalGetHelper.getCompletedWorkouts();
        if (saved && saved.length > 0) {
          setCompletedWorkouts(saved);
        }
      } catch (err) {
        console.error('[WorkoutSession] Failed to load completed workouts:', err);
      }
    };

    loadCompletedWorkouts();

    // Cleanup on unmount
    return () => {
      console.log('[WorkoutSession] Cleaning up...');

      isTrackingRef.current = false;

      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }

      if (sensorUnsubscribeRef.current) {
        sensorUnsubscribeRef.current();
        sensorUnsubscribeRef.current = null;
      }

      NativeSensorService.stopTracking();
      SensorService.stopLocationTracking();
    };
  }, []);

  // ========== SNAPSHOT ==========

  /**
   * Get a snapshot of current metrics with computed HR averages.
   * Call this BEFORE finishWorkout() to capture data before reset.
   */
  const getMetricsSnapshot = useCallback(() => {
    const avgHR = heartRateCountRef.current > 0
      ? Math.round(heartRateSumRef.current / heartRateCountRef.current) : 0;
    return {
      ...metrics,
      avgHeartRate: avgHR,
      maxHeartRate: maxHeartRateRef.current,
      minHeartRate: minHeartRateRef.current < 999 ? minHeartRateRef.current : 0,
      heartRateHistory: [...heartRateHistoryRef.current],
      hrZoneDurations: [...hrZoneDurationsRef.current],
    };
  }, [metrics]);

  // ========== RETURN ==========

  return {
    // State
    status,
    isTracking: isTrackingRef.current,
    exerciseName,
    exerciseCategory,
    metrics,
    completedWorkouts,
    isLoading,
    error,

    // Computed
    isIdle: status === 'idle',
    isActive: status === 'active',
    isPaused: status === 'paused',
    isCompleted: status === 'completed',

    // Actions
    startWorkout,
    pauseWorkout,
    resumeWorkout,
    finishWorkout,
    discardWorkout,

    // Helpers
    formatDuration,
    getMetricsSnapshot,

    // Live HR zone durations (seconds in each zone 1-5)
    hrZoneDurations: hrZoneDurationsRef.current,
  };
};

export default useWorkoutSessionManager;
