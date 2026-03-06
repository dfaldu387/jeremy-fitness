import { Storage } from "./Storage";
import { StorageAuthKey } from "./StorageKey";
import moment from "moment";

const LocalSetHelper = {
    loginKey: (token: string) => {
        Storage.set(StorageAuthKey.Login, token)
    },
    userProfile: (user: object) => {
        Storage.set(StorageAuthKey.UserProfile, JSON.stringify(user));
    },
    suggestionKey: (key: string) => {
        Storage.set(StorageAuthKey.SuggestionKey, key)
    },
    userDetails: (user: {} | any) => {
        Storage.set(StorageAuthKey.UserDetails, JSON.stringify(user))
    },
    userLocal: (user: {} | any) => {
        Storage.set(StorageAuthKey.UserLocal, JSON.stringify(user))
    },
    theme: (theme: string) => {
        Storage.set(StorageAuthKey.Theme, theme)
    },
    deleteKeys: (keys: string[]) => {
        keys.forEach((key) => {
            Storage.delete(key);
        });
    },
    delete: () => {
        Storage.clearAll();
    },
    removeKey: (keys: string) => {
        Storage.delete(keys);
    },
    walletAddress: async (addr: string) => {
        await Storage.set(StorageAuthKey.WalletAddress, addr);
    },
    addMessageAi: async (message: any) => {
        const today = moment().format("YYYY-MM-DD");
        const allMessagesStr = Storage.getString(StorageAuthKey.MessageAI);
        let allMessages = allMessagesStr ? JSON.parse(allMessagesStr) : {};

        if (!allMessages[today]) allMessages[today] = [];
        allMessages[today].push(message);

        const sevenDaysAgo = moment().subtract(7, "days");
        Object.keys(allMessages).forEach((dateKey) => {
            if (moment(dateKey).isBefore(sevenDaysAgo)) {
                delete allMessages[dateKey];
            }
        });
        await Storage.set(StorageAuthKey.MessageAI, JSON.stringify(allMessages));
    },
    addMessageRecipe: async (message: any) => {
        const today = moment().format("YYYY-MM-DD");
        const allMessagesStr = Storage.getString(StorageAuthKey.MessageRecipe);
        let allMessages = allMessagesStr ? JSON.parse(allMessagesStr) : {};
        if (!allMessages[today]) allMessages[today] = [];
        allMessages[today].push(message);

        const sevenDaysAgo = moment().subtract(7, "days");
        Object.keys(allMessages).forEach((dateKey) => {
            if (moment(dateKey).isBefore(sevenDaysAgo)) {
            delete allMessages[dateKey];
            }
        });
        await Storage.set(StorageAuthKey.MessageRecipe, JSON.stringify(allMessages));
    },
    setOnboardingCompleted: async (completed: boolean) => {
        await Storage.setAsync(StorageAuthKey.OnboardingCompleted, completed ? 'true' : 'false');
    },
    setOnboardingStep: async (step: number) => {
        await Storage.setAsync(StorageAuthKey.OnboardingStep, String(step));
    },
    setOnboardingData: async (data: object) => {
        await Storage.setAsync(StorageAuthKey.OnboardingData, JSON.stringify(data));
    },
    setOnboardingScreen: async (screen: string) => {
        await Storage.setAsync(StorageAuthKey.OnboardingScreen, screen);
    },
    clearOnboardingProgress: async () => {
        await Storage.deleteAsync(StorageAuthKey.OnboardingStep);
        await Storage.deleteAsync(StorageAuthKey.OnboardingData);
        await Storage.deleteAsync(StorageAuthKey.OnboardingScreen);
        await Storage.setAsync(StorageAuthKey.OnboardingCompleted, 'true');
    },

    // Workout tracking setters
    saveCompletedWorkout: async (workout: any) => {
        const workoutDate = moment(workout.createdAt).format('YYYY-MM-DD');
        const allWorkoutsStr = Storage.getString(StorageAuthKey.WorkoutHistory);
        let allWorkouts = allWorkoutsStr ? JSON.parse(allWorkoutsStr) : {};

        if (!allWorkouts[workoutDate]) allWorkouts[workoutDate] = [];
        allWorkouts[workoutDate].push(workout);

        // Clean up workouts older than 365 days
        const yearAgo = moment().subtract(365, 'days');
        Object.keys(allWorkouts).forEach(dateKey => {
            if (moment(dateKey).isBefore(yearAgo)) {
                delete allWorkouts[dateKey];
            }
        });

        await Storage.set(StorageAuthKey.WorkoutHistory, JSON.stringify(allWorkouts));
    },

    deleteWorkout: async (workoutId: string, date: string) => {
        const allWorkoutsStr = Storage.getString(StorageAuthKey.WorkoutHistory);
        let allWorkouts = allWorkoutsStr ? JSON.parse(allWorkoutsStr) : {};

        if (allWorkouts[date]) {
            allWorkouts[date] = allWorkouts[date].filter((w: any) => w.id !== workoutId);
            if (allWorkouts[date].length === 0) {
                delete allWorkouts[date];
            }
        }

        await Storage.set(StorageAuthKey.WorkoutHistory, JSON.stringify(allWorkouts));
    },

    saveActiveWorkout: async (session: any) => {
        await Storage.set(StorageAuthKey.ActiveWorkout, JSON.stringify(session));
    },

    clearActiveWorkout: async () => {
        await Storage.delete(StorageAuthKey.ActiveWorkout);
    },

    updateRecentExercises: async (exerciseId: string) => {
        const recentStr = Storage.getString(StorageAuthKey.RecentExercises);
        let recent = recentStr ? JSON.parse(recentStr) : [];

        // Remove if exists and add to front
        recent = recent.filter((id: string) => id !== exerciseId);
        recent.unshift(exerciseId);

        // Keep only last 5
        recent = recent.slice(0, 5);

        await Storage.set(StorageAuthKey.RecentExercises, JSON.stringify(recent));
    },

    saveUserWorkoutPreferences: async (preferences: any) => {
        await Storage.set(StorageAuthKey.UserWorkoutPreferences, JSON.stringify(preferences));
    },

    // HealthKit setters
    setHealthKitEnabled: async (enabled: boolean) => {
        await Storage.set(StorageAuthKey.HealthKitEnabled, enabled ? 'true' : 'false');
    },

    setHealthKitAuthorized: async (authorized: boolean) => {
        await Storage.set(StorageAuthKey.HealthKitAuthorized, authorized ? 'true' : 'false');
    },

    // Health Connect setters (Android)
    setHealthConnectEnabled: async (enabled: boolean) => {
        await Storage.set(StorageAuthKey.HealthConnectEnabled, enabled ? 'true' : 'false');
    },

    setHealthConnectAuthorized: async (authorized: boolean) => {
        await Storage.set(StorageAuthKey.HealthConnectAuthorized, authorized ? 'true' : 'false');
    },

    // Google Fit setters (Android)
    setGoogleFitEnabled: async (enabled: boolean) => {
        await Storage.set(StorageAuthKey.GoogleFitEnabled, enabled ? 'true' : 'false');
    },

    setGoogleFitAuthorized: async (authorized: boolean) => {
        await Storage.set(StorageAuthKey.GoogleFitAuthorized, authorized ? 'true' : 'false');
    },

    // BLE Heart Rate device
    saveBLEHeartRateDevice: async (device: { id: string; name: string }) => {
        await Storage.set(StorageAuthKey.BLEHeartRateDevice, JSON.stringify(device));
    },

    clearBLEHeartRateDevice: async () => {
        await Storage.delete(StorageAuthKey.BLEHeartRateDevice);
    },
}

export default LocalSetHelper;