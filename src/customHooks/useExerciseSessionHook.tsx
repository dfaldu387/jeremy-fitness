import { useState } from "react";
import HttpUtility from "../utils";
import ENDPOINTS from "../utils/endpoints";
import { BASE_URL } from "../../config";

export interface SessionData {
    id: number;
    user_id: number;
    exercise_type: string;
    exercise_name: string;
    status: 'active' | 'paused' | 'completed' | 'discarded';
    duration_seconds: number | null;
    distance_km: number | null;
    calories_burned: number | null;
    steps: number | null;
    avg_heart_rate: number | null;
    max_heart_rate: number | null;
    avg_pace: string | null;
    current_heart_rate: number | null;
    current_zone: number | null;
    display_name: string;
    show_map: boolean;
    duration_formatted?: string;
    is_saved?: boolean;
    hr_zones?: any[];
    computed_intensity?: string;
    started_at: string;
    finished_at: string | null;
    [key: string]: any;
}

export interface ActiveSessionResponse {
    has_active_session: boolean;
    session: SessionData | null;
}

// ─── Check for active/paused/completed-unsaved session (crash recovery) ───
export const useActiveSession = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [activeSession, setActiveSession] = useState<SessionData | null>(null);
    const [hasActiveSession, setHasActiveSession] = useState(false);

    const checkActiveSession = () => {
        setLoading(true);
        setError(null);

        return HttpUtility.getRequest(
            BASE_URL + ENDPOINTS.EXERCISE_SESSION.ACTIVE
        )
            .then((response: any) => {
                if (response?.status && response?.data) {
                    setHasActiveSession(response.data.has_active_session);
                    setActiveSession(response.data.session || null);
                    return response.data as ActiveSessionResponse;
                }
                setHasActiveSession(false);
                setActiveSession(null);
                return { has_active_session: false, session: null } as ActiveSessionResponse;
            })
            .catch((err: any) => {
                setError(err?.message || "Something went wrong");
                setHasActiveSession(false);
                setActiveSession(null);
                return { has_active_session: false, session: null } as ActiveSessionResponse;
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return { checkActiveSession, loading, error, activeSession, hasActiveSession };
};

// ─── Start a new exercise session ───
export const useStartSession = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [session, setSession] = useState<SessionData | null>(null);

    const startSession = (payload: {
        exercise_type: string;
        exercise_name: string;
        target_duration_minutes?: number;
        target_distance_km?: number;
        target_calories?: number;
        target_hr_zone?: number;
        auto_pause_enabled?: boolean;
        audio_cues_enabled?: boolean;
        audio_cues_interval_km?: number;
    }) => {
        setLoading(true);
        setError(null);

        return HttpUtility.postRequest(
            BASE_URL + ENDPOINTS.EXERCISE_SESSION.START,
            payload
        )
            .then((response: any) => {
                if (response?.status && response?.data?.session) {
                    setSession(response.data.session);
                    return response.data.session as SessionData;
                }
                throw new Error(response?.message || "Failed to start session");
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

    return { startSession, loading, error, session };
};

// ─── Sync session metrics ───
export const useSyncSession = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const syncSession = (sessionId: number, metrics: Record<string, any>) => {
        setLoading(true);
        setError(null);

        return HttpUtility.postRequest(
            BASE_URL + ENDPOINTS.EXERCISE_SESSION.SYNC + `/${sessionId}/sync`,
            metrics
        )
            .then((response: any) => {
                if (response?.status && response?.data?.session) {
                    return response.data.session as SessionData;
                }
                throw new Error(response?.message || "Failed to sync session");
            })
            .catch((err: any) => {
                setError(err?.message || "Something went wrong");
                throw err;
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return { syncSession, loading, error };
};

// ─── Pause session ───
export const usePauseSession = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const pauseSession = (sessionId: number) => {
        setLoading(true);
        setError(null);

        return HttpUtility.putRequest(
            BASE_URL + ENDPOINTS.EXERCISE_SESSION.PAUSE + `/${sessionId}/pause`,
            {}
        )
            .then((response: any) => {
                if (response?.status && response?.data?.session) {
                    return response.data.session as SessionData;
                }
                throw new Error(response?.message || "Failed to pause session");
            })
            .catch((err: any) => {
                setError(err?.message || "Something went wrong");
                throw err;
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return { pauseSession, loading, error };
};

// ─── Resume session ───
export const useResumeSession = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const resumeSession = (sessionId: number) => {
        setLoading(true);
        setError(null);

        return HttpUtility.putRequest(
            BASE_URL + ENDPOINTS.EXERCISE_SESSION.RESUME + `/${sessionId}/resume`,
            {}
        )
            .then((response: any) => {
                if (response?.status && response?.data?.session) {
                    return response.data.session as SessionData;
                }
                throw new Error(response?.message || "Failed to resume session");
            })
            .catch((err: any) => {
                setError(err?.message || "Something went wrong");
                throw err;
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return { resumeSession, loading, error };
};

// ─── Finish session ───
export const useFinishSession = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const finishSession = (sessionId: number, finalMetrics?: Record<string, any>) => {
        setLoading(true);
        setError(null);

        return HttpUtility.putRequest(
            BASE_URL + ENDPOINTS.EXERCISE_SESSION.FINISH + `/${sessionId}/finish`,
            finalMetrics || {}
        )
            .then((response: any) => {
                if (response?.status && response?.data?.session) {
                    return response.data.session as SessionData;
                }
                throw new Error(response?.message || "Failed to finish session");
            })
            .catch((err: any) => {
                setError(err?.message || "Something went wrong");
                throw err;
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return { finishSession, loading, error };
};

// ─── Save workout (create history from completed session) ───
export const useSaveWorkout = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const saveWorkout = (sessionId: number, payload: { rpe_rating?: number; notes?: string }) => {
        setLoading(true);
        setError(null);

        return HttpUtility.putRequest(
            BASE_URL + ENDPOINTS.EXERCISE_SESSION.SAVE + `/${sessionId}/save`,
            payload
        )
            .then((response: any) => {
                if (response?.status && response?.data) {
                    return response.data;
                }
                throw new Error(response?.message || "Failed to save workout");
            })
            .catch((err: any) => {
                setError(err?.message || "Something went wrong");
                throw err;
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return { saveWorkout, loading, error };
};

// ─── Discard session ───
export const useDiscardSession = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const discardSession = (sessionId: number) => {
        setLoading(true);
        setError(null);

        return HttpUtility.putRequest(
            BASE_URL + ENDPOINTS.EXERCISE_SESSION.DISCARD + `/${sessionId}/discard`,
            {}
        )
            .then((response: any) => {
                if (response?.status) {
                    return response.data;
                }
                throw new Error(response?.message || "Failed to discard session");
            })
            .catch((err: any) => {
                setError(err?.message || "Something went wrong");
                throw err;
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return { discardSession, loading, error };
};

// ─── Get session by ID ───
export const useGetSession = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [session, setSession] = useState<SessionData | null>(null);

    const getSession = (sessionId: number) => {
        setLoading(true);
        setError(null);

        return HttpUtility.getRequest(
            BASE_URL + ENDPOINTS.EXERCISE_SESSION.BASE + `/${sessionId}`
        )
            .then((response: any) => {
                if (response?.status && response?.data?.session) {
                    setSession(response.data.session);
                    return response.data.session as SessionData;
                }
                throw new Error(response?.message || "Session not found");
            })
            .catch((err: any) => {
                setError(err?.message || "Something went wrong");
                throw err;
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return { getSession, loading, error, session };
};
