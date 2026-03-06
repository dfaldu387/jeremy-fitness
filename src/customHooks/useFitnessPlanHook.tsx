import { useState } from "react";
import HttpUtility from "../utils";
import ENDPOINTS from "../utils/endpoints";
import { BASE_URL } from "../../config";

export interface FitnessPlanPayload {
    restrictions: string[];
    injuries_and_pain_areas: string[];
    training_preferences: string[];
    fitness_goals: string[];
    training_experience: string[];
    available_equipment: string[];
    time_availability: string[];
    recovery_and_lifestyle: string[];
}

export const useGenerateFitnessPlan = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<any>(null);

    const generateFitnessPlan = (payload: FitnessPlanPayload) => {
        setLoading(true);
        setError(null);

        return HttpUtility.postRequest(
            BASE_URL + ENDPOINTS.FITNESS_PLAN_ACTIVITY.TRAINING_PLAN_CREATE_API,
            payload,
            true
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

    return { generateFitnessPlan, loading, error, data };
};

export interface FitnessPlanDetail {
    id: number;
    user_id: number;
    status: string;
    fitness_plan_overview: {
        emphasizes: string[];
        avoids: string[];
    };
    goal: string;
    weekly_training_targets: {
        target_days_per_week: string;
        breakdown: { category: string; frequency: string }[];
        daily_steps: string;
        summary: string;
    };
    training_intensity_volume: {
        recommended_training_load: { type: string; detail: string }[];
        sets_per_muscle_group_per_week: string;
        rest_between_sets: string;
        summary: string;
    };
    weekly_calorie_burn: {
        estimated_weekly_burn: string;
        notes: string;
    };
    example_weekly_flow: {
        day: string;
        focus: string;
        example_session: string;
    }[];
}

export const useFitnessPlanDetail = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [planDetail, setPlanDetail] = useState<FitnessPlanDetail | null>(null);

    const fetchPlanDetail = (planId: number) => {
        setLoading(true);
        setError(null);

        return HttpUtility.getRequest(
            BASE_URL + ENDPOINTS.FITNESS_PLAN_ACTIVITY.TRAINING_PLAN_DETAIL + `/${planId}`
        )
            .then((response: any) => {
                if (response?.status && response?.data?.fitness_plan) {
                    setPlanDetail(response.data.fitness_plan);
                    return response.data.fitness_plan;
                }
                setPlanDetail(null);
                return null;
            })
            .catch((err: any) => {
                setError(err?.message || "Something went wrong");
                throw err;
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return { fetchPlanDetail, loading, error, planDetail };
};

export const useUpdateFitnessPlan = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<any>(null);

    const updateFitnessPlan = (planId: number, payload: FitnessPlanPayload) => {
        setLoading(true);
        setError(null);

        return HttpUtility.putRequest(
            BASE_URL + ENDPOINTS.FITNESS_PLAN_ACTIVITY.TRAINING_PLAN_UPDATE + `/${planId}`,
            payload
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

    return { updateFitnessPlan, loading, error, data };
};

export const useDeleteFitnessPlan = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const deleteFitnessPlan = (planId: number) => {
        setLoading(true);
        setError(null);

        return HttpUtility.deleteRequest(
            BASE_URL + ENDPOINTS.FITNESS_PLAN_ACTIVITY.TRAINING_PLAN_DELETE + `/${planId}`
        )
            .then((response: any) => {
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

    return { deleteFitnessPlan, loading, error };
};

export const useGenerateWeeklyWorkouts = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<any>(null);

    const generateWeeklyWorkouts = (planId: number) => {
        setLoading(true);
        setError(null);

        return HttpUtility.post(
            BASE_URL + ENDPOINTS.FITNESS_PLAN_ACTIVITY.GENERATE_WEEKLY_WORKOUTS + `/${planId}`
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

    return { generateWeeklyWorkouts, loading, error, data };
};

export const useCalendarWorkouts = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [calendarData, setCalendarData] = useState<Record<string, any[]>>({});

    const fetchCalendarWorkouts = (month: number, year: number) => {
        setLoading(true);
        setError(null);

        return HttpUtility.getRequest(
            BASE_URL + ENDPOINTS.FITNESS_PLAN_ACTIVITY.CALENDAR_WORKOUTS + `?month=${month}&year=${year}`
        )
            .then((response: any) => {
                if (response?.status && response?.data?.calendar) {
                    setCalendarData(response.data.calendar);
                    return response.data.calendar;
                }
                setCalendarData({});
                return {};
            })
            .catch((err: any) => {
                setError(err?.message || "Something went wrong");
                throw err;
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return { fetchCalendarWorkouts, loading, error, calendarData };
};

export const useCurrentFitnessPlan = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [currentPlan, setCurrentPlan] = useState<any>(null);
    const [hasPlan, setHasPlan] = useState(false);

    const fetchCurrentPlan = () => {
        setLoading(true);
        setError(null);

        return HttpUtility.getRequest(
            BASE_URL + ENDPOINTS.FITNESS_PLAN_ACTIVITY.CURRENT_PLAN
        )
            .then((response: any) => {
                const plans = response?.data?.fitness_plans || response?.data?.fitness_plan;
                const plan = Array.isArray(plans) ? plans[0] : plans;
                if (response?.status && plan) {
                    setCurrentPlan(plan);
                    setHasPlan(true);
                    return plan;
                }
                setCurrentPlan(null);
                setHasPlan(false);
                return null;
            })
            .catch((err: any) => {
                setError(err?.message || "Something went wrong");
                setHasPlan(false);
                throw err;
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return { fetchCurrentPlan, loading, error, currentPlan, hasPlan };
};

export const useWorkoutsByDay = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [workouts, setWorkouts] = useState<any[]>([]);

    const fetchWorkoutsByDay = (date: string) => {
        setLoading(true);
        setError(null);

        return HttpUtility.getRequest(
            BASE_URL + ENDPOINTS.FITNESS_PLAN_ACTIVITY.WORKOUTS_BY_DAY + `?date=${date}`
        )
            .then((response: any) => {
                if (response?.status && response?.data?.workouts) {
                    setWorkouts(response.data.workouts);
                    return response.data.workouts;
                }
                setWorkouts([]);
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

    return { fetchWorkoutsByDay, loading, error, workouts };
};
