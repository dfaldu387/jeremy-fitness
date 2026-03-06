import { useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import HttpUtility from "../utils";
import ENDPOINTS from "../utils/endpoints";
import { BASE_URL } from "../../config";
import { Alert } from "react-native";

const USER_DATA_KEY = "USER_DATA";

export const useAuthMe = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<any>(null);

    const getUser = async (token: string) => {
        setLoading(true);
        setError(null);

        try {
            const response = await HttpUtility.getRequest(
                BASE_URL + ENDPOINTS.AUTH.ME,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            setData(response);

            if (response?.error) {
                setError(response.error);
            } else if (response) {
                await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(response));
            }

            return response;
        } catch (err: any) {
            setError("Unable to fetch user. Please try again.");
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const getStoredUserData = async () => {
        try {
            const userData = await AsyncStorage.getItem(USER_DATA_KEY);
            return userData ? JSON.parse(userData) : null;
        } catch (err) {
            return null;
        }
    };

    const clearStoredUserData = async () => {
        try {
            await AsyncStorage.removeItem(USER_DATA_KEY);
        } catch (err) {
            console.error("Error clearing stored user data:", err);
        }
    };

    return { getUser, loading, error, data, getStoredUserData, clearStoredUserData };
};

export const useForgotPassword = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const requestOtp = async (email: string) => {
        setLoading(true);
        setError(null);

        try {
            const payload = { email: email.trim() };
            const response = await HttpUtility.postRequest(
                BASE_URL + ENDPOINTS.AUTH.FORGOT_PASSWORD,
                payload,
                false
            );

            if (response?.error) {
                setError(response.error);
            }

            return response;
        } catch (err: any) {
            setError("Network error. Please try again later.");
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const verifyOtp = async (email: string, otp: string) => {
        setLoading(true);
        setError(null);

        try {
            const payload = { email: email.trim(), otp: otp.trim() };
            const response = await HttpUtility.postRequest(
                BASE_URL + ENDPOINTS.AUTH.VERIFY_RESET_OTP,
                payload,
                false
            );

            if (response?.error) {
                setError(response.error);
            }

            return response;
        } catch (err: any) {
            setError("Network error. Please try again later.");
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { requestOtp, verifyOtp, loading, error };
};

export const useLogin = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<any>(null);

    const login = (email: string, password: string) => {
        setLoading(true);
        setError(null);

        const trimmedEmail = email.trim();
        const trimmedPassword = password.trim();
        // Alert.alert(BASE_URL + ENDPOINTS.AUTH.LOGIN)
        return HttpUtility.postRequest(BASE_URL + ENDPOINTS.AUTH.LOGIN, { email: trimmedEmail, password: trimmedPassword }, false)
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

    return { login, loading, error, data };
};

export const useSendOtp = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<any>(null);

    const sendOtp = (email: string) => {
        setLoading(true);
        setError(null);

        return HttpUtility.postRequest(BASE_URL + ENDPOINTS.AUTH.SEND_OTP, { email }, false)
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

    return { sendOtp, loading, error, data };
};

export const useVerifyOtp = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<any>(null);

    const verifyOtp = (email: string, otp: string) => {
        if (!email || !otp) {
            setError("Email and OTP are required");
            return Promise.reject("Email and OTP are required");
        }

        setLoading(true);
        setError(null);

        return HttpUtility.postRequest(
            BASE_URL + ENDPOINTS.AUTH.VERIFY_OTP,
            { email, otp },
            false
        )
            .then((response: any) => {
                setData(response);
                return response;
            })
            .catch((err: any) => {
                setError(err);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return { verifyOtp, loading, error, data };
};

export const useSignup = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<any>(null);

    const signup = async (
        name: string,
        email: string,
        password: string,
        refCode: string
    ) => {
        setLoading(true);
        setError(null);

        try {
            const trimmedName = name.trim();
            const trimmedEmail = email.trim();
            const trimmedPassword = password.trim();
            const trimmedRefrralCode = refCode.trim();

            const response = await HttpUtility.postRequest(
                BASE_URL + ENDPOINTS.AUTH.SIGNUP,
                {
                    name: trimmedName,
                    email: trimmedEmail,
                    password: trimmedPassword,
                    refrralCode: trimmedRefrralCode
                },
                false
            );
          
            setData(response);

            if (response?.error) {
                setError(response.error);
            }

            return response;
        } catch (err: any) {
            setError("Unable to signup. Please try again.");
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { signup, loading, error, data };
};

export const useUserDataCollection = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<any>(null);

    const addUserDataCollection = async (payload: {
        email: string;
        prefferedName?: string;
        birthdate?: string;
        country?: string;
        height?: number;
        healthCondition?: string;
        allergies?: string;
        exerciseLimitation?: string;
        wellness?: string;
        dietary?: string;
        gender?: string;
    }) => {
        setLoading(true);
        setError(null);

        try {
            const response = await HttpUtility.postRequest(
                BASE_URL + ENDPOINTS.AUTH.ADD_USER_DATA_COLLECTION,
                payload,
                false
            );
            setData(response);

            if (response?.error) {
                setError(response.error);
            }

            return response;
        } catch (err: any) {
            setError("Unable to update user data. Please try again.");
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { addUserDataCollection, loading, error, data };
};

export const useAddPrivacyPolicy = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<any>(null);

    const addPrivacyPolicy = async (payload: {
        healthAndWellnessDisclaimer: boolean;
        AITransparency: boolean;
        dataAndPrivacy: boolean;
        digitalRewardsAndCollectibles: boolean;
        termsAndConsentTermsAndConditions: boolean;
        termsAndConsentPrivacyPolicy: boolean;
        termsAndConsentCookiePolicy: boolean;
        termsAndConsentRiskDisclosure: boolean;
    }) => {
        setLoading(true);
        setError(null);

        try {
            const response = await HttpUtility.postRequest(
                BASE_URL + ENDPOINTS.PRIVACY_POLICY.ADD_PRIVACY_POLICY,
                payload,
                true
            );
            setData(response);

            if (response?.error) {
                setError(response.error);
            }

            return response;
        } catch (err: any) {
            setError("Unable to submit consent. Please try again.");
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { addPrivacyPolicy, loading, error, data };
};
