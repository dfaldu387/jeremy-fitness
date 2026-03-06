import { useState, useCallback, useEffect } from 'react';
import LocalGetHelper from '../helper/LocalGetHelper';
import LocalSetHelper from '../helper/LocalSetHelper';
import { CompletedWorkout } from '../types/workout.types';
import moment from 'moment';

interface WorkoutStats {
  totalWorkouts: number;
  totalDuration: number;
  totalDistance: number;
  totalCalories: number;
  avgDuration: number;
  avgDistance: number;
  exerciseBreakdown: Record<string, number>;
  streakDays: number;
}

interface UseWorkoutHistoryReturn {
  workouts: CompletedWorkout[];
  loading: boolean;
  error: string | null;
  fetchWorkoutsByDate: (date: string) => Promise<CompletedWorkout[]>;
  fetchWorkoutsByDateRange: (
    startDate: string,
    endDate: string
  ) => Promise<CompletedWorkout[]>;
  fetchRecentWorkouts: (days?: number) => Promise<CompletedWorkout[]>;
  deleteWorkout: (workoutId: string, date: string) => Promise<void>;
  getWorkoutStats: (startDate: string, endDate: string) => WorkoutStats;
  refreshHistory: () => void;
}

export const useWorkoutHistory = (): UseWorkoutHistoryReturn => {
  const [workouts, setWorkouts] = useState<CompletedWorkout[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchWorkoutsByDate = useCallback(
    async (date: string): Promise<CompletedWorkout[]> => {
      setLoading(true);
      setError(null);
      try {
        const data = LocalGetHelper.getWorkoutsByDate(date);
        setWorkouts(data);
        return data;
      } catch (err: any) {
        setError(err.message);
        return [];
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const fetchWorkoutsByDateRange = useCallback(
    async (startDate: string, endDate: string): Promise<CompletedWorkout[]> => {
      setLoading(true);
      setError(null);
      try {
        const data = LocalGetHelper.getWorkoutsByDateRange(startDate, endDate);
        // Sort by date descending
        data.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setWorkouts(data);
        return data;
      } catch (err: any) {
        setError(err.message);
        return [];
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const fetchRecentWorkouts = useCallback(
    async (days: number = 7): Promise<CompletedWorkout[]> => {
      const endDate = moment().format('YYYY-MM-DD');
      const startDate = moment().subtract(days, 'days').format('YYYY-MM-DD');
      return fetchWorkoutsByDateRange(startDate, endDate);
    },
    [fetchWorkoutsByDateRange]
  );

  const deleteWorkout = useCallback(
    async (workoutId: string, date: string): Promise<void> => {
      setLoading(true);
      setError(null);
      try {
        await LocalSetHelper.deleteWorkout(workoutId, date);
        setWorkouts(prev => prev.filter(w => w.id !== workoutId));
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const getWorkoutStats = useCallback(
    (startDate: string, endDate: string): WorkoutStats => {
      const rangeWorkouts = LocalGetHelper.getWorkoutsByDateRange(
        startDate,
        endDate
      );

      const stats: WorkoutStats = {
        totalWorkouts: rangeWorkouts.length,
        totalDuration: 0,
        totalDistance: 0,
        totalCalories: 0,
        avgDuration: 0,
        avgDistance: 0,
        exerciseBreakdown: {},
        streakDays: 0,
      };

      rangeWorkouts.forEach((w: CompletedWorkout) => {
        stats.totalDuration += w.duration;
        stats.totalDistance += w.metrics.distance;
        stats.totalCalories += w.metrics.calories;
        stats.exerciseBreakdown[w.category] =
          (stats.exerciseBreakdown[w.category] || 0) + 1;
      });

      if (rangeWorkouts.length > 0) {
        stats.avgDuration = stats.totalDuration / rangeWorkouts.length;
        stats.avgDistance = stats.totalDistance / rangeWorkouts.length;
      }

      // Calculate streak
      const workoutDates = new Set(
        rangeWorkouts.map((w: CompletedWorkout) =>
          moment(w.createdAt).format('YYYY-MM-DD')
        )
      );
      let streak = 0;
      let currentDate = moment();
      while (workoutDates.has(currentDate.format('YYYY-MM-DD'))) {
        streak++;
        currentDate.subtract(1, 'day');
      }
      stats.streakDays = streak;

      return stats;
    },
    []
  );

  const refreshHistory = useCallback(() => {
    fetchRecentWorkouts(30);
  }, [fetchRecentWorkouts]);

  // Initial load
  useEffect(() => {
    fetchRecentWorkouts(7);
  }, [fetchRecentWorkouts]);

  return {
    workouts,
    loading,
    error,
    fetchWorkoutsByDate,
    fetchWorkoutsByDateRange,
    fetchRecentWorkouts,
    deleteWorkout,
    getWorkoutStats,
    refreshHistory,
  };
};

export default useWorkoutHistory;
