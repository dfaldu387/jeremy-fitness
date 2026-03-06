import { useEffect, useRef, useCallback, useState, useMemo } from 'react';
import { useWorkoutContext } from '../context/WorkoutContext/WorkoutProvider';
import { SensorService, SensorData } from '../services/SensorService';
import LocalSetHelper from '../helper/LocalSetHelper';
import LocalGetHelper from '../helper/LocalGetHelper';
import {
  LocationPoint,
  WorkoutTargets,
  CompletedWorkout,
} from '../types/workout.types';
import { getExerciseByName } from '../constants/exercises';

interface HeartRateZoneTime {
  zone: number;
  timeInSeconds: number;
  percentage: number;
}

interface UseWorkoutTrackingReturn {
  // State
  isActive: boolean;
  isPaused: boolean;
  duration: number;
  distance: number;
  pace: number;
  avgPace: number;
  steps: number;
  calories: number;
  heartRate: number;
  heartRateZone: number;
  elevation: number;
  cadence: number;
  respiratoryRate: number;
  currentLocation: LocationPoint | null;
  exerciseName: string | null;
  heartRateZoneTimes: HeartRateZoneTime[];

  // Actions
  startWorkout: (
    exerciseName: string,
    targets?: WorkoutTargets
  ) => Promise<void>;
  pauseWorkout: () => void;
  resumeWorkout: () => void;
  finishWorkout: () => Promise<CompletedWorkout | null>;
  discardWorkout: () => void;

  // Status
  isLoading: boolean;
  error: string | null;
}

