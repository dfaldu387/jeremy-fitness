import {
  WorkoutSession,
  CompletedWorkout,
  LiveMetrics,
  LocationPoint,
  HeartRateReading,
} from '../../types/workout.types';
import { WorkoutActionTypes } from './WorkoutActionTypes';

export interface WorkoutState {
  session: WorkoutSession | null;
  lastCompletedWorkout: CompletedWorkout | null;
  isLoading: boolean;
  error: string | null;
}

export const initialWorkoutState: WorkoutState = {
  session: null,
  lastCompletedWorkout: null,
  isLoading: false,
  error: null,
};

export type WorkoutAction =
  | { type: WorkoutActionTypes.START_WORKOUT; payload: WorkoutSession }
  | { type: WorkoutActionTypes.PAUSE_WORKOUT }
  | { type: WorkoutActionTypes.RESUME_WORKOUT }
  | { type: WorkoutActionTypes.FINISH_WORKOUT; payload: CompletedWorkout }
  | { type: WorkoutActionTypes.DISCARD_WORKOUT }
  | { type: WorkoutActionTypes.UPDATE_METRICS; payload: Partial<LiveMetrics> }
  | { type: WorkoutActionTypes.ADD_LOCATION_POINT; payload: LocationPoint }
  | { type: WorkoutActionTypes.ADD_HEART_RATE_READING; payload: HeartRateReading }
  | { type: WorkoutActionTypes.TICK_TIMER }
  | { type: WorkoutActionTypes.SET_ERROR; payload: string }
  | { type: WorkoutActionTypes.CLEAR_ERROR };

export const WorkoutReducer = (
  state: WorkoutState,
  action: WorkoutAction
): WorkoutState => {
  switch (action.type) {
    case WorkoutActionTypes.START_WORKOUT:
      return {
        ...state,
        session: action.payload,
        error: null,
      };

    case WorkoutActionTypes.PAUSE_WORKOUT:
      if (!state.session) return state;
      return {
        ...state,
        session: {
          ...state.session,
          status: 'paused',
          isPaused: true,
          pausedAt: Date.now(),
        },
      };

    case WorkoutActionTypes.RESUME_WORKOUT:
      if (!state.session || !state.session.pausedAt) return state;
      const pauseDuration = Date.now() - state.session.pausedAt;
      return {
        ...state,
        session: {
          ...state.session,
          status: 'active',
          isPaused: false,
          pausedAt: undefined,
          totalPauseDuration: state.session.totalPauseDuration + pauseDuration,
        },
      };

    case WorkoutActionTypes.FINISH_WORKOUT:
      return {
        ...state,
        session: null,
        lastCompletedWorkout: action.payload,
      };

    case WorkoutActionTypes.DISCARD_WORKOUT:
      return {
        ...state,
        session: null,
      };

    case WorkoutActionTypes.UPDATE_METRICS:
      if (!state.session) return state;
      return {
        ...state,
        session: {
          ...state.session,
          metrics: {
            ...state.session.metrics,
            ...action.payload,
          },
        },
      };

    case WorkoutActionTypes.ADD_LOCATION_POINT:
      if (!state.session) return state;
      return {
        ...state,
        session: {
          ...state.session,
          locationHistory: [...state.session.locationHistory, action.payload],
        },
      };

    case WorkoutActionTypes.ADD_HEART_RATE_READING:
      if (!state.session) return state;
      const newHistory = [...state.session.heartRateHistory, action.payload];
      const avgHR =
        newHistory.reduce((sum, r) => sum + r.bpm, 0) / newHistory.length;
      const maxHR = Math.max(...newHistory.map(r => r.bpm));
      return {
        ...state,
        session: {
          ...state.session,
          heartRateHistory: newHistory,
          metrics: {
            ...state.session.metrics,
            heartRate: action.payload.bpm,
            heartRateZone: action.payload.zone,
            avgHeartRate: Math.round(avgHR),
            maxHeartRate: maxHR,
          },
        },
      };

    case WorkoutActionTypes.TICK_TIMER:
      if (!state.session || state.session.isPaused) return state;
      return {
        ...state,
        session: {
          ...state.session,
          metrics: {
            ...state.session.metrics,
            duration: state.session.metrics.duration + 1,
          },
        },
      };

    case WorkoutActionTypes.SET_ERROR:
      return { ...state, error: action.payload, isLoading: false };

    case WorkoutActionTypes.CLEAR_ERROR:
      return { ...state, error: null };

    default:
      return state;
  }
};
