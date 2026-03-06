import { Storage } from "./Storage";
import { StorageAuthKey } from "./StorageKey";

const LocalGetHelper = {
    loginKey: () => {
        return Storage.getString(StorageAuthKey.Login)
    },
    loginKeyAsync: async () => {
        return Storage.getStringAsync(StorageAuthKey.Login)
    },
    suggestionKey: () => {
        return Storage.getString(StorageAuthKey.SuggestionKey)
    },
    userDetails: () => {
        return Storage.getString(StorageAuthKey.UserDetails)
    },
    getUserLocal: () => {
        return Storage.getString(StorageAuthKey.UserLocal)
    },
    getTheme: () => {
        return Storage.getString(StorageAuthKey.Theme)
    },
    getThemeAsync: async () => {
        return Storage.getStringAsync(StorageAuthKey.Theme)
    },
    getUserProfile: () => {
        const data = Storage.getString(StorageAuthKey.UserProfile);
        return data ? JSON.parse(data) : null;
    },
    getUserProfileAsync: async () => {
        const data = await Storage.getStringAsync(StorageAuthKey.UserProfile);
        return data ? JSON.parse(data) : null;
    },
    getWalletAddress: () => {
        return Storage.getString(StorageAuthKey.WalletAddress);
    },
    getMessages: () => {
        const allMessagesStr = Storage.getString(StorageAuthKey.MessageAI);
        return allMessagesStr ? JSON.parse(allMessagesStr) : {};
    },
    getMessagesByDate: (date: string) => {
        const allMessagesStr = Storage.getString(StorageAuthKey.MessageAI);
        const allMessages = allMessagesStr ? JSON.parse(allMessagesStr) : {};
        return allMessages[date] || [];
    },
    getRecipeMessages: () => {
        const allMessagesStr = Storage.getString(StorageAuthKey.MessageRecipe);
        return allMessagesStr ? JSON.parse(allMessagesStr) : {};
    },
    getRecipeMessagesByDate: (date: string) => {
        const allMessagesStr = Storage.getString(StorageAuthKey.MessageRecipe);
        const allMessages = allMessagesStr ? JSON.parse(allMessagesStr) : {};
        return allMessages[date] || [];
    },
    isOnboardingCompleted: () => {
        const completed = Storage.getString(StorageAuthKey.OnboardingCompleted);
        return completed === 'true';
    },
    isOnboardingCompletedAsync: async () => {
        const completed = await Storage.getStringAsync(StorageAuthKey.OnboardingCompleted);
        return completed === 'true';
    },
    getOnboardingStep: () => {
        const step = Storage.getString(StorageAuthKey.OnboardingStep);
        return step ? parseInt(step, 10) : -1;
    },
    getOnboardingStepAsync: async () => {
        const step = await Storage.getStringAsync(StorageAuthKey.OnboardingStep);
        return step ? parseInt(step, 10) : -1;
    },
    getOnboardingData: () => {
        const data = Storage.getString(StorageAuthKey.OnboardingData);
        return data ? JSON.parse(data) : {};
    },
    getOnboardingDataAsync: async () => {
        const data = await Storage.getStringAsync(StorageAuthKey.OnboardingData);
        return data ? JSON.parse(data) : {};
    },
    getOnboardingScreen: () => {
        return Storage.getString(StorageAuthKey.OnboardingScreen) || null;
    },
    getOnboardingScreenAsync: async () => {
        return await Storage.getStringAsync(StorageAuthKey.OnboardingScreen) || null;
    },
    // Ensure storage is initialized before reading
    ensureInitialized: async () => {
        await Storage.ensureInitialized();
    },

    // Workout tracking getters
    getWorkoutHistory: () => {
        const data = Storage.getString(StorageAuthKey.WorkoutHistory);
        return data ? JSON.parse(data) : {};
    },

    getWorkoutsByDate: (date: string) => {
        const allWorkoutsStr = Storage.getString(StorageAuthKey.WorkoutHistory);
        const allWorkouts = allWorkoutsStr ? JSON.parse(allWorkoutsStr) : {};
        return allWorkouts[date] || [];
    },

    getWorkoutsByDateRange: (startDate: string, endDate: string) => {
        const allWorkoutsStr = Storage.getString(StorageAuthKey.WorkoutHistory);
        const allWorkouts = allWorkoutsStr ? JSON.parse(allWorkoutsStr) : {};
        const result: any[] = [];

        Object.keys(allWorkouts).forEach(dateKey => {
            if (dateKey >= startDate && dateKey <= endDate) {
                result.push(...allWorkouts[dateKey]);
            }
        });
        return result;
    },

    getActiveWorkout: () => {
        const data = Storage.getString(StorageAuthKey.ActiveWorkout);
        return data ? JSON.parse(data) : null;
    },

    getRecentExercises: () => {
        const data = Storage.getString(StorageAuthKey.RecentExercises);
        return data ? JSON.parse(data) : [];
    },

    // Get all completed workouts as an array (sorted by date, newest first)
    getCompletedWorkouts: () => {
        const allWorkoutsStr = Storage.getString(StorageAuthKey.WorkoutHistory);
        if (!allWorkoutsStr) return [];

        const allWorkouts = JSON.parse(allWorkoutsStr);
        const result: any[] = [];

        // Flatten all workouts from all dates
        Object.keys(allWorkouts)
            .sort((a, b) => b.localeCompare(a)) // Sort dates descending
            .forEach(dateKey => {
                const workoutsForDate = allWorkouts[dateKey] || [];
                result.push(...workoutsForDate);
            });

        return result;
    },

    getCompletedWorkoutsAsync: async () => {
        const allWorkoutsStr = await Storage.getStringAsync(StorageAuthKey.WorkoutHistory);
        if (!allWorkoutsStr) return [];

        const allWorkouts = JSON.parse(allWorkoutsStr);
        const result: any[] = [];

        Object.keys(allWorkouts)
            .sort((a, b) => b.localeCompare(a))
            .forEach(dateKey => {
                const workoutsForDate = allWorkouts[dateKey] || [];
                result.push(...workoutsForDate);
            });

        return result;
    },

    getUserWorkoutPreferences: () => {
        const data = Storage.getString(StorageAuthKey.UserWorkoutPreferences);
        return data ? JSON.parse(data) : null;
    },

    // HealthKit getters
    isHealthKitEnabled: () => {
        const enabled = Storage.getString(StorageAuthKey.HealthKitEnabled);
        return enabled === 'true';
    },

    isHealthKitAuthorized: () => {
        const authorized = Storage.getString(StorageAuthKey.HealthKitAuthorized);
        return authorized === 'true';
    },

    // Health Connect getters (Android)
    isHealthConnectEnabled: () => {
        const enabled = Storage.getString(StorageAuthKey.HealthConnectEnabled);
        return enabled === 'true';
    },

    isHealthConnectAuthorized: () => {
        const authorized = Storage.getString(StorageAuthKey.HealthConnectAuthorized);
        return authorized === 'true';
    },

    // Google Fit getters (Android)
    isGoogleFitEnabled: () => {
        const enabled = Storage.getString(StorageAuthKey.GoogleFitEnabled);
        return enabled === 'true';
    },

    isGoogleFitAuthorized: () => {
        const authorized = Storage.getString(StorageAuthKey.GoogleFitAuthorized);
        return authorized === 'true';
    },

    // BLE Heart Rate device
    getBLEHeartRateDevice: (): { id: string; name: string } | null => {
        const data = Storage.getString(StorageAuthKey.BLEHeartRateDevice);
        return data ? JSON.parse(data) : null;
    },
}

export default LocalGetHelper;
