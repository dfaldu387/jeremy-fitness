import { useState, useCallback } from "react";
import HttpUtility from "../utils";
import ENDPOINTS from "../utils/endpoints";
import { BASE_URL, OPEN_AI_API_KEY } from "../../config";
import { AppAlert } from "@components/shared";

export const useDayWiseMealBreakdown = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [breakdownData, setBreakdownData] = useState<any | null>(null);

    const getDayWiseMealBreakdown = useCallback(async (params: { period?: string; date?: string }) => {
        try {
            setLoading(true);
            setError(null);

            const queryParams: Record<string, string> = {};

            if (params.date) {
                queryParams.date = params.date;
            } else if (params.period) {
                queryParams.period = params.period;
            }

            const query = HttpUtility.queryStringBuilder(queryParams);
            const url = `${BASE_URL}${ENDPOINTS.NUTRITION.GET_DAY_WISE_MEAL_BREAKDOWN}${query}`;

            const response = await HttpUtility.getRequest(url);

            if (response?.data) {
                setBreakdownData(response.data);
                return response.data;
            }

            return null;
        } catch (err: any) {
            setError(err.message);
            return null;
        } finally {
            setLoading(false);
        }
    }, []);

    const clearBreakdownData = useCallback(() => {
        setBreakdownData(null);
        setError(null);
    }, []);

    return {
        loading,
        error,
        breakdownData,
        getDayWiseMealBreakdown,
        clearBreakdownData,
    };
};

export const useDeleteGroceries = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const deleteGroceries = async (ids: number[]) => {
        setLoading(true);
        setError(null);

        try {
            const url = `${BASE_URL}${ENDPOINTS.NUTRITION.DELETE_GROCERY_ITEM}`;

            const response = await HttpUtility.deleteRequest(url, { grocery_ids: ids });

            return response;
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return { loading, error, deleteGroceries };
};

export const useGetFoodEntriesByDate = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [foodEntriesData, setFoodEntriesData] = useState<any | null>(null);

    const getFoodEntriesByDate = async (startDate: string, endDate: string) => {
        try {
            setLoading(true);
            setError(null);

            const query = HttpUtility.queryStringBuilder({ startDate, endDate });
            const url = `${BASE_URL}${ENDPOINTS.NUTRITION.GET_FOOD_ENTRIES_BY_DATE}${query}`;

            const response = await HttpUtility.getRequest(url);

            if (response?.status === true) {
                setFoodEntriesData(response?.data);
                return response?.data;
            } else {
                AppAlert.show('error', response?.message || 'Failed to fetch food entries');
                return null;
            }
        } catch (err: any) {
            setError(err.message);
            AppAlert.show('error', err.message || 'Something went wrong');
            return null;
        } finally {
            setLoading(false);
        }
    };

    return { loading, error, foodEntriesData, getFoodEntriesByDate };
};

export const useGetFoodSummaryByDateRange = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [foodSummaryData, setFoodSummaryData] = useState<any | null>(null);

    const getFoodSummaryByDateRange = async (params: any | string) => {
        try {
            setLoading(true);
            setError(null);

            let queryParams: Record<string, string> = {};
            if (typeof params === 'string') {
                queryParams = { date: params };
            } else {
                if (params.date) {
                    queryParams.date = params.date;
                }
                if (params.startDate) {
                    queryParams.startDate = params.startDate;
                }
                if (params.endDate) {
                    queryParams.endDate = params.endDate;
                }
            }

            const query = HttpUtility.queryStringBuilder(queryParams);
            const url = `${BASE_URL}${ENDPOINTS.NUTRITION.GET_FOOD_SUMMARY_DASHBOARD_BY_DATE_RANGE}${query}`;

            const response = await HttpUtility.getRequest(url);
            if (response?.status === true) {
                setFoodSummaryData(response?.data);
                return response?.data;
            } else {
                AppAlert.show('error', response?.message || 'Failed to fetch food summary');
                return null;
            }
        } catch (err: any) {
            setError(err.message);
            AppAlert.show('error', err.message || 'Something went wrong');
            return null;
        } finally {
            setLoading(false);
        }
    };

    return { loading, error, foodSummaryData, getFoodSummaryByDateRange, setFoodSummaryData };
};

export const useGetMacronutrients = () => {
    const [macronutrientsData, setMacronutrientsData] = useState<any | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const getMacronutrients = async (params: any) => {
        try {
            setLoading(true);
            setError(null);

            let queryParamsObj: Record<string, string> = {};
            if (params.startDate && params.endDate) {
                queryParamsObj = { startDate: params.startDate, endDate: params.endDate };
            } else if (params.date) {
                queryParamsObj = { date: params.date };
            }

            const query = HttpUtility.queryStringBuilder(queryParamsObj);
            const url = `${BASE_URL}${ENDPOINTS.NUTRITION.GET_MACRONUTRIENTS_DASHBOARD_BY_DATE_RANGE}${query}`;
            const response = await HttpUtility.getRequest(url);

            if (response?.status === true && response?.data) {
                setMacronutrientsData(response.data);
                return response.data;
            } else {
                setError(response?.message || 'Failed to fetch macronutrients data');
                AppAlert.show('error', response?.message || 'Failed to fetch macronutrients data');
                return null;
            }
        } catch (err: any) {
            setError(err?.message || 'An error occurred');
            AppAlert.show('error', err?.message || 'Something went wrong');
            return null;
        } finally {
            setLoading(false);
        }
    };

    return {
        macronutrientsData,
        loading,
        error,
        getMacronutrients,
    };
};

