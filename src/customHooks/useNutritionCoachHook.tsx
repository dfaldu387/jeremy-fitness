import { useState, useCallback } from "react";
import HttpUtility from "../utils";
import ENDPOINTS from "../utils/endpoints";
import { BASE_URL } from "../../config";

export interface MessageLimit {
    current: number;
    max: number;
    remaining: number;
}

// New token-based limit interface from API
export interface ConversationTokenLimit {
    tokensBefore?: number;
    tokensAfter?: number;
    tokensUsedThisRequest?: number;
    used: number;
    max: number;
    remaining: number;
    percentUsed: number;
    limitReached: boolean;
    approachingLimit: boolean;
    message: string;
    suggestion: string | null;
}

export interface AskNutritionResponse {
    coach: string;
    S11ConversationId: string;
    conversationTitle?: string;
    S11UserMessageId: string;
    S11AssistantMessageId: string;
    isNewConversation: boolean;
    questionType?: string;
    usedOpenAI?: boolean;
    tokenUsage?: {
        promptTokens: number;
        completionTokens: number;
        totalTokens: number;
    };
    rateLimitInfo?: any;
    answer: string;
    appRecommendation: any[] | null;
    coachReferrals: any | null;
    earnedWP: number;
    created_at: string;
    messageLimit?: MessageLimit;
    conversationTokenLimit?: ConversationTokenLimit;
    openAILimits?: any;
}

export interface MessageLimitError {
    error: string;
    message: string;
    suggestion?: string;
    requiresNewChat: boolean;
    S11ConversationId?: string;
    currentMessageCount?: number;
    maxMessages?: number;
    conversationTokenLimit?: ConversationTokenLimit;
}

// Chat History Types - Chat Room (from list API)
export interface ChatRoom {
    S11ConversationId: string;
    title: string;
    coach_type: string;
    totalMessages: number;
    messageLimit: MessageLimit;
    created_at: string;
    updated_at: string;
}

// Pagination interface
export interface Pagination {
    current_page: number;
    per_page: number;
    total_count: number;
    total_pages: number;
    has_next: boolean;
    has_prev: boolean;
}

// Response when fetching all chat rooms (without ID)
export interface ChatRoomsResponse {
    chatRooms: ChatRoom[];
    pagination: Pagination;
}

// Chat History Message (from specific conversation API)
export interface ChatHistoryMessage {
    S11MessageId: string;
    role: string;
    content: string;
    is_favorited: boolean;
    created_at: string;
    has_tool_recommendation?: boolean;
    tool_recommendation?: any[] | null;
    has_coach_referral?: boolean;
    referred_coaches?: any | null;
}

// Conversation details (from specific conversation API)
export interface ChatHistoryConversation {
    S11ConversationId: string;
    title: string;
    coach_type: string;
    created_at: string;
    updated_at: string;
}

// Response when fetching specific conversation (with ID)
export interface ChatHistoryResponse {
    conversation: ChatHistoryConversation;
    messages: ChatHistoryMessage[];
    totalMessages: number;
    messageLimit: MessageLimit;
    tokenUsagePercent?: number;
}

// Legacy type for backwards compatibility
export interface AllConversationsResponse {
    conversations: ChatHistoryConversation[];
}

