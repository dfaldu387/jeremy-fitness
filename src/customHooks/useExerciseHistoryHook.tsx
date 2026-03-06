import { useState } from "react";
import HttpUtility from "../utils";
import ENDPOINTS from "../utils/endpoints";
import { BASE_URL } from "../../config";

export interface ExerciseHistoryItem {
    id: number;
    user_id: number;
    exercise_type: string;
    exercise_name: string;
    duration_minutes: number | null;
    calories: number | null;
    distance_km: number | null;
    pace_per_km: string | null;
    avg_speed_kmh: number | null;
    total_exercises: number | null;
    total_load_kg: number | null;
    total_poses: number | null;
    intensity: string | null;
    steps: number | null;
    exercise_date: string;
    created_date: string;
    updated_date: string;
}

export interface DisplayStat {
    label: string;
    value: string;
    key: string;
}

export interface ExerciseDetailItem extends ExerciseHistoryItem {
    display_name: string;
    display_stats: DisplayStat[];
    show_map: boolean;
    map_thumbnail: string | null;
    route_coordinates: { latitude: number; longitude: number }[] | null;
}

export interface ExerciseDetailSection {
    title: string;
    data: ExerciseDetailItem[];
}

type IconType = 'run' | 'dumbbell' | 'cycle' | 'yoga' | 'mobility' | 'outdorrun' | 'outdorruncycle' | 'walking';

interface MappedHistoryItem {
    id: string;
    name: string;
    subtitle: string;
    gradientColors: string[];
    icon: IconType;
    raw: ExerciseHistoryItem;
}

const EXERCISE_TYPE_CONFIG: Record<string, { icon: IconType; gradientColors: string[] }> = {
    outdoor_run: { icon: 'outdorrun', gradientColors: ['#10B981', '#0D9488'] },
    outdoor_cycle: { icon: 'outdorruncycle', gradientColors: ['#06B6D4', '#0891B2'] },
    outdoor_cycling: { icon: 'outdorruncycle', gradientColors: ['#06B6D4', '#0891B2'] },
    walking: { icon: 'walking', gradientColors: ['#FFD13B', '#D4AB28'] },
    inteli_rope: { icon: 'run', gradientColors: ['#B5621A', '#FF9D2C'] },
    resistance: { icon: 'dumbbell', gradientColors: ['rgba(31, 41, 55, 0.80)', 'rgba(255, 0, 41, 0.80)'] },
    resistance_training: { icon: 'dumbbell', gradientColors: ['rgba(31, 41, 55, 0.80)', 'rgba(255, 0, 41, 0.80)'] },
    hiit: { icon: 'cycle', gradientColors: ['rgba(31, 41, 55, 0.80)', 'rgba(255, 0, 41, 0.80)'] },
    hiit_workout: { icon: 'cycle', gradientColors: ['rgba(31, 41, 55, 0.80)', 'rgba(255, 0, 41, 0.80)'] },
    yoga: { icon: 'yoga', gradientColors: ['rgba(31, 41, 55, 0.80)', 'rgba(255, 0, 41, 0.80)'] },
    yoga_flow: { icon: 'yoga', gradientColors: ['rgba(31, 41, 55, 0.80)', 'rgba(255, 0, 41, 0.80)'] },
    mobility: { icon: 'mobility', gradientColors: ['rgba(31, 41, 55, 0.80)', 'rgba(255, 0, 41, 0.80)'] },
    mobility_stretching: { icon: 'mobility', gradientColors: ['rgba(31, 41, 55, 0.80)', 'rgba(255, 0, 41, 0.80)'] },
};

const formatExerciseSubtitle = (exerciseDate: string, durationMinutes: number | null): string => {
    const date = new Date(exerciseDate);
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const formattedHours = hours % 12 || 12;
    const formattedMinutes = minutes.toString().padStart(2, '0');
    const timeStr = `${formattedHours}:${formattedMinutes} ${ampm}`;

    if (durationMinutes != null) {
        if (durationMinutes >= 60) {
            const hrs = Math.floor(durationMinutes / 60);
            const mins = durationMinutes % 60;
            return mins > 0 ? `${timeStr} \u2022 ${hrs}h ${mins}min` : `${timeStr} \u2022 ${hrs}h`;
        }
        return `${timeStr} \u2022 ${durationMinutes} min`;
    }

    return timeStr;
};

const mapExerciseToHistoryItem = (exercise: ExerciseHistoryItem): MappedHistoryItem => {
    const config = EXERCISE_TYPE_CONFIG[exercise.exercise_type] || {
        icon: 'mobility' as IconType,
        gradientColors: ['rgba(31, 41, 55, 0.80)', 'rgba(255, 0, 41, 0.80)'],
    };

    return {
        id: String(exercise.id),
        name: exercise.exercise_name,
        subtitle: formatExerciseSubtitle(exercise.exercise_date, exercise.duration_minutes),
        gradientColors: config.gradientColors,
        icon: config.icon,
        raw: exercise,
    };
};