export const useWorkoutTracking = (): UseWorkoutTrackingReturn => {
  const {
    state,
    startWorkout: ctxStart,
    pauseWorkout: ctxPause,
    resumeWorkout: ctxResume,
    finishWorkout: ctxFinish,
    discardWorkout: ctxDiscard,
    updateMetrics,
    addLocationPoint,
    addHeartRateReading,
  } = useWorkoutContext();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentLocation, setCurrentLocation] = useState<LocationPoint | null>(
    null
  );
  const [respiratoryRate, setRespiratoryRate] = useState<number>(0);

  const lastLocationRef = useRef<LocationPoint | null>(null);
  const totalDistanceRef = useRef<number>(0);
  const sensorUnsubscribeRef = useRef<(() => void) | null>(null);

  // Handle sensor data updates
  const handleSensorData = useCallback(
    (data: SensorData) => {
      if (!state.session || state.session.isPaused) return;

      const timestamp = new Date().toLocaleTimeString();

      if (data.location) {
        setCurrentLocation(data.location);

        // Calculate distance increment
        if (lastLocationRef.current) {
          const distance = SensorService.calculateDistance(
            lastLocationRef.current,
            data.location
          );
          if (distance > 0 && distance < 100) {
            // Filter out GPS jumps > 100m
            totalDistanceRef.current += distance;

            // Calculate average pace (seconds per km) - total time / total distance
            const distanceKm = totalDistanceRef.current / 1000;
            const avgPace =
              distanceKm > 0
                ? state.session.metrics.duration / distanceKm
                : 0;

            // Calculate current/instantaneous pace based on speed
            // Speed is in m/s, convert to seconds per km: (1000 / speed)
            let currentPace = 0;
            if (data.location.speed && data.location.speed > 0.5) {
              // Minimum 0.5 m/s to avoid division issues when stationary
              currentPace = 1000 / data.location.speed;
            } else {
              // Fall back to avgPace if no speed data or stationary
              currentPace = avgPace;
            }

            // Calculate elevation change
            let elevationGain = state.session.metrics.elevation;
            let elevationLoss = state.session.metrics.elevationLoss;
            if (
              data.location.altitude &&
              lastLocationRef.current.altitude
            ) {
              const elevDiff =
                data.location.altitude - lastLocationRef.current.altitude;
              if (elevDiff > 0) elevationGain += elevDiff;
              else elevationLoss += Math.abs(elevDiff);
            }

            console.log(`[WorkoutTracking ${timestamp}] Distance: ${totalDistanceRef.current.toFixed(1)}m | Pace: ${Math.round(currentPace)}s/km | Elevation: +${elevationGain.toFixed(1)}m`);

            updateMetrics({
              distance: totalDistanceRef.current,
              pace: Math.round(currentPace),
              avgPace: Math.round(avgPace),
              elevation: elevationGain,
              elevationLoss: elevationLoss,
            });
          }
        }

        lastLocationRef.current = data.location;
        addLocationPoint(data.location);
      }

      if (data.heartRate) {
        const zone = SensorService.calculateHeartRateZone(data.heartRate);
        console.log(`[WorkoutTracking ${timestamp}] HeartRate: ${data.heartRate} bpm | Zone: ${zone}`);
        // Add to heart rate history for zone time tracking
        addHeartRateReading(data.heartRate, zone);
      }

      if (data.steps !== undefined) {
        console.log(`[WorkoutTracking ${timestamp}] Steps updated: ${data.steps}`);
        updateMetrics({ steps: data.steps });
      }

      if (data.cadence !== undefined) {
        console.log(`[WorkoutTracking ${timestamp}] Cadence updated: ${data.cadence} spm`);
        updateMetrics({ cadence: data.cadence });
      }

      if (data.respiratoryRate !== undefined) {
        console.log(`[WorkoutTracking ${timestamp}] RespRate updated: ${data.respiratoryRate} br/min`);
        setRespiratoryRate(data.respiratoryRate);
      }

      // Update calories - prefer HealthKit value if available
      if (data.calories !== undefined && data.calories > 0) {
        // Use HealthKit calories
        console.log(`[WorkoutTracking ${timestamp}] Calories (from health service): ${data.calories} kcal`);
        updateMetrics({ calories: data.calories });
      } else if (data.heartRate && state.session.metrics.duration > 0) {
        // Fall back to estimated calories based on heart rate
        const calories = SensorService.estimateCalories(
          state.session.metrics.duration / 60,
          data.heartRate
        );
        console.log(`[WorkoutTracking ${timestamp}] Calories (estimated): ${calories} kcal`);
        updateMetrics({ calories });
      }
    },
    [state.session, updateMetrics, addLocationPoint, addHeartRateReading]
  );

  // Start workout
  const startWorkout = useCallback(
    async (exerciseName: string, targets?: WorkoutTargets) => {
      setIsLoading(true);
      setError(null);

      try {
        const exercise = getExerciseByName(exerciseName);
        if (!exercise) {
          throw new Error(`Exercise "${exerciseName}" not found`);
        }

        // Reset tracking state
        totalDistanceRef.current = 0;
        lastLocationRef.current = null;

        // Start context workout
        ctxStart(exercise.id, exercise.name, exercise.category, targets);

        // Update recent exercises
        await LocalSetHelper.updateRecentExercises(exercise.id);

        // Start sensors if exercise supports location
        if (exercise.supportedMetrics.includes('location')) {
          await SensorService.startLocationTracking();
        }

        // Subscribe to sensor updates
        sensorUnsubscribeRef.current =
          SensorService.subscribe(handleSensorData);

        // Save active workout for recovery
        await LocalSetHelper.saveActiveWorkout({
          exerciseId: exercise.id,
          exerciseName: exercise.name,
          category: exercise.category,
          startTime: Date.now(),
          targets,
        });
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    },
    [ctxStart, handleSensorData]
  );

  // Pause workout
  const pauseWorkout = useCallback(() => {
    SensorService.pauseTracking();
    ctxPause();
    console.log('[WorkoutTracking] Workout PAUSED - sensors stopped counting');
  }, [ctxPause]);

  // Resume workout
  const resumeWorkout = useCallback(() => {
    SensorService.resumeTracking();
    ctxResume();
    console.log('[WorkoutTracking] Workout RESUMED - sensors active');
  }, [ctxResume]);

  // Finish workout
  const finishWorkout = useCallback(async (): Promise<CompletedWorkout | null> => {
    setIsLoading(true);

    try {
      // Stop sensors
      SensorService.stopLocationTracking();
      if (sensorUnsubscribeRef.current) {
        sensorUnsubscribeRef.current();
        sensorUnsubscribeRef.current = null;
      }

      // Get completed workout
      const completed = ctxFinish();

      if (completed) {
        // Save to local storage
        await LocalSetHelper.saveCompletedWorkout(completed);
        // Clear active workout
        await LocalSetHelper.clearActiveWorkout();
      }

      return completed;
    } catch (err: any) {
      setError(err.message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [ctxFinish]);

  // Discard workout
  const discardWorkout = useCallback(() => {
    SensorService.stopLocationTracking();
    if (sensorUnsubscribeRef.current) {
      sensorUnsubscribeRef.current();
      sensorUnsubscribeRef.current = null;
    }
    LocalSetHelper.clearActiveWorkout();
    ctxDiscard();
  }, [ctxDiscard]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (sensorUnsubscribeRef.current) {
        sensorUnsubscribeRef.current();
      }
    };
  }, []);

  // Check for active workout on mount (recovery)
  useEffect(() => {
    const checkActiveWorkout = async () => {
      const activeWorkout = LocalGetHelper.getActiveWorkout();
      if (activeWorkout) {
        console.log('Found active workout to recover:', activeWorkout);
      }
    };
    checkActiveWorkout();
  }, []);

  // Calculate time spent in each heart rate zone
  const heartRateZoneTimes = useMemo((): HeartRateZoneTime[] => {
    const history = state.session?.heartRateHistory || [];
    if (history.length === 0) {
      return [1, 2, 3, 4, 5].map(zone => ({
        zone,
        timeInSeconds: 0,
        percentage: 0,
      }));
    }

    // Count readings in each zone (each reading represents ~1 second interval)
    const zoneCounts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

    for (let i = 0; i < history.length; i++) {
      const zone = history[i].zone;
      if (zone >= 1 && zone <= 5) {
        // Calculate time between readings (or default to 1 second for first reading)
        let timeDelta = 1;
        if (i > 0) {
          timeDelta = Math.max(1, Math.round((history[i].timestamp - history[i - 1].timestamp) / 1000));
          // Cap at 10 seconds to handle gaps
          timeDelta = Math.min(timeDelta, 10);
        }
        zoneCounts[zone] += timeDelta;
      }
    }

    const totalTime = Object.values(zoneCounts).reduce((sum, t) => sum + t, 0);

    return [1, 2, 3, 4, 5].map(zone => ({
      zone,
      timeInSeconds: zoneCounts[zone],
      percentage: totalTime > 0 ? zoneCounts[zone] / totalTime : 0,
    }));
  }, [state.session?.heartRateHistory]);

  return {
    // State from context
    isActive: state.session?.status === 'active',
    isPaused: state.session?.isPaused ?? false,
    duration: state.session?.metrics.duration ?? 0,
    distance: state.session?.metrics.distance ?? 0,
    pace: state.session?.metrics.pace ?? 0,
    avgPace: state.session?.metrics.avgPace ?? 0,
    steps: state.session?.metrics.steps ?? 0,
    calories: state.session?.metrics.calories ?? 0,
    heartRate: state.session?.metrics.heartRate ?? 0,
    heartRateZone: state.session?.metrics.heartRateZone ?? 0,
    elevation: state.session?.metrics.elevation ?? 0,
    cadence: state.session?.metrics.cadence ?? 0,
    respiratoryRate,
    currentLocation,
    exerciseName: state.session?.exerciseName ?? null,
    heartRateZoneTimes,

    // Actions
    startWorkout,
    pauseWorkout,
    resumeWorkout,
    finishWorkout,
    discardWorkout,

    // Status
    isLoading,
    error,
  };
};

export default useWorkoutTracking;