export const useGetMealCalendar = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [mealCalendarData, setMealCalendarData] = useState<any | null>(null);

    const getMealCalendar = async (month: number, year: number) => {
        try {
            setLoading(true);
            setError(null);

            const url = `${BASE_URL}${ENDPOINTS.NUTRITION.GET_MEAL_CALENDAR}?month=${month}&year=${year}`;

            const response = await HttpUtility.getRequest(url);

            if (response?.status === true) {
                setMealCalendarData(response?.data);
                return response?.data;
            } else {
                AppAlert.show('error', response?.message || 'Failed to fetch meal calendar');
                return null;
            }
        } catch (err: any) {
            setError(err.message);
            AppAlert.show('error', err.message || 'Something went wrong');
            return null;
        } finally {
            setLoading(false);
        }
    };

    return { loading, error, mealCalendarData, getMealCalendar, setMealCalendarData };
};

export const useGetNutritionDashboard = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [nutritionDashboardData, setNutritionDashboardData] = useState<any | null>(null);

    const getNutritionDashboard = async () => {
        try {
            setLoading(true);
            setError(null);

            const url = `${BASE_URL}${ENDPOINTS.NUTRITION.GET_NUTRITION_DASHBOARD}`;

            const response = await HttpUtility.getRequest(url);

            if (response?.status === true) {
                setNutritionDashboardData(response?.data);
                return response?.data;
            } else {
                AppAlert.show('error', response?.message || 'Failed to fetch nutrition dashboard');
                return null;
            }
        } catch (err: any) {
            setError(err.message);
            AppAlert.show('error', err.message || 'Something went wrong');
            return null;
        } finally {
            setLoading(false);
        }
    };

    return { loading, error, nutritionDashboardData, getNutritionDashboard, setNutritionDashboardData };
};

export const useGetNutritionDetailsByDate = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [nutritionDetailsData, setNutritionDetailsData] = useState<any | null>(null);
    const [dataFetched, setDataFetched] = useState(false);

    const getNutritionDetailsByDate = async (date: string) => {
        try {
            setLoading(true);
            setError(null);
            setDataFetched(false);

            const query = HttpUtility.queryStringBuilder({ date });
            const url = `${BASE_URL}${ENDPOINTS.NUTRITION.GET_NUTRITION_DETAILS_DASHBOARD_BY_DATE}${query}`;

            const response = await HttpUtility.getRequest(url);

            if (response?.status === true) {
                setNutritionDetailsData(response?.data);
                return response?.data;
            } else {
                setNutritionDetailsData(null);
                return null;
            }
        } catch (err: any) {
            setError(err.message);
            setNutritionDetailsData(null);
            return null;
        } finally {
            setLoading(false);
            setDataFetched(true);
        }
    };

    return { loading, error, nutritionDetailsData, getNutritionDetailsByDate, setNutritionDetailsData, dataFetched };
};