export const useExerciseHistory = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<MappedHistoryItem[]>([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    const fetchExerciseHistory = (pageNum: number = 1, limit: number = 10) => {
        setLoading(true);
        setError(null);

        return HttpUtility.getRequest(
            BASE_URL + ENDPOINTS.EXERCISE_HISTORY_API.EXERCISE_HISTORY + `?page=${pageNum}&limit=${limit}`
        )
            .then((response: any) => {
                if (response?.status && response?.data?.exercises) {
                    const mapped = response.data.exercises.map(mapExerciseToHistoryItem);
                    if (pageNum === 1) {
                        setData(mapped);
                    } else {
                        setData(prev => {
                            const existingIds = new Set(prev.map(d => d.id));
                            const newItems = mapped.filter((d: MappedHistoryItem) => !existingIds.has(d.id));
                            return [...prev, ...newItems];
                        });
                    }
                    setPage(pageNum);
                    const pagination = response?.data?.pagination;
                    setHasMore(pagination ? pagination.currentPage < pagination.totalPages : false);
                    return mapped;
                }
                if (pageNum === 1) setData([]);
                setHasMore(false);
                return [];
            })
            .catch((err: any) => {
                setError(err?.message || "Something went wrong");
                throw err;
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const loadMore = () => {
        if (!loading && hasMore) {
            return fetchExerciseHistory(page + 1);
        }
    };

    return { fetchExerciseHistory, loadMore, loading, error, data, hasMore };
};

const mergeSections = (
    existing: ExerciseDetailSection[],
    incoming: ExerciseDetailSection[]
): ExerciseDetailSection[] => {
    const merged = [...existing];
    for (const incomingSection of incoming) {
        const existingIndex = merged.findIndex(s => s.title === incomingSection.title);
        if (existingIndex >= 0) {
            const existingIds = new Set(merged[existingIndex].data.map(d => d.id));
            const newItems = incomingSection.data.filter(d => !existingIds.has(d.id));
            merged[existingIndex] = {
                ...merged[existingIndex],
                data: [...merged[existingIndex].data, ...newItems],
            };
        } else {
            merged.push(incomingSection);
        }
    }
    return merged;
};

export const useExerciseHistoryDetail = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [sections, setSections] = useState<ExerciseDetailSection[]>([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    const fetchExerciseHistoryDetail = (pageNum: number = 1, limit: number = 10) => {
        setLoading(true);
        setError(null);

        return HttpUtility.getRequest(
            BASE_URL + ENDPOINTS.EXERCISE_HISTORY_API.EXERCISE_HISTORY_DETAILES + `?page=${pageNum}&limit=${limit}`
        )
            .then((response: any) => {
                if (response?.status && response?.data?.sections) {
                    const newSections: ExerciseDetailSection[] = response.data.sections;
                    if (pageNum === 1) {
                        setSections(newSections);
                    } else {
                        setSections(prev => mergeSections(prev, newSections));
                    }
                    setPage(pageNum);
                    const hasData = newSections.some((s: ExerciseDetailSection) => s.data.length > 0);
                    setHasMore(hasData);
                    return newSections;
                }
                if (pageNum === 1) setSections([]);
                setHasMore(false);
                return [];
            })
            .catch((err: any) => {
                setError(err?.message || "Something went wrong");
                throw err;
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const loadMore = () => {
        if (!loading && hasMore) {
            return fetchExerciseHistoryDetail(page + 1);
        }
    };

    return { fetchExerciseHistoryDetail, loadMore, loading, error, sections, hasMore };
};

export interface ExerciseType {
    value: string;
    label: string;
    icon: string;
    color: string;
    fields: string[];
}

export interface FilterCategory {
    value: string;
    label: string;
}

export interface ActivityType {
    id: number;
    name: string;
    icon: string;
    color: string;
}

export const useActivityTypes = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [activityTypes, setActivityTypes] = useState<ActivityType[]>([]);
    const [exerciseTypes, setExerciseTypes] = useState<ExerciseType[]>([]);
    const [filterCategories, setFilterCategories] = useState<FilterCategory[]>([]);

    const fetchActivityTypes = () => {
        setLoading(true);
        setError(null);

        return HttpUtility.getRequest(
            BASE_URL + ENDPOINTS.EXERCISE_HISTORY_API.EXERCISE_HISTORY_TYPES
        )
            .then((response: any) => {
                if (response?.status && response?.data?.exercise_types) {
                    const types: ExerciseType[] = response.data.exercise_types;
                    setExerciseTypes(types);
                    // Also map to legacy ActivityType format for backward compatibility
                    const mapped: ActivityType[] = types.map((t, i) => ({
                        id: i + 1,
                        name: t.label,
                        icon: t.icon,
                        color: t.color,
                    }));
                    setActivityTypes(mapped);
                    if (response.data.filter_categories) {
                        setFilterCategories(response.data.filter_categories);
                    }
                    return types;
                }
                setExerciseTypes([]);
                setActivityTypes([]);
                return [];
            })
            .catch((err: any) => {
                setError(err?.message || "Something went wrong");
                throw err;
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return { fetchActivityTypes, loading, error, activityTypes, exerciseTypes, filterCategories };
};

export interface RecentActivity {
    exercise_type: string;
    display_name: string;
    last_exercise_date: string;
    gradientColors: string[];
}

export const useRecentActivities = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [activities, setActivities] = useState<RecentActivity[]>([]);

    const fetchRecentActivities = () => {
        setLoading(true);
        setError(null);

        return HttpUtility.getRequest(
            BASE_URL + ENDPOINTS.EXERCISE_HISTORY_API.EXERCISE_HISTORY + '?page=1&limit=3'
        )
            .then((response: any) => {
                if (response?.status && response?.data?.exercises && response.data.exercises.length > 0) {
                    // Deduplicate by exercise_type — show unique recent exercise types only
                    const seen = new Set<string>();
                    const unique: any[] = [];
                    for (const ex of response.data.exercises) {
                        if (!seen.has(ex.exercise_type)) {
                            seen.add(ex.exercise_type);
                            unique.push(ex);
                        }
                        if (unique.length >= 3) break;
                    }

                    const mapped = unique.map((exercise: any) => {
                        const config = EXERCISE_TYPE_CONFIG[exercise.exercise_type] || {
                            gradientColors: ['rgba(31, 41, 55, 0.80)', 'rgba(255, 0, 41, 0.80)'],
                        };
                        return {
                            exercise_type: exercise.exercise_type,
                            display_name: exercise.exercise_name || exercise.display_name,
                            last_exercise_date: exercise.exercise_date,
                            gradientColors: config.gradientColors,
                        };
                    });
                    setActivities(mapped);
                    return mapped;
                }
                setActivities([]);
                return [];
            })
            .catch((err: any) => {
                setError(err?.message || "Something went wrong");
                throw err;
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return { fetchRecentActivities, loading, error, activities };
};

// ─── Create a new exercise record ───
export const useCreateExercise = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const createExercise = (payload: {
        exercise_type: string;
        exercise_name: string;
        duration_minutes: number;
        exercise_date: string;
        status?: string;
        target_time_minutes?: number;
        target_distance_km?: number;
        target_calories?: number;
        target_hr_zone?: number;
        intensity?: string;
        [key: string]: any;
    }) => {
        setLoading(true);
        setError(null);

        return HttpUtility.postRequest(
            BASE_URL + ENDPOINTS.EXERCISE_HISTORY_API.EXERCISE_HISTORY_CREATE,
            payload
        )
            .then((response: any) => {
                if (response?.status && response?.data?.exercise) {
                    return response.data.exercise;
                }
                throw new Error(response?.message || "Failed to create exercise");
            })
            .catch((err: any) => {
                const msg = err?.message || "Something went wrong";
                setError(msg);
                throw err;
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return { createExercise, loading, error };
};

// ─── Update an existing exercise record ───
export const useUpdateExercise = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const updateExercise = (id: number | string, payload: Record<string, any>) => {
        setLoading(true);
        setError(null);

        return HttpUtility.putRequest(
            BASE_URL + ENDPOINTS.EXERCISE_HISTORY_API.EXERCISE_HISTORY_UPDATE + `/${id}`,
            payload
        )
            .then((response: any) => {
                if (response?.status && response?.data?.exercise) {
                    return response.data.exercise;
                }
                throw new Error(response?.message || "Failed to update exercise");
            })
            .catch((err: any) => {
                setError(err?.message || "Something went wrong");
                throw err;
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return { updateExercise, loading, error };
};

// ─── Get full exercise detail by ID ───
export const useExerciseDetail = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [detail, setDetail] = useState<any>(null);

    const fetchExerciseDetail = (id: number | string) => {
        setLoading(true);
        setError(null);

        return HttpUtility.getRequest(
            BASE_URL + ENDPOINTS.EXERCISE_HISTORY_API.EXERCISE_HISTORY_DETAIL + `/${id}`
        )
            .then((response: any) => {
                if (response?.status && response?.data?.exercise) {
                    setDetail(response.data.exercise);
                    return response.data.exercise;
                }
                throw new Error(response?.message || "Exercise not found");
            })
            .catch((err: any) => {
                setError(err?.message || "Something went wrong");
                throw err;
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return { fetchExerciseDetail, loading, error, detail };
};

export const useDeleteExerciseHistory = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<any>(null);

    const deleteExerciseHistory = (id: string | number) => {
        setLoading(true);
        setError(null);

        return HttpUtility.deleteRequest(
            BASE_URL + ENDPOINTS.EXERCISE_HISTORY_API.EXERCISE_HISTORY_DELETE + `/${id}`
        )
            .then((response: any) => {
                setData(response);
                return response;
            })
            .catch((err: any) => {
                setError(err?.message || "Something went wrong");
                throw err;
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return { deleteExerciseHistory, loading, error, data };
};
