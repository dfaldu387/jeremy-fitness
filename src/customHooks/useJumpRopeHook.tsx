import { useState } from "react";
import HttpUtility from "../utils";
import ENDPOINTS from "../utils/endpoints";
import { BASE_URL } from "../../config";

// ── Types ──

export interface JumpRopeSession {
    id: number;
    user_id: number;
    jump_count: number;
    duration_seconds: number;
    calories_burned: number;
    avg_jumps_per_minute: number | null;
    max_jumps_per_minute: number | null;
    trip_count: number;
    avg_heart_rate: number | null;
    max_heart_rate: number | null;
    jump_data: any[] | null;
    heart_rate_data: any[] | null;
    session_date: string;
    rope_device_id: string | null;
    notes: string | null;
    status: 'completed' | 'cancelled';
    created_date: string;
    updated_date: string;
}

export interface JumpRopeDashboard {
    recent: {
        jumps: number;
        duration_seconds: number;
        calories: number;
        session_date: string;
    } | null;
    best: {
        jumps: number;
        duration_seconds: number;
        calories: number;
    };
    total: {
        jumps: number;
        duration_seconds: number;
        calories: number;
        sessions: number;
    };
    weekly_goal: {
        target: number;
        completed: number;
    };
    streak: {
        current: number;
        longest: number;
    };
    badges: JumpRopeBadgeItem[];
}

export interface JumpRopeBadgeItem {
    key: string;
    label: string;
    earned: boolean;
    earned_date: string | null;
}

export interface ChartDataPoint {
    label: string;
    value: number;
    session_count: number;
}

export interface JumpRopeChartData {
    type: string;
    period: string;
    data: ChartDataPoint[];
}

export interface CreateSessionPayload {
    jump_count: number;
    duration_seconds: number;
    calories_burned: number;
    session_date: string;
    avg_jumps_per_minute?: number;
    max_jumps_per_minute?: number;
    trip_count?: number;
    avg_heart_rate?: number;
    max_heart_rate?: number;
    jump_data?: any[];
    heart_rate_data?: any[];
    rope_device_id?: string;
    notes?: string;
    status?: 'completed' | 'cancelled';
}

export interface SetGoalPayload {
    target_sessions_per_week: number;
    target_jumps_per_session?: number;
    target_duration_seconds?: number;
    target_calories_per_session?: number;
}

// ── Hooks ──

export const useJumpRopeDashboard = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [dashboard, setDashboard] = useState<JumpRopeDashboard | null>(null);

    const fetchDashboard = () => {
        setLoading(true);
        setError(null);

        return HttpUtility.getRequest(
            BASE_URL + ENDPOINTS.JUMP_ROPE.DASHBOARD
        )
            .then((response: any) => {
                if (response?.status && response?.data) {
                    setDashboard(response.data);
                    return response.data;
                }
                return null;
            })
            .catch((err: any) => {
                setError(err?.message || "Failed to fetch dashboard");
                throw err;
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return { fetchDashboard, loading, error, dashboard };
};

export const useCreateJumpRopeSession = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const createSession = (payload: CreateSessionPayload) => {
        setLoading(true);
        setError(null);

        return HttpUtility.postRequest(
            BASE_URL + ENDPOINTS.JUMP_ROPE.CREATE_SESSION,
            payload
        )
            .then((response: any) => {
                if (response?.status && response?.data) {
                    return response.data;
                }
                throw new Error(response?.message || "Failed to create session");
            })
            .catch((err: any) => {
                setError(err?.message || "Failed to create session");
                throw err;
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return { createSession, loading, error };
};

export const useJumpRopeSessions = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [sessions, setSessions] = useState<JumpRopeSession[]>([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    const fetchSessions = (pageNum: number = 1, limit: number = 10) => {
        setLoading(true);
        setError(null);

        return HttpUtility.getRequest(
            BASE_URL + ENDPOINTS.JUMP_ROPE.SESSIONS + `?page=${pageNum}&limit=${limit}`
        )
            .then((response: any) => {
                if (response?.status && response?.data?.sessions) {
                    if (pageNum === 1) {
                        setSessions(response.data.sessions);
                    } else {
                        setSessions(prev => {
                            const existingIds = new Set(prev.map(s => s.id));
                            const newItems = response.data.sessions.filter(
                                (s: JumpRopeSession) => !existingIds.has(s.id)
                            );
                            return [...prev, ...newItems];
                        });
                    }
                    setPage(pageNum);
                    const pagination = response.data.pagination;
                    setHasMore(pagination ? pagination.page < pagination.totalPages : false);
                    return response.data.sessions;
                }
                if (pageNum === 1) setSessions([]);
                setHasMore(false);
                return [];
            })
            .catch((err: any) => {
                setError(err?.message || "Failed to fetch sessions");
                throw err;
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return { fetchSessions, loading, error, sessions, page, hasMore };
};

export const useJumpRopeSessionDetail = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [session, setSession] = useState<JumpRopeSession | null>(null);

    const fetchSessionDetail = (sessionId: number) => {
        setLoading(true);
        setError(null);

        return HttpUtility.getRequest(
            BASE_URL + ENDPOINTS.JUMP_ROPE.SESSION_DETAIL + `/${sessionId}`
        )
            .then((response: any) => {
                if (response?.status && response?.data?.session) {
                    setSession(response.data.session);
                    return response.data.session;
                }
                return null;
            })
            .catch((err: any) => {
                setError(err?.message || "Failed to fetch session detail");
                throw err;
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return { fetchSessionDetail, loading, error, session };
};

export const useJumpRopeChart = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [chartData, setChartData] = useState<JumpRopeChartData | null>(null);

    const fetchChartData = (type: 'jumps' | 'duration' | 'burned' | 'workout', period: 'day' | 'week' | 'month') => {
        setLoading(true);
        setError(null);

        return HttpUtility.getRequest(
            BASE_URL + ENDPOINTS.JUMP_ROPE.CHART + `?type=${type}&period=${period}`
        )
            .then((response: any) => {
                if (response?.status && response?.data) {
                    setChartData(response.data);
                    return response.data;
                }
                return null;
            })
            .catch((err: any) => {
                setError(err?.message || "Failed to fetch chart data");
                throw err;
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return { fetchChartData, loading, error, chartData };
};

export const useSetJumpRopeGoal = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const setGoal = (payload: SetGoalPayload) => {
        setLoading(true);
        setError(null);

        return HttpUtility.postRequest(
            BASE_URL + ENDPOINTS.JUMP_ROPE.SET_GOAL,
            payload
        )
            .then((response: any) => {
                if (response?.status && response?.data) {
                    return response.data;
                }
                throw new Error(response?.message || "Failed to set goal");
            })
            .catch((err: any) => {
                setError(err?.message || "Failed to set goal");
                throw err;
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return { setGoal, loading, error };
};

export const useDeleteJumpRopeSession = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const deleteSession = (sessionId: number) => {
        setLoading(true);
        setError(null);

        return HttpUtility.deleteRequest(
            BASE_URL + ENDPOINTS.JUMP_ROPE.DELETE_SESSION + `/${sessionId}`
        )
            .then((response: any) => {
                if (response?.status) {
                    return true;
                }
                throw new Error(response?.message || "Failed to delete session");
            })
            .catch((err: any) => {
                setError(err?.message || "Failed to delete session");
                throw err;
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return { deleteSession, loading, error };
};
