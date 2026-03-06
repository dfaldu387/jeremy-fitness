import { Exercise, MetricType } from '../types/workout.types';

export const EXERCISE_CATALOG: Exercise[] = [
  {
    id: 'outdoor-run',
    name: 'Outdoor Run',
    category: 'Running',
    supportedMetrics: [
      'distance',
      'pace',
      'steps',
      'elevation',
      'location',
      'heartRate',
      'heartRateZone',
      'calories',
      'duration',
      'cadence',
    ],
    icon: 'OutdoorRun',
    gradientColors: ['#10B981', '#0D9488'],
  },
  {
    id: 'indoor-run',
    name: 'Indoor Run',
    category: 'Running',
    supportedMetrics: [
      'distance',
      'pace',
      'steps',
      'heartRate',
      'heartRateZone',
      'calories',
      'duration',
      'cadence',
    ],
    icon: 'OutdoorRun',
    gradientColors: ['#F97316', '#EA580C'],
  },
  {
    id: 'outdoor-cycle',
    name: 'Outdoor Cycle',
    category: 'Cycling',
    supportedMetrics: [
      'distance',
      'pace',
      'elevation',
      'location',
      'heartRate',
      'heartRateZone',
      'calories',
      'duration',
      'cadence',
    ],
    icon: 'OutdoorCycle',
    gradientColors: ['#3B82F6', '#1D4ED8'],
  },
  {
    id: 'indoor-cycle',
    name: 'Indoor Cycle',
    category: 'Cycling',
    supportedMetrics: [
      'distance',
      'pace',
      'heartRate',
      'heartRateZone',
      'calories',
      'duration',
      'cadence',
      'power',
    ],
    icon: 'OutdoorCycle',
    gradientColors: ['#8B5CF6', '#7C3AED'],
  },
  {
    id: 'walking',
    name: 'Walking',
    category: 'Walking',
    supportedMetrics: [
      'distance',
      'pace',
      'steps',
      'elevation',
      'location',
      'heartRate',
      'calories',
      'duration',
    ],
    icon: 'Walkingpeopel',
    gradientColors: ['#FFD13B', '#D4AB28'],
  },
  {
    id: 'hiking',
    name: 'Hiking',
    category: 'Walking',
    supportedMetrics: [
      'distance',
      'pace',
      'steps',
      'elevation',
      'location',
      'heartRate',
      'heartRateZone',
      'calories',
      'duration',
    ],
    icon: 'Walkingpeopel',
    gradientColors: ['#14B8A6', '#0D9488'],
  },
  {
    id: 'swimming',
    name: 'Swimming',
    category: 'Strength',
    supportedMetrics: ['distance', 'heartRate', 'heartRateZone', 'calories', 'duration'],
    icon: 'Swimming',
    gradientColors: ['#06B6D4', '#0891B2'],
  },
  {
    id: 'yoga',
    name: 'Yoga',
    category: 'Yoga',
    supportedMetrics: ['heartRate', 'respiratoryRate', 'calories', 'duration'],
    icon: 'Yoga',
    gradientColors: ['#EC4899', '#DB2777'],
  },
  {
    id: 'hiit',
    name: 'HIIT',
    category: 'HIIT',
    supportedMetrics: ['heartRate', 'heartRateZone', 'calories', 'duration', 'steps'],
    icon: 'HIIT',
    gradientColors: ['#EF4444', '#DC2626'],
  },
  {
    id: 'resistance',
    name: 'Resistance Training',
    category: 'Resistance',
    supportedMetrics: ['heartRate', 'calories', 'duration'],
    icon: 'Resistance',
    gradientColors: ['#6366F1', '#4F46E5'],
  },
  {
    id: 'inteli-rope',
    name: 'Inteli-Rope',
    category: 'Rope',
    supportedMetrics: [
      'steps',
      'heartRate',
      'heartRateZone',
      'calories',
      'duration',
      'cadence',
    ],
    icon: 'InteliRope',
    gradientColors: ['#B5621A', '#FF9D2C'],
  },
  {
    id: 'mobility',
    name: 'Mobility / Stretching',
    category: 'Mobility',
    supportedMetrics: ['duration', 'heartRate'],
    icon: 'Mobility',
    gradientColors: ['#06B6D4', '#0891B2'],
  },
];

export const getExerciseById = (id: string): Exercise | undefined =>
  EXERCISE_CATALOG.find(e => e.id === id);

export const getExercisesByCategory = (category: string): Exercise[] =>
  EXERCISE_CATALOG.filter(e => e.category === category);

export const getExerciseByName = (name: string): Exercise | undefined =>
  EXERCISE_CATALOG.find(
    e => e.name.toLowerCase() === name.toLowerCase()
  );

export const getExercisesWithMetric = (metric: MetricType): Exercise[] =>
  EXERCISE_CATALOG.filter(e => e.supportedMetrics.includes(metric));
