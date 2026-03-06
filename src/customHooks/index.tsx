export {
    useAuthMe,
    useForgotPassword,
    useLogin,
    useSendOtp,
    useVerifyOtp,
    useSignup,
    useUserDataCollection,
    useAddPrivacyPolicy
} from "./useAuthHook";
export {
    useProfileSetting,
    useUpdateProfileSettings,
    useChangePassword,
    useReferralData,
    useGiveaways,
    useCheckUserMintPass,
    useMemberships,
    usePasswordReset,
    useProfilePicture,
    useUpdateNameOrEmail,
    useMetaMaskHandle
} from "./useProfileSettingsHook";
export {
    useAddToFavourites,
    useGetFavouritesByType,
    useFetchContent
} from "./useNewsContentFlowHook";
export { useAiChat } from "./useOpenAiHook";
export {
    useDayWiseMealBreakdown,
    useDeleteGroceries,
    useGetFoodEntriesByDate,
    useGetFoodSummaryByDateRange,
    useGetMacronutrients,
    useGetMealCalendar,
    useGetNutritionDashboard,
    useGetNutritionDetailsByDate,
    useGroceries,
    useMealPlanning,
    useGenerateRecipe,
    useFoodEntry,
    useGetDailyFoodSummary
} from "./useNutritionFlowHook";
export { useNutritionCoach } from "./useNutritionCoachHook";
export type { NutritionCoachResponse, ChatMessage, ConversationsPagination, FetchConversationsResponse, S11Message, GetConversationResponse, QnAPair, QnAQuestion, QnAAnswer, ToolRecommendation, S11Favorite, GetFavoritesResponse, RemoveFromFavoritesResponse, AddToFavoritesResponse, MessageLimit, ConversationTokenLimit, AskNutritionResponse, MessageLimitError, ChatHistoryConversation, ChatHistoryMessage, ChatHistoryResponse, AllConversationsResponse, ChatRoom, ChatRoomsResponse, Pagination } from "./useNutritionCoachHook";

// Workout tracking hooks
export { useWorkoutTracking } from "./useWorkoutTrackingHook";
export { useWorkoutHistory } from "./useWorkoutHistoryHook";
export { useSmartExerciseGenerator } from "./useSmartExerciseGeneratorHook";
export { useWorkoutSessionManager } from "./useWorkoutSessionManager";
export type { WorkoutMetrics, CompletedWorkoutSession, WorkoutStatus } from "./useWorkoutSessionManager";
export { useCreateWorkoutGenerator, useGenerateWorkoutFlow } from "./useWorkoutGeneratorHook";
export { useExerciseHistory, useDeleteExerciseHistory, useExerciseHistoryDetail, useActivityTypes, useRecentActivities, useCreateExercise, useUpdateExercise, useExerciseDetail } from "./useExerciseHistoryHook";
export { useActiveSession, useStartSession, useSyncSession, usePauseSession, useResumeSession, useFinishSession, useSaveWorkout, useDiscardSession, useGetSession } from "./useExerciseSessionHook";
export { useGenerateFitnessPlan, useFitnessPlanDetail, useUpdateFitnessPlan, useDeleteFitnessPlan, useGenerateWeeklyWorkouts, useCalendarWorkouts, useWorkoutsByDay, useCurrentFitnessPlan } from "./useFitnessPlanHook";
export type { FitnessPlanPayload, FitnessPlanDetail } from "./useFitnessPlanHook";
export type { ExerciseHistoryItem, ExerciseDetailItem, ExerciseDetailSection, DisplayStat, ActivityType, ExerciseType, FilterCategory, RecentActivity } from "./useExerciseHistoryHook";
export type { SessionData, ActiveSessionResponse } from "./useExerciseSessionHook";
export { useJumpRopeDashboard, useCreateJumpRopeSession, useJumpRopeSessions, useJumpRopeSessionDetail, useJumpRopeChart, useSetJumpRopeGoal, useDeleteJumpRopeSession } from "./useJumpRopeHook";
export type { JumpRopeSession, JumpRopeDashboard, JumpRopeBadgeItem, ChartDataPoint as JRChartDataPoint, JumpRopeChartData, CreateSessionPayload, SetGoalPayload } from "./useJumpRopeHook";
