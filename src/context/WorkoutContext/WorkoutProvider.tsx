import React, {
  createContext,
  useContext,
  useReducer,
  ReactNode,
  useEffect,
  useRef,
} from 'react';
import {
  WorkoutSession,
  LiveMetrics,
  LocationPoint,
  WorkoutTargets,
  CompletedWorkout,
  ExerciseCategory,
} from '../../types/workout.types';
import {
  WorkoutReducer,
  WorkoutAction,
  initialWorkoutState,
  WorkoutState,
} from './WorkoutReducer';
import { WorkoutActionTypes } from './WorkoutActionTypes';

// Generate a simple unique ID
const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

interface WorkoutContextValue {
  state: WorkoutState;
  dispatch: React.Dispatch<WorkoutAction>;
  startWorkout: (
    exerciseId: string,
    exerciseName: string,
    category: ExerciseCategory,
    targets?: WorkoutTargets
  ) => void;
  pauseWorkout: () => void;
  resumeWorkout: () => void;
  finishWorkout: () => CompletedWorkout | null;
  discardWorkout: () => void;
  updateMetrics: (metrics: Partial<LiveMetrics>) => void;
  addLocationPoint: (point: LocationPoint) => void;
  addHeartRateReading: (bpm: number, zone: number) => void;
}

const WorkoutContext = createContext<WorkoutContextValue | null>(null);

export const useWorkoutContext = () => {
  const context = useContext(WorkoutContext);
  if (!context) {
    throw new Error('useWorkoutContext must be used within WorkoutProvider');
  }
  return context;
};

interface Props {
  children: ReactNode;
}

export const WorkoutProvider: React.FC<Props> = ({ children }) => {
  const [state, dispatch] = useReducer(WorkoutReducer, initialWorkoutState);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Timer effect for duration tracking
  useEffect(() => {
    if (state.session?.status === 'active' && !state.session.isPaused) {
      timerRef.current = setInterval(() => {
        dispatch({ type: WorkoutActionTypes.TICK_TIMER });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [state.session?.status, state.session?.isPaused]);

  const startWorkout = (
    exerciseId: string,
    exerciseName: string,
    category: ExerciseCategory,
    targets?: WorkoutTargets
  ) => {
    const session: WorkoutSession = {
      id: generateId(),
      exerciseId,
      exerciseName,
      category,
      startTime: Date.now(),
      status: 'active',
      isPaused: false,
      totalPauseDuration: 0,
      metrics: {
        duration: 0,
        distance: 0,
        pace: 0,
        avgPace: 0,
        steps: 0,
        cadence: 0,
        calories: 0,
        elevation: 0,
        elevationLoss: 0,
        heartRate: 0,
        avgHeartRate: 0,
        maxHeartRate: 0,
        heartRateZone: 0,
      },
      locationHistory: [],
      heartRateHistory: [],
      targets,
    };
    dispatch({ type: WorkoutActionTypes.START_WORKOUT, payload: session });
  };

  const pauseWorkout = () => {
    dispatch({ type: WorkoutActionTypes.PAUSE_WORKOUT });
  };

  const resumeWorkout = () => {
    dispatch({ type: WorkoutActionTypes.RESUME_WORKOUT });
  };

  const finishWorkout = (): CompletedWorkout | null => {
    if (!state.session) return null;

    const completed: CompletedWorkout = {
      id: state.session.id,
      exerciseId: state.session.exerciseId,
      exerciseName: state.session.exerciseName,
      category: state.session.category,
      startTime: state.session.startTime,
      endTime: Date.now(),
      duration: state.session.metrics.duration,
      metrics: {
        distance: state.session.metrics.distance,
        avgPace: state.session.metrics.avgPace,
        steps: state.session.metrics.steps,
        calories: state.session.metrics.calories,
        elevationGain: state.session.metrics.elevation,
        elevationLoss: state.session.metrics.elevationLoss,
        avgHeartRate: state.session.metrics.avgHeartRate,
        maxHeartRate: state.session.metrics.maxHeartRate,
        avgCadence: state.session.metrics.cadence,
      },
      route: state.session.locationHistory,
      heartRateData: state.session.heartRateHistory,
      createdAt: new Date().toISOString(),
    };

    dispatch({ type: WorkoutActionTypes.FINISH_WORKOUT, payload: completed });
    return completed;
  };

  const discardWorkout = () => {
    dispatch({ type: WorkoutActionTypes.DISCARD_WORKOUT });
  };

  const updateMetrics = (metrics: Partial<LiveMetrics>) => {
    dispatch({ type: WorkoutActionTypes.UPDATE_METRICS, payload: metrics });
  };

  const addLocationPoint = (point: LocationPoint) => {
    dispatch({ type: WorkoutActionTypes.ADD_LOCATION_POINT, payload: point });
  };

  const addHeartRateReading = (bpm: number, zone: number) => {
    dispatch({
      type: WorkoutActionTypes.ADD_HEART_RATE_READING,
      payload: { bpm, timestamp: Date.now(), zone },
    });
  };

  return (
    <WorkoutContext.Provider
      value={{
        state,
        dispatch,
        startWorkout,
        pauseWorkout,
        resumeWorkout,
        finishWorkout,
        discardWorkout,
        updateMetrics,
        addLocationPoint,
        addHeartRateReading,
      }}>
      {children}
    </WorkoutContext.Provider>
  );
};
