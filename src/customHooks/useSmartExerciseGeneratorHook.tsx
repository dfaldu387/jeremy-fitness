import { useState, useCallback } from 'react';
import LocalGetHelper from '../helper/LocalGetHelper';
import {
  EXERCISE_CATALOG,
  getExerciseById,
} from '../constants/exercises';
import {
  Exercise,
  ExerciseRecommendation,
  CompletedWorkout,
} from '../types/workout.types';
import moment from 'moment';

interface UseSmartExerciseGeneratorReturn {
  recommendations: ExerciseRecommendation[];
  loading: boolean;
  generateRecommendations: () => Promise<ExerciseRecommendation[]>;
  getNextWorkoutSuggestion: () => Exercise | null;
}

export const useSmartExerciseGenerator =
  (): UseSmartExerciseGeneratorReturn => {
    const [recommendations, setRecommendations] = useState<
      ExerciseRecommendation[]
    >([]);
    const [loading, setLoading] = useState(false);

    const generateRecommendations = useCallback(async (): Promise<
      ExerciseRecommendation[]
    > => {
      setLoading(true);

      try {
        // Get last 30 days of workouts
        const endDate = moment().format('YYYY-MM-DD');
        const startDate = moment().subtract(30, 'days').format('YYYY-MM-DD');
        const recentWorkouts = LocalGetHelper.getWorkoutsByDateRange(
          startDate,
          endDate
        );

        // Analyze workout patterns
        const categoryFrequency: Record<string, number> = {};
        const exerciseFrequency: Record<string, number> = {};
        const avgDurations: Record<string, number[]> = {};
        const lastWorkoutDate: Record<string, string> = {};

        recentWorkouts.forEach((workout: CompletedWorkout) => {
          categoryFrequency[workout.category] =
            (categoryFrequency[workout.category] || 0) + 1;
          exerciseFrequency[workout.exerciseId] =
            (exerciseFrequency[workout.exerciseId] || 0) + 1;

          if (!avgDurations[workout.exerciseId])
            avgDurations[workout.exerciseId] = [];
          avgDurations[workout.exerciseId].push(workout.duration);

          const workoutDate = moment(workout.createdAt).format('YYYY-MM-DD');
          if (
            !lastWorkoutDate[workout.exerciseId] ||
            workoutDate > lastWorkoutDate[workout.exerciseId]
          ) {
            lastWorkoutDate[workout.exerciseId] = workoutDate;
          }
        });

        // Generate recommendations
        const recs: ExerciseRecommendation[] = [];

        // 1. Top categories the user prefers
        const topCategories = Object.entries(categoryFrequency)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
          .map(([cat]) => cat);

        // 2. Exercises not done recently for variety
        const today = moment().format('YYYY-MM-DD');
        const notRecentlyDone = EXERCISE_CATALOG.filter(ex => {
          const lastDone = lastWorkoutDate[ex.id];
          return !lastDone || moment(today).diff(moment(lastDone), 'days') > 7;
        });

        // 3. Most frequent exercises (favorites)
        const frequentExercises = Object.entries(exerciseFrequency)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3);

        // Build recommendation list from favorites
        frequentExercises.forEach(([exId, freq]) => {
          const exercise = getExerciseById(exId);
          if (exercise) {
            const durations = avgDurations[exId] || [];
            const avgDuration =
              durations.length > 0
                ? Math.round(
                    durations.reduce((a, b) => a + b, 0) / durations.length
                  )
                : 1800; // 30 min default

            recs.push({
              exercise,
              reason: `You've done this ${freq} times recently`,
              suggestedDuration: avgDuration,
              suggestedIntensity: 'moderate',
              confidence: Math.min(freq / 10, 1),
            });
          }
        });

        // Add variety recommendations
        notRecentlyDone.slice(0, 2).forEach(exercise => {
          if (!recs.find(r => r.exercise.id === exercise.id)) {
            recs.push({
              exercise,
              reason: 'Try something different for variety',
              suggestedDuration: 1800,
              suggestedIntensity: 'low',
              confidence: 0.5,
            });
          }
        });

        // Add category-based recommendations
        topCategories.forEach(cat => {
          const catExercises = EXERCISE_CATALOG.filter(
            ex => ex.category === cat
          );
          const notInRecs = catExercises.find(
            ex => !recs.find(r => r.exercise.id === ex.id)
          );
          if (notInRecs) {
            recs.push({
              exercise: notInRecs,
              reason: `You enjoy ${cat} exercises`,
              suggestedDuration: 2400,
              suggestedIntensity: 'moderate',
              confidence: 0.7,
            });
          }
        });

        // If no history, recommend popular exercises
        if (recs.length === 0) {
          const defaultExercises = ['outdoor-run', 'walking', 'yoga'];
          defaultExercises.forEach(id => {
            const exercise = getExerciseById(id);
            if (exercise) {
              recs.push({
                exercise,
                reason: 'Popular exercise to get started',
                suggestedDuration: 1800,
                suggestedIntensity: 'low',
                confidence: 0.5,
              });
            }
          });
        }

        // Sort by confidence
        recs.sort((a, b) => b.confidence - a.confidence);

        setRecommendations(recs.slice(0, 5));
        return recs.slice(0, 5);
      } catch (error) {
        console.error('Error generating recommendations:', error);
        return [];
      } finally {
        setLoading(false);
      }
    }, []);

    const getNextWorkoutSuggestion = useCallback((): Exercise | null => {
      if (recommendations.length > 0) {
        return recommendations[0].exercise;
      }

      // Fallback: return a recent or default exercise
      const recentIds = LocalGetHelper.getRecentExercises();
      if (recentIds.length > 0) {
        const exercise = getExerciseById(recentIds[0]);
        return exercise || EXERCISE_CATALOG[0];
      }

      return EXERCISE_CATALOG[0];
    }, [recommendations]);

    return {
      recommendations,
      loading,
      generateRecommendations,
      getNextWorkoutSuggestion,
    };
  };

export default useSmartExerciseGenerator;
