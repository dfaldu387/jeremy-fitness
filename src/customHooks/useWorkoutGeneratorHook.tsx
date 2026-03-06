import { useState } from "react";
import HttpUtility from "../utils";
import ENDPOINTS from "../utils/endpoints";
import { BASE_URL } from "../../config";

export const useCreateWorkoutGenerator = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<any>(null);

    const createWorkoutGenerator = (payload: {
        generator_name: string;
        workout_type: string;
        fitness_level: string;
        workout_intensity: string;
        time: number;
        target_body_areas: string[];
        equipment: string[];
    }) => {
        setLoading(true);
        setError(null);

        return HttpUtility.postRequest(
            BASE_URL + ENDPOINTS.WORKOUT_GENERATOR.WORKOUT_CREATE,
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

    return { createWorkoutGenerator, loading, error, data };
};

export const useGenerateWorkoutFlow = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<any>(null);

    const generateWorkoutFlow = (payload: {
        workout_type: string;
        fitness_level?: string;
        time: number;
        target_body_areas: string[];
    }) => {
        setLoading(true);
        setError(null);

        return HttpUtility.postRequest(
            BASE_URL + ENDPOINTS.WORKOUT_GENERATOR.WORKOUT_GENERATE,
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

    return { generateWorkoutFlow, loading, error, data };
};