export const useNutritionCoach = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [conversationId, setConversationId] = useState<string | null>(null);
    const [qnaPairs, setQnaPairs] = useState<any[]>([]);
    const [conversationsLoading, setConversationsLoading] = useState(false);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [messagesLoading, setMessagesLoading] = useState(false);
    const [messagesPagination, setMessagesPagination] = useState<any | null>(null);
    const [favoritesLoading, setFavoritesLoading] = useState(false);
    const [favorites, setFavorites] = useState<any[]>([]);
    const [favoritesPagination, setFavoritesPagination] = useState<any | null>(null);
    const [messageLimit, setMessageLimit] = useState<MessageLimit | null>(null);
    const [tokenLimit, setTokenLimit] = useState<ConversationTokenLimit | null>(null);
    const [requiresNewChat, setRequiresNewChat] = useState(false);
    const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);
    const [chatRoomsLoading, setChatRoomsLoading] = useState(false);
    const [chatRoomsPagination, setChatRoomsPagination] = useState<Pagination | null>(null);

    const fetchLastSevenDaysConversations = useCallback(async (
        page: number = 1,
        limit: number = 50
    ): Promise<any | null> => {
        try {
            setConversationsLoading(true);
            setError(null);

            const url = `${BASE_URL}${ENDPOINTS.NUTRITION_COACH.FETCH_LAST_SEVEN_DAYS_CONVERSATIONS}?page=${page}&limit=${limit}`;

            const response = await HttpUtility.getRequest(url, true);

            if (response && response.data) {
                setQnaPairs(response.data.qna_pairs || []);
                setPagination(response.data.pagination || null);
                return response.data as any;
            }

            return null;
        } catch (err: any) {
            setError(err.message || "Failed to fetch conversations");
            return null;
        } finally {
            setConversationsLoading(false);
        }
    }, []);

    const getConversation = useCallback(async (
        conversationIdParam: number,
        page: number = 1,
        limit: number = 20
    ): Promise<any | null> => {
        try {
            setMessagesLoading(true);
            setError(null);

            const url = `${BASE_URL}${ENDPOINTS.NUTRITION_COACH.GET_CONVERSATION}/${conversationIdParam}?page=${page}&limit=${limit}`;

            const response = await HttpUtility.getRequest(url, true);

            if (response && response.data) {
                setMessagesPagination(response.data.pagination || null);
                if (response.data.S11ConversationId) {
                    setConversationId(response.data.S11ConversationId);
                }
                return response.data as any;
            }

            return null;
        } catch (err: any) {
            setError(err.message || "Failed to fetch conversation");
            return null;
        } finally {
            setMessagesLoading(false);
        }
    }, []);

    // Get all chat rooms (list of conversations)
    const getChatRooms = useCallback(async (
        page: number = 1,
        limit: number = 20
    ): Promise<ChatRoomsResponse | null> => {
        try {
            setChatRoomsLoading(true);
            setError(null);

            const url = `${BASE_URL}${ENDPOINTS.NUTRITION_COACH.GET_CHAT_HISTORY}?page=${page}&limit=${limit}`;

            const response = await HttpUtility.getRequest(url, true);

            if (response && response.data) {
                setChatRooms(response.data.chatRooms || []);
                setChatRoomsPagination(response.data.pagination || null);
                return response.data as ChatRoomsResponse;
            }

            return null;
        } catch (err: any) {
            setError(err.message || "Failed to fetch chat rooms");
            return null;
        } finally {
            setChatRoomsLoading(false);
        }
    }, []);

    // Get specific conversation chat history (with messages)
    const getChatHistory = useCallback(async (
        conversationIdParam?: string
    ): Promise<ChatHistoryResponse | ChatRoomsResponse | null> => {
        try {
            setMessagesLoading(true);
            setError(null);

            let url = `${BASE_URL}${ENDPOINTS.NUTRITION_COACH.GET_CHAT_HISTORY}`;

            // If conversation ID is provided, get specific conversation
            if (conversationIdParam) {
                url += `?S11ConversationId=${conversationIdParam}`;
            }

            const response = await HttpUtility.getRequest(url, true);

            if (response && response.data) {
                // If specific conversation, update message limit and conversation ID
                if (conversationIdParam && response.data.messageLimit) {
                    setMessageLimit(response.data.messageLimit);
                }
                if (conversationIdParam && response.data.conversation) {
                    setConversationId(response.data.conversation.S11ConversationId);
                }
                return response.data;
            }

            return null;
        } catch (err: any) {
            setError(err.message || "Failed to fetch chat history");
            return null;
        } finally {
            setMessagesLoading(false);
        }
    }, []);

    const askNutrition = useCallback(async (
        question: string,
        existingConversationId?: string | null,
        title?: string | null
    ): Promise<AskNutritionResponse | MessageLimitError | null> => {
        try {
            setLoading(true);
            setError(null);
            setRequiresNewChat(false);

            const url = `${BASE_URL}${ENDPOINTS.NUTRITION_COACH.ASK_NUTRITION}`;

            const requestBody: { question: string; S11ConversationId?: string; title?: string } = { question };

            // If we have an existing conversation ID, include it to continue the chat
            if (existingConversationId) {
                requestBody.S11ConversationId = existingConversationId;
            }

            // If title is provided (for new project/conversation), include it
            if (title && !existingConversationId) {
                requestBody.title = title;
            }

            const response = await HttpUtility.postRequest(url, requestBody, true);

            if (response) {
                // Check if it's a token limit error (new format)
                if (response.error === "Token limit reached" || response.requiresNewChat) {
                    setRequiresNewChat(true);
                    setError(response.message || "Token limit reached");
                    // Update token limit info from error response
                    if (response.conversationTokenLimit) {
                        setTokenLimit(response.conversationTokenLimit);
                    }
                    return response as MessageLimitError;
                }

                // Successful response
                if (response.S11ConversationId) {
                    setConversationId(response.S11ConversationId);
                }

                // Update token limit (new format)
                if (response.conversationTokenLimit) {
                    setTokenLimit(response.conversationTokenLimit);
                }

                // Update message limit (legacy format - for backward compatibility)
                if (response.messageLimit) {
                    setMessageLimit(response.messageLimit);
                }

                return response as AskNutritionResponse;
            }

            return null;
        } catch (err: any) {
            // Handle error response that might contain requiresNewChat or token limit error
            if (err.response?.data?.requiresNewChat || err.response?.data?.error === "Token limit reached") {
                setRequiresNewChat(true);
                setError(err.response.data.message || "Token limit reached");
                if (err.response.data.conversationTokenLimit) {
                    setTokenLimit(err.response.data.conversationTokenLimit);
                }
                return err.response.data as MessageLimitError;
            }
            setError(err.message || "Failed to get response from nutrition coach");
            return null;
        } finally {
            setLoading(false);
        }
    }, []);

    const startNewConversation = useCallback(() => {
        setConversationId(null);
        setMessageLimit(null);
        setTokenLimit(null);
        setRequiresNewChat(false);
        setError(null);
    }, []);

    const getFavorites = useCallback(async (
        page: number = 1,
        limit: number = 10
    ): Promise<any | null> => {
        try {
            setFavoritesLoading(true);
            setError(null);

            const url = `${BASE_URL}${ENDPOINTS.NUTRITION_COACH.GET_FAVORITES}?page=${page}&limit=${limit}`;

            const response = await HttpUtility.getRequest(url, true);

            if (response && response.data) {
                setFavorites(response.data.S11Favorites || []);
                setFavoritesPagination(response.data.pagination || null);
                return response.data as any;
            }

            return null;
        } catch (err: any) {
            setError(err.message || "Failed to fetch favorites");
            return null;
        } finally {
            setFavoritesLoading(false);
        }
    }, []);

    const addToFavorites = useCallback(async (
        S11ConversationId: number,
        S11MessageId: number
    ): Promise<any | null> => {
        try {
            setError(null);

            const url = `${BASE_URL}${ENDPOINTS.NUTRITION_COACH.ADD_TO_FAVORITES}`;

            const response = await HttpUtility.postRequest(url, {
                S11ConversationId,
                S11MessageId,
            }, true);

            if (response && response.data) {
                return response.data as any;
            }

            return null;
        } catch (err: any) {
            setError(err.message || "Failed to add to favorites");
            return null;
        }
    }, []);

    const removeFromFavorites = useCallback(async (
        S11ConversationId: number,
        S11MessageId: number
    ): Promise<any | null> => {
        try {
            setError(null);

            const url = `${BASE_URL}${ENDPOINTS.NUTRITION_COACH.REMOVE_FROM_FAVORITES}`;

            const response = await HttpUtility.postRequest(url, {
                S11ConversationId,
                S11MessageId,
            }, true);

            if (response && response.data) {
                // Remove from local state
                setFavorites(prev => prev.filter(
                    fav => !(fav.S11ConversationId === S11ConversationId && fav.S11MessageId === S11MessageId)
                ));
                return response.data as any;
            }

            return null;
        } catch (err: any) {
            setError(err.message || "Failed to remove from favorites");
            return null;
        }
    }, []);

    const clearConversation = useCallback(() => {
        setConversationId(null);
        setError(null);
        setMessageLimit(null);
        setTokenLimit(null);
        setRequiresNewChat(false);
    }, []);

    return {
        loading,
        error,
        conversationId,
        askNutrition,
        clearConversation,
        startNewConversation,
        qnaPairs,
        conversationsLoading,
        pagination,
        fetchLastSevenDaysConversations,
        getConversation,
        getChatHistory,
        getChatRooms,
        chatRooms,
        chatRoomsLoading,
        chatRoomsPagination,
        messagesLoading,
        messagesPagination,
        getFavorites,
        addToFavorites,
        removeFromFavorites,
        favorites,
        favoritesLoading,
        favoritesPagination,
        messageLimit,
        tokenLimit,
        requiresNewChat,
    };
};
