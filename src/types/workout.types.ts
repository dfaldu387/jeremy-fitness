// Workout Tracking Type Definitions

export type ExerciseCategory =
  | 'Running'
  | 'Walking'
  | 'Cycling'
  | 'Strength'
  | 'Yoga'
  | 'HIIT'
  | 'Mobility'
  | 'Resistance'
  | 'Rope';

export type MetricType =
  | 'distance'
  | 'pace'
  | 'steps'
  | 'elevation'
  | 'location'
  | 'heartRate'
  | 'heartRateZone'
  | 'respiratoryRate'
  | 'calories'
  | 'duration'
  | 'cadence'
  | 'power';

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  supportedMetrics: MetricType[];
  icon: string;
  gradientColors: [string, string];
}

export interface LocationPoint {
  latitude: number;
  longitude: number;
  altitude?: number;
  timestamp: number;
  accuracy?: number;
  speed?: number;
}

export interface HeartRateReading {
  bpm: number;
  timestamp: number;
  zone: number;
}

export interface WorkoutTargets {
  duration?: number;
  distance?: number;
  calories?: number;
  heartRateZone?: number;
}

export interface LiveMetrics {
  duration: number;
  distance: number;
  pace: number;
  avgPace: number;
  steps: number;
  cadence: number;
  calories: number;
  elevation: number;
  elevationLoss: number;
  heartRate: number;
  avgHeartRate: number;
  maxHeartRate: number;
  heartRateZone: number;
  respiratoryRate?: number;
  power?: number;
}

export interface WorkoutSession {
  id: string;
  exerciseId: string;
  exerciseName: string;
  category: ExerciseCategory;
  startTime: number;
  endTime?: number;
  status: 'idle' | 'active' | 'paused' | 'completed';
  isPaused: boolean;
  pausedAt?: number;
  totalPauseDuration: number;
  metrics: LiveMetrics;
  locationHistory: LocationPoint[];
  heartRateHistory: HeartRateReading[];
  targets?: WorkoutTargets;
}

export interface WorkoutSummaryMetrics {
  distance: number;
  avgPace: number;
  bestPace?: number;
  steps: number;
  calories: number;
  elevationGain: number;
  elevationLoss: number;
  avgHeartRate?: number;
  maxHeartRate?: number;
  heartRateZones?: HeartRateZoneSummary[];
  avgCadence?: number;
  avgPower?: number;
}

export interface HeartRateZoneSummary {
  zone: number;
  name: string;
  minBpm: number;
  maxBpm: number;
  duration: number;
  percentage: number;
}

export interface CompletedWorkout {
  id: string;
  exerciseId: string;
  exerciseName: string;
  category: ExerciseCategory;
  startTime: number;
  endTime: number;
  duration: number;
  metrics: WorkoutSummaryMetrics;
  route?: LocationPoint[];
  heartRateData?: HeartRateReading[];
  notes?: string;
  rpe?: number;
  syncedToHealth?: boolean;
  createdAt: string;
}

export interface ExercisePreference {
  category: ExerciseCategory;
  frequency: number;
  preferredTime: 'morning' | 'afternoon' | 'evening';
  avgDuration: number;
}

export interface ExerciseRecommendation {
  exercise: Exercise;
  reason: string;
  suggestedDuration: number;
  suggestedIntensity: 'low' | 'moderate' | 'high';
  confidence: number;
}