export const useGroceries = () => {
    const [loading, setLoading] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [groceryData, setGroceryData] = useState<any>([]);
    const [rawData, setRawData] = useState<any>([]);
    const [mealsWithGroceries, setMealsWithGroceries] = useState<any>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [totalPages, setTotalPages] = useState(1);

    const LIMIT = 10;

    const fetchGroceries = async (startDate: string, endDate: string, page: number = 1, isLoadMore: boolean = false, status?: string) => {
        if (isLoadMore) {
            setLoadingMore(true);
        } else {
            setLoading(true);
        }
        setError(null);

        try {
            const queryParams: any = {
                startDate: startDate,
                endDate: endDate,
                page: page,
                limit: LIMIT,
            };

            if (status) {
                queryParams.status = status;
            }

            const query = HttpUtility.queryStringBuilder(queryParams);

            const url = `${BASE_URL}${ENDPOINTS.NUTRITION.GET_GROCERIES}${query}`;

            const response = await HttpUtility.getRequest(url);

            const newData = response?.data || [];
            const pagination = response?.pagination;

            if (isLoadMore && page > 1) {
                setRawData((prev: any) => [...prev, ...newData]);
                const combinedRaw = [...rawData, ...newData];
                const extractedItems = extractGroceries(combinedRaw);
                const mealsWithItems = getMealsWithGroceries(combinedRaw);
                setGroceryData(extractedItems);
                setMealsWithGroceries(mealsWithItems);
            } else {
                setRawData(newData);
                const extractedItems = extractGroceries(newData);
                const mealsWithItems = getMealsWithGroceries(newData);
                setGroceryData(extractedItems);
                setMealsWithGroceries(mealsWithItems);
            }

            if (pagination) {
                setCurrentPage(pagination.currentPage || page);
                setTotalPages(pagination.totalPages || 1);
                setHasMore(pagination.currentPage < pagination.totalPages);
            } else {
                setCurrentPage(page);
                setHasMore(newData.length === LIMIT);
            }

            return newData;
        } catch (err: any) {
            setError(err.message || "Something went wrong");
            throw err;
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    };

    const loadMoreGroceries = async (startDate: string, endDate: string, status?: string) => {
        if (loadingMore || !hasMore) return;

        const nextPage = currentPage + 1;
        await fetchGroceries(startDate, endDate, nextPage, true, status);
    };

    const resetPagination = () => {
        setCurrentPage(1);
        setHasMore(true);
        setTotalPages(1);
        setGroceryData([]);
        setRawData([]);
        setMealsWithGroceries([]);
    };

    const addGroceries = async (mealScheduleId: number, date: string) => {
        setLoading(true);
        setError(null);

        try {
            const url = `${BASE_URL}${ENDPOINTS.NUTRITION.ADD_GROCERIES}`;
            const response = await HttpUtility.postRequest(url, {
                meal_schedule_id: mealScheduleId,
                date: date
            });

            return response;
        } catch (err: any) {
            setError(err.message || "Something went wrong");
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const extractGroceries = (responseData: any[]) => {
        if (!responseData) return [];

        const finalArray: any[] = [];

        responseData.forEach((entry) => {
            if (entry.groceries && entry.groceries.length > 0) {
                entry.groceries.forEach((item: any) => {
                    finalArray.push({
                        id: item.id,
                        name: item.item,
                        qty: item.quantity,
                        date: entry.date,
                        meal: entry.meal,
                        mealName: entry.meal_name || entry.example,
                    });
                });
            }
        });

        return finalArray;
    };

    const getMealsWithGroceries = (responseData: any[]) => {
        if (!responseData) return [];

        return responseData.filter(
            (entry) => entry.groceries && entry.groceries.length > 0
        );
    };

    return {
        loading,
        loadingMore,
        error,
        groceryData,
        rawData,
        mealsWithGroceries,
        currentPage,
        hasMore,
        totalPages,
        fetchGroceries,
        loadMoreGroceries,
        resetPagination,
        addGroceries,
    };
};

export const useMealPlanning = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [mealPlannerData, setMealPlannerData] = useState<any | null>(null);
    const [mealSchedule, setMealSchedule] = useState<any[]>([]);

    const createMealPlanner = async (
        type: 'restriction' | 'allergy' | 'preference' | 'goal',
        value: string,
        date: string
    ) => {
        try {
            setLoading(true);
            setError(null);

            const payload = {
                food_restrictions: type === 'restriction' ? value : '',
                food_allergies: type === 'allergy' ? value : '',
                food_preferences: type === 'preference' ? value : '',
                nutrition_goals: type === 'goal' ? value : '',
                date: date,
            };

            const response = await HttpUtility.postRequest(
                `${BASE_URL}${ENDPOINTS.NUTRITION.CREATE_MEAL_PLANNER}`,
                payload
            );

            if (response?.data) {
                setMealPlannerData(response.data);
                return response.data;
            }

            return null;
        } catch (err: any) {
            setError(err.message);
            return null;
        } finally {
            setLoading(false);
        }
    };

    const generateMealPlanWithAI = async (date: string, mealPlannerId: string | number) => {
        try {
            setLoading(true);
            setError(null);

            const query = HttpUtility.queryStringBuilder({ date, meal_planner_id: mealPlannerId });
            const url = `${BASE_URL}${ENDPOINTS.NUTRITION.GENERATE_MEAL_PLAN_WITH_AI}${query}`;

            const response = await HttpUtility.getRequest(url);

            return response?.data;
        } catch (err: any) {
            setError(err.message);
            return null;
        } finally {
            setLoading(false);
        }
    };

    const fetchMealSchedule = useCallback(async (date: string, showLoader: boolean = true) => {

        try {
            if (showLoader) {
                setLoading(true);
            }
            setError(null);

            const query = HttpUtility.queryStringBuilder({ date });
            const url = `${BASE_URL}${ENDPOINTS.NUTRITION.GET_MEAL_SCHEDULE}${query}`;

            const response = await HttpUtility.getRequest(url);

            if (response?.data) {
                setMealSchedule(response.data);
                return response.data;
            }

            setMealSchedule([]);
            return [];
        } catch (err: any) {
            setError(err.message);
            return [];
        } finally {
            if (showLoader) {
                setLoading(false);
            }
        }
    }, []);

    const clearMealPlanner = async (id: string | number) => {
        try {
            setLoading(true);
            const query = HttpUtility.queryStringBuilder({ id });
            const url = `${BASE_URL}${ENDPOINTS.NUTRITION.CLEAR_MEAL_PLANNER}${query}`;

            const response = await HttpUtility.deleteRequest(url);

            setMealPlannerData(null);
            return response?.data;
        } catch (err: any) {
            setError(err.message);
            return null;
        } finally {
            setLoading(false);
        }
    };

    const saveMealSchedule = async (date: string, schedule: any[]) => {
        try {
            setLoading(true);
            setError(null);

            const payload = {
                date,
                schedule,
            };

            const response = await HttpUtility.postRequest(
                `${BASE_URL}${ENDPOINTS.NUTRITION.SAVE_MEAL_SCHEDULE}`,
                payload
            );

            return response;
        } catch (err: any) {
            setError(err.message);
            return null;
        } finally {
            setLoading(false);
        }
    };

    const toggleMealScheduleFavorite = async (mealScheduleId: number) => {
        try {
            const url = `${BASE_URL}${ENDPOINTS.NUTRITION.TOGGLE_FAVORITE}/${mealScheduleId}`;

            const response = await HttpUtility.patchRequest(url);

            return response;
        } catch (err: any) {
            setError(err.message);
            return null;
        }
    };

    return {
        loading,
        error,
        mealPlannerData,
        mealSchedule,
        setMealPlannerData,
        createMealPlanner,
        generateMealPlanWithAI,
        fetchMealSchedule,
        clearMealPlanner,
        saveMealSchedule,
        toggleMealScheduleFavorite,
    };
};

export const useGenerateRecipe = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<any>(null);
    const [history, setHistory] = useState<any>(null);
    const [hasMore, setHasMore] = useState(true);

    const generateRecipe = async (
        dishName: string,
        recipeType?: string,
        date?: string,
        servings?: number,
        dietaryPreferences?: string,
        cookingTime?: number
    ) => {
        setLoading(true);
        setError(null);

        try {
            const payload: any = {
                dish_name: dishName
            };

            if (recipeType) payload.recipe_type = recipeType;
            if (date) payload.date = date;
            if (servings) payload.servings = servings;
            if (dietaryPreferences) payload.dietary_preferences = dietaryPreferences;
            if (cookingTime) payload.cooking_time = cookingTime;

            const response = await HttpUtility.postRequest(
                BASE_URL + ENDPOINTS.NUTRITION.GENERATE_RECIPE,
                payload
            );

            setData(response);
            return response;
        } catch (err: any) {
            setError(err?.message || "Something went wrong");
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const getRecipeHistory = async (
        date: string,
        limit: number = 20,
        offset: number = 0
    ) => {
        setLoading(true);
        setError(null);

        try {
            const query = HttpUtility.queryStringBuilder({
                date,
                limit,
                offset,
            });

            const url = `${BASE_URL}${ENDPOINTS.NUTRITION.GET_ALL_RECIPE_HISTORY}${query}`;

            const response = await HttpUtility.getRequest(url);
            setHistory(response);
            return response;
        } catch (err: any) {
            setError(err?.message || "Something went wrong");
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const fetchRecipeHistory = async (limit = 20, offset = 0, date?: string) => {
        if (!hasMore && offset !== 0) return;

        setLoading(true);
        setError(null);

        try {
            const queryParams: any = { limit, offset };
            if (date) {
                queryParams.date = date;
            }
            const query = HttpUtility.queryStringBuilder(queryParams);
            const url = `${BASE_URL}${ENDPOINTS.NUTRITION.GET_ALL_RECIPE_HISTORY}${query}`;
            const response = await HttpUtility.getRequest(url);

            const existingRecipes = offset === 0 ? [] : history.data.recipes;

            setHistory({
                data: {
                    recipes: [...existingRecipes, ...(response?.data?.recipes || [])],
                },
            });

            if ((response?.data?.recipes || []).length < limit) {
                setHasMore(false);
            } else {
                setHasMore(true);
            }

            return response;
        } catch (err: any) {
            setError(err?.message || 'Something went wrong');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const toggleFavorite = async (recipeId: number) => {
        setLoading(true);
        setError(null);
        try {
            const url = `${BASE_URL}${ENDPOINTS.NUTRITION.TOGGLE_RECIPE_FAVORITE}/${recipeId}`;
            const response = await HttpUtility.patchRequest(url, {});
            if (history?.data?.recipes) {
                const updatedRecipes = history.data.recipes.map((r: any) =>
                    r.id === recipeId ? { ...r, is_favorite: !r.is_favorite } : r
                );
                setHistory({ data: { recipes: updatedRecipes } });
            }
            return response;
        } catch (err: any) {
            setError(err?.message || 'Something went wrong');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const getMealSchedule = async (date: string) => {
        setLoading(true);
        setError(null);

        try {
            const query = HttpUtility.queryStringBuilder({ date });

            const url = `${BASE_URL}${ENDPOINTS.NUTRITION.GET_MEAL_SCHEDULE}${query}`;

            const response = await HttpUtility.getRequest(url);

            return response;
        } catch (err: any) {
            setError(err?.message || "Something went wrong");
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const getFavoriteRecipesByUser = async (date: string) => {
        setLoading(true);
        setError(null);

        try {
            const query = HttpUtility.queryStringBuilder({ date });

            const url = `${BASE_URL}${ENDPOINTS.NUTRITION.GET_FAVORITE_RECIPES_BY_USER}${query}`;

            const response = await HttpUtility.getRequest(url);

            return response;
        } catch (err: any) {
            setError(err?.message || "Something went wrong");
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const addRecipeToMealPlan = async (recipeId: number, date: string, mealType: string) => {
        setLoading(true);
        setError(null);

        try {
            const payload = {
                recipe_id: recipeId,
                date: date,
                meal_type: mealType.toLowerCase()
            };

            const response = await HttpUtility.postRequest(
                BASE_URL + ENDPOINTS.NUTRITION.ADD_RECIPE_TO_MEAL_PLAN,
                payload
            );

            return response;
        } catch (err: any) {
            setError(err?.message || "Something went wrong");
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const getRecipesFromMealPlan = async (date?: string, page: number = 1, limit: number = 10) => {
        setLoading(true);
        setError(null);

        try {
            const queryParams: any = { page, limit };
            if (date) {
                queryParams.date = date;
            }
            const query = HttpUtility.queryStringBuilder(queryParams);
            const url = `${BASE_URL}${ENDPOINTS.NUTRITION.GET_RECIPES_FROM_MEAL_PLAN}${query}`;

            const response = await HttpUtility.getRequest(url);

            return response;
        } catch (err: any) {
            setError(err?.message || "Something went wrong");
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const deleteRecipe = async (recipeId: number) => {
        setError(null);

        try {
            const url = `${BASE_URL}${ENDPOINTS.NUTRITION.DELETE_RECIPE}/${recipeId}`;
            const response = await HttpUtility.deleteRequest(url);

            if (history?.data?.recipes) {
                const updatedRecipes = history.data.recipes.filter((r: any) => r.id !== recipeId);
                setHistory({ data: { recipes: updatedRecipes } });
            }

            return response;
        } catch (err: any) {
            setError(err?.message || "Something went wrong");
            throw err;
        }
    };

    const deleteMealPlanRecipe = async (mealPlanId: number, date: string) => {
        setError(null);

        try {
            const query = HttpUtility.queryStringBuilder({ date });
            const url = `${BASE_URL}${ENDPOINTS.NUTRITION.DELETE_MEAL_PLAN_RECIPE}/${mealPlanId}${query}`;
            const response = await HttpUtility.deleteRequest(url);

            return response;
        } catch (err: any) {
            setError(err?.message || "Something went wrong");
            throw err;
        }
    };

    const chatRecipe = async (message: string, conversationHistory: Array<{ role: string; content: string }>, questionCount: number) => {
        setLoading(true);
        setError(null);

        try {
            const payload = {
                message,
                conversation_history: conversationHistory,
                question_count: questionCount
            };

            const response = await HttpUtility.postRequest(
                BASE_URL + ENDPOINTS.NUTRITION.CHAT_RECIPE,
                payload
            );

            return response;
        } catch (err: any) {
            setError(err?.message || "Something went wrong");
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const getOpenAIChatResponse = async (
        message: string,
        conversationHistory: Array<{ role: string; content: string }>,
        questionNum: number
    ): Promise<any> => {
        setLoading(true);
        setError(null);

        const initialDish = conversationHistory.length > 0 ? conversationHistory[0].content : message;

        const systemPrompt = `You are a friendly AI chef assistant. You MUST respond with valid JSON only.

RULES:
- Keep message SHORT (2-3 sentences max)
- Be warm and conversational
- Question 0: Ask about preference/variation
- Question 1: Ask about cooking style and seasonings
- Question 2: Confirm and ask about meal type, include recipe_name

Current Question: ${questionNum}
Dish: ${initialDish}

RESPOND WITH THIS JSON FORMAT ONLY:
{"message": "your response", "show_options": ${questionNum === 2}, "recipe_name": "${questionNum === 2 ? 'recipe name here' : ''}"}`;

        let userPrompt = "";
        switch (questionNum) {
            case 0:
                userPrompt = `User wants: ${message}. Respond with JSON asking about preference.`;
                break;
            case 1:
                userPrompt = `User preference: ${message}. Respond with JSON asking about cooking style.`;
                break;
            case 2:
                userPrompt = `User details: ${message}. Respond with JSON confirming and asking meal type. Include recipe_name.`;
                break;
            default:
                userPrompt = `Help with ${initialDish}. Respond with JSON.`;
        }

        try {
            const response = await fetch("https://api.openai.com/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${OPEN_AI_API_KEY}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model: "gpt-4o-mini",
                    temperature: 0.7,
                    max_tokens: 200,
                    response_format: { type: "json_object" },
                    messages: [
                        { role: "system", content: systemPrompt },
                        ...conversationHistory.map(h => ({ role: h.role, content: h.content })),
                        { role: "user", content: userPrompt }
                    ]
                })
            });

            if (!response.ok) {
                throw new Error(`API Error: ${response.status}`);
            }

            const data = await response.json();

            if (data.error) {
                throw new Error(data.error.message);
            }

            const content = data.choices[0]?.message?.content;
            if (!content) {
                throw new Error('No content in response');
            }

            const cleanedContent = content.replace(/```json\n?|\n?```/g, '').trim();

            try {
                return JSON.parse(cleanedContent);
            } catch (parseError) {
                return {
                    message: cleanedContent,
                    show_options: questionNum === 2,
                    recipe_name: questionNum === 2 ? message : undefined
                };
            }
        } catch (err: any) {
            setError(err?.message || "Something went wrong");
            return getFallbackChatResponse(message, conversationHistory, questionNum);
        } finally {
            setLoading(false);
        }
    };

    const getFallbackChatResponse = (
        message: string,
        conversationHistory: Array<{ role: string; content: string }>,
        questionNum: number
    ): any => {
        const userMessages = conversationHistory.filter(h => h.role === 'user').map(h => h.content);
        const baseDish = userMessages.length > 0 ? userMessages[0] : message;

        switch (questionNum) {
            case 0:
                return {
                    message: `${message} sounds great! What type or variation would you prefer?`,
                    show_options: false
                };
            case 1:
                return {
                    message: `How would you like your ${baseDish} prepared? Any cooking method or seasonings?`,
                    show_options: false
                };
            case 2:
                return {
                    message: `Perfect! Which meal would this be for?`,
                    show_options: true,
                    recipe_name: ''
                };
            default:
                return {
                    message: `Tell me more about what you'd like to make.`,
                    show_options: false
                };
        }
    };

    const generateRecipeNameFromConversation = async (
        conversationHistory: Array<{ role: string; content: string }>
    ): Promise<string> => {
        const userMessages = conversationHistory.filter(h => h.role === 'user').map(h => h.content);

        try {
            const response = await fetch("https://api.openai.com/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${OPEN_AI_API_KEY}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model: "gpt-4o-mini",
                    temperature: 0.5,
                    max_tokens: 50,
                    messages: [
                        {
                            role: "system",
                            content: `You are a recipe naming expert. Based on the user's conversation about what they want to cook, generate a proper recipe name.

Rules:
- Create a short, descriptive recipe name (3-6 words max)
- Use proper title case
- Include cooking method if mentioned (Grilled, Baked, etc.)
- Include main ingredient and key flavors
- Return ONLY the recipe name, nothing else

Examples:
- "chicken" + "spicy" + "grilled with lemon" = "Spicy Grilled Lemon Chicken"
- "pasta" + "creamy" + "with mushrooms and garlic" = "Creamy Garlic Mushroom Pasta"
- "salmon" + "baked" + "honey glazed" = "Honey Glazed Baked Salmon"`
                        },
                        {
                            role: "user",
                            content: `User's conversation about their recipe:\n${userMessages.map((m, i) => `${i + 1}. ${m}`).join('\n')}\n\nGenerate a proper recipe name:`
                        }
                    ]
                })
            });

            if (!response.ok) {
                throw new Error(`API Error: ${response.status}`);
            }

            const data = await response.json();

            if (data.error) {
                throw new Error(data.error.message);
            }

            return data.choices[0]?.message?.content?.trim().replace(/['"]/g, '') || 'Custom Recipe';
        } catch (err) {
            return userMessages[0]?.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ') || 'Custom Recipe';
        }
    };

    const getRecipeSummary = async (recipeName: string, mealType: string): Promise<string> => {
        try {
            const response = await fetch("https://api.openai.com/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${OPEN_AI_API_KEY}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model: "gpt-4o-mini",
                    temperature: 0.7,
                    max_tokens: 100,
                    messages: [
                        {
                            role: "system",
                            content: "You are a friendly chef assistant. Give a very brief (1-2 sentences) confirmation message about the recipe being created. Be warm and encouraging."
                        },
                        {
                            role: "user",
                            content: `Recipe "${recipeName}" has been created for ${mealType}. Give a short confirmation message.`
                        }
                    ]
                })
            });

            if (!response.ok) {
                throw new Error(`API Error: ${response.status}`);
            }

            const data = await response.json();

            if (data.error) {
                throw new Error(data.error.message);
            }

            return data.choices[0]?.message?.content || `Your ${recipeName} recipe for ${mealType.toLowerCase()} is ready!`;
        } catch (err) {
            return `Your ${recipeName} recipe for ${mealType.toLowerCase()} is ready!`;
        }
    };

    return {
        generateRecipe,
        getRecipeHistory,
        fetchRecipeHistory,
        toggleFavorite,
        getMealSchedule,
        getFavoriteRecipesByUser,
        addRecipeToMealPlan,
        getRecipesFromMealPlan,
        deleteRecipe,
        deleteMealPlanRecipe,
        chatRecipe,
        getOpenAIChatResponse,
        generateRecipeNameFromConversation,
        getRecipeSummary,
        loading,
        error,
        data,
        history,
        hasMore
    };
};

export const useFoodEntry = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [analysisResult, setAnalysisResult] = useState<any>(null);
    const [analysisAccurateResult, setAnalysisAccurateResult] = useState<any>(null);

    const analyzeFoodImage = async (imagePath: string) => {
        if (!imagePath) return null;

        try {
            setLoading(true);
            setError(null);

            const formData = new FormData();
            formData.append('image', {
                uri: imagePath,
                type: 'image/jpeg',
                name: 'food.jpg',
            } as any);

            const response = await HttpUtility.postMultipart(
                `${BASE_URL}${ENDPOINTS.NUTRITION.ANALYZE_FOOD_IMAGE}`,
                formData
            );

            if (response?.status === true && response?.data) {
                setAnalysisResult(response.data);
                return response.data;
            }

            return null;
        } catch (err: any) {
            setError(err.message);
            return null;
        } finally {
            setLoading(false);
        }
    };

    const isLocalFilePath = (path: string): boolean => {
        return path.startsWith('file://') ||
            path.startsWith('content://') ||
            path.startsWith('/') ||
            path.startsWith('ph://');
    };

    const addFoodEntry = async (foodData: {
        food_name: string;
        food_type: string;
        food_time: string;
        total_weight_grams: string;
        water_content_ml: string;
        food_entry_source: string;
        ai_details: string;
        food_image?: string;
    }) => {
        try {
            setLoading(true);
            setError(null);

            const formData = new FormData();
            formData.append('food_name', foodData.food_name);
            formData.append('food_type', foodData.food_type);
            formData.append('food_time', foodData.food_time);
            formData.append('total_weight_grams', foodData.total_weight_grams);
            formData.append('water_content_ml', foodData.water_content_ml);
            formData.append('food_entry_source', foodData.food_entry_source);
            formData.append('ai_details', foodData.ai_details);

            if (foodData.food_image) {
                if (isLocalFilePath(foodData.food_image)) {
                    formData.append('food_image', {
                        uri: foodData.food_image,
                        name: 'image.jpg',
                        type: 'image/jpeg',
                    } as any);
                } else {
                    formData.append('food_image', foodData.food_image);
                }
            }

            const data = await HttpUtility.postMultipart(
                `${BASE_URL}${ENDPOINTS.NUTRITION.ADD_FOOD_ENTRY}`,
                formData
            );

            return data;
        } catch (err: any) {
            setError(err.message);
            return null;
        } finally {
            setLoading(false);
        }
    };

    const analyzeFoodFromText = async (foodName: string, amount: string) => {
        try {
            setLoading(true);
            setError(null);

            const data = await HttpUtility.postRequest(
                `${BASE_URL}${ENDPOINTS.NUTRITION.ANALYZE_FOOD_FROM_TEXT}`,
                {
                    food_name: foodName,
                    amount: amount,
                }
            );

            return data;
        } catch (err: any) {
            setError(err.message);
            return null;
        } finally {
            setLoading(false);
        }
    };

    const searchStoredFoods = async (searchText: string) => {
        if (!searchText || searchText.trim().length < 2) {
            return null;
        }

        try {
            setLoading(true);
            setError(null);

            const query = HttpUtility.queryStringBuilder({ search: searchText });
            const url = `${BASE_URL}${ENDPOINTS.NUTRITION.SEARCH_STORED_FOODS}${query}`;

            const data = await HttpUtility.getRequest(url);

            return data?.data?.items || [];
        } catch (err: any) {
            setError(err.message);
            return null;
        } finally {
            setLoading(false);
        }
    };

    const addFoodEntryManual = async (foodData: {
        food_name: string;
        food_type: string;
        food_time: string;
        total_weight_grams: string;
        water_content_ml: string;
        ai_details: string;
        food_image: string;
    }) => {
        try {
            setLoading(true);
            setError(null);

            const formData = new FormData();
            formData.append('food_name', foodData.food_name);
            formData.append('food_type', foodData.food_type);
            formData.append('food_time', foodData.food_time);
            formData.append('total_weight_grams', foodData.total_weight_grams);
            formData.append('water_content_ml', foodData.water_content_ml);
            formData.append('food_entry_source', 'manual');
            formData.append('ai_details', foodData.ai_details);
            formData.append('food_image', foodData.food_image);

            const data = await HttpUtility.postMultipart(
                `${BASE_URL}${ENDPOINTS.NUTRITION.ADD_FOOD_ENTRY}`,
                formData
            );

            return data;
        } catch (err: any) {
            setError(err.message);
            return null;
        } finally {
            setLoading(false);
        }
    };

    const analyzeFoodImageAccurate = async (imagePath: string, additionalDetails?: string) => {
        if (!imagePath) return null;

        try {
            setLoading(true);
            setError(null);

            const formData = new FormData();
            formData.append('image', {
                uri: imagePath,
                type: 'image/jpeg',
                name: 'food.jpg',
            } as any);

            if (additionalDetails) {
                formData.append('additional_details', additionalDetails);
            }

            const response = await HttpUtility.postMultipart(
                `${BASE_URL}${ENDPOINTS.NUTRITION.ANALYZE_FOOD_IMAGE_ACCURATE}`,
                formData
            );

            if (response?.status === true && response?.data) {
                setAnalysisAccurateResult(response.data);
                return response.data;
            }

            return null;
        } catch (err: any) {
            setError(err.message);
            return null;
        } finally {
            setLoading(false);
        }
    };

    const getOpenAIFoodChatResponse = async (
        message: string,
        conversationHistory: Array<{ role: string; content: string }>,
        questionNum: number,
        userName: string = 'there'
    ): Promise<any> => {
        const systemPrompt = `You are HAi, a friendly AI nutrition assistant helping users log their food accurately. You MUST respond with valid JSON only.

RULES:
- Keep messages SHORT (1-2 sentences max)
- Be warm, friendly and conversational
- Use the user's name "${userName}" occasionally
- Question 0: Ask about portion size (how much they ate)
- Question 1: Ask about additions (sauces, toppings, seasonings)
- Question 2: Ask about preparation/cooking details, then indicate ready to analyze

Current Question: ${questionNum}
User's food context from conversation: ${conversationHistory.map(h => h.content).join('. ')}

RESPOND WITH THIS JSON FORMAT ONLY:
{"message": "your friendly response", "should_analyze": ${questionNum >= 2}}`;

        let userPrompt = "";
        switch (questionNum) {
            case 0:
                userPrompt = `User said: "${message}". Ask about portion size in a friendly way. Respond with JSON.`;
                break;
            case 1:
                userPrompt = `User's portion info: "${message}". Ask about any sauces, toppings, or seasonings they added. Respond with JSON.`;
                break;
            case 2:
                userPrompt = `User's additions: "${message}". Ask about cooking method or any final details, then indicate you're ready to analyze. Respond with JSON.`;
                break;
            default:
                userPrompt = `User said: "${message}". Acknowledge and indicate ready to analyze. Respond with JSON.`;
        }

        try {
            const response = await fetch("https://api.openai.com/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${OPEN_AI_API_KEY}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model: "gpt-4o-mini",
                    temperature: 0.7,
                    max_tokens: 150,
                    response_format: { type: "json_object" },
                    messages: [
                        { role: "system", content: systemPrompt },
                        ...conversationHistory.map(h => ({ role: h.role, content: h.content })),
                        { role: "user", content: userPrompt }
                    ]
                })
            });

            if (!response.ok) {
                throw new Error(`API Error: ${response.status}`);
            }

            const data = await response.json();

            if (data.error) {
                throw new Error(data.error.message);
            }

            const content = data.choices[0]?.message?.content;
            if (!content) {
                throw new Error('No content in response');
            }

            const cleanedContent = content.replace(/```json\n?|\n?```/g, '').trim();

            try {
                return JSON.parse(cleanedContent);
            } catch (parseError) {
                return {
                    message: cleanedContent,
                    should_analyze: questionNum >= 2
                };
            }
        } catch (err: any) {
            return getFallbackFoodChatResponse(message, questionNum, userName);
        }
    };

    const getFallbackFoodChatResponse = (
        message: string,
        questionNum: number,
        userName: string
    ): any => {
        switch (questionNum) {
            case 0:
                return {
                    message: `Thanks ${userName}! About how much of this did you eat? (e.g., all of it, half, a few bites)`,
                    should_analyze: false
                };
            case 1:
                return {
                    message: `Got it! Did you add any sauces, toppings, or seasonings?`,
                    should_analyze: false
                };
            case 2:
                return {
                    message: `Great details ${userName}! Any final info about how it was cooked? Then I'll analyze it for you.`,
                    should_analyze: true
                };
            default:
                return {
                    message: `Perfect! Let me analyze your food now...`,
                    should_analyze: true
                };
        }
    };

    const getInitialFoodGreeting = async (userName: string = 'there'): Promise<string> => {
        const systemPrompt = `You are HAi, a friendly AI nutrition assistant. Generate a SHORT initial greeting (1 sentence max) asking the user if they ate all of the food in their image. Be warm and friendly. Use the user's name "${userName}" naturally.

Examples of good responses:
- "Hey ${userName}! Did you finish all of this?"
- "Hi ${userName}, did you eat it all?"
- "Looking good ${userName}! Did you have all of this?"

Return ONLY the greeting text, no JSON or quotes.`;

        try {
            const response = await fetch("https://api.openai.com/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${OPEN_AI_API_KEY}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model: "gpt-4o-mini",
                    temperature: 0.8,
                    max_tokens: 50,
                    messages: [
                        { role: "system", content: systemPrompt },
                        { role: "user", content: "Generate the initial greeting" }
                    ]
                })
            });

            if (!response.ok) {
                throw new Error(`API Error: ${response.status}`);
            }

            const data = await response.json();

            if (data.error) {
                throw new Error(data.error.message);
            }

            const content = data.choices[0]?.message?.content?.trim();
            if (!content) {
                throw new Error('No content in response');
            }

            return content.replace(/^["']|["']$/g, '');
        } catch (err: any) {
            return `Hey ${userName}! Did you eat it all?`;
        }
    };

    const deleteFoodEntry = async (id: number) => {
        setLoading(true);
        setError(null);

        try {
            const url = `${BASE_URL}${ENDPOINTS.NUTRITION.DELETE_FOOD_ENTRY}/${id}`;
            const response = await HttpUtility.deleteRequest(url);
            return response;
        } catch (err: any) {
            setError(err.message);
            return null;
        } finally {
            setLoading(false);
        }
    };

    return {
        loading,
        error,
        analysisResult,
        analysisAccurateResult,
        analyzeFoodImage,
        analyzeFoodImageAccurate,
        addFoodEntry,
        analyzeFoodFromText,
        searchStoredFoods,
        addFoodEntryManual,
        getOpenAIFoodChatResponse,
        getInitialFoodGreeting,
        deleteFoodEntry
    };
};

export const useGetDailyFoodSummary = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [foodSummary, setFoodSummary] = useState<any | null>(null);

    const getDailyFoodSummary = async (params: any | string) => {
        try {
            setLoading(true);
            setError(null);

            let queryParams: Record<string, string> = {};
            if (typeof params === 'string') {
                queryParams = { date: params };
            } else {
                if (params.date) {
                    queryParams.date = params.date;
                }
                if (params.startDate) {
                    queryParams.startDate = params.startDate;
                }
                if (params.endDate) {
                    queryParams.endDate = params.endDate;
                }
            }

            const query = HttpUtility.queryStringBuilder(queryParams);
            const url = `${BASE_URL}${ENDPOINTS.NUTRITION.GET_DAILY_FOOD_SUMMARY}${query}`;

            const response = await HttpUtility.getRequest(url);

            if (response?.status === true) {
                setFoodSummary(response?.data);
                return response?.data;
            } else {
                AppAlert.show('error', response?.message || 'Failed to fetch daily food summary');
                return null;
            }
        } catch (err: any) {
            setError(err.message);
            AppAlert.show('error', err.message || 'Something went wrong');
            return null;
        } finally {
            setLoading(false);
        }
    };

    return { loading, error, foodSummary, getDailyFoodSummary, setFoodSummary };
};
