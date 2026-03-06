/**
 * useNutritionCoachAPI Hook
 * React hook for Nutrition Coach API with three-tier prompt system
 */

import { useState, useCallback, useRef } from 'react';
import {
  INTERNAL_PROMPT,
  COACH_PROMPT,
  EXTERNAL_PROMPT,
  classifyUserIntent,
} from '../prompts/NutritionCoachPrompt';

// ============================================================================
// TYPES
// ============================================================================
export type IntentType = 'INTERNAL' | 'COACH' | 'EXTERNAL';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  intent?: IntentType;
  timestamp: Date;
}

export interface UserData {
  name?: string;
  goals?: string[];
  dietaryPreferences?: string[];
  restrictions?: string[];
  activityLevel?: string;
  healthMetrics?: Record<string, any>;
  recentLogs?: any[];
}

export interface UseNutritionCoachAPIConfig {
  apiKey: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
  userData?: UserData;
}

export interface UseNutritionCoachAPIReturn {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  sendMessage: (message: string, forceIntent?: IntentType) => Promise<void>;
  sendInternalQuery: (message: string) => Promise<void>;
  sendCoachQuery: (message: string) => Promise<void>;
  sendExternalQuery: (message: string) => Promise<void>;
  clearMessages: () => void;
  clearError: () => void;
  lastIntent: IntentType | null;
}

// ============================================================================
// CONSTANTS
// ============================================================================
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';
const DEFAULT_MODEL = 'gpt-4o';
const DEFAULT_TEMPERATURE = 0.7;
const DEFAULT_MAX_TOKENS = 1000;

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================
const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

const getPromptByIntent = (intent: IntentType, userData?: UserData): string => {
  let basePrompt = '';

  switch (intent) {
    case 'INTERNAL':
      basePrompt = INTERNAL_PROMPT;
      break;
    case 'COACH':
      basePrompt = COACH_PROMPT;
      break;
    case 'EXTERNAL':
      basePrompt = EXTERNAL_PROMPT;
      break;
    default:
      basePrompt = COACH_PROMPT;
  }

  if (intent === 'COACH' && userData) {
    const userContext = buildUserContext(userData);
    return `${basePrompt}\n\n${userContext}`;
  }

  return basePrompt;
};

const buildUserContext = (userData: UserData): string => {
  const contextParts: string[] = [
    '────────────────────────',
    'USER CONTEXT',
    '────────────────────────',
  ];

  if (userData.name) contextParts.push(`Name: ${userData.name}`);
  if (userData.goals?.length) contextParts.push(`Goals: ${userData.goals.join(', ')}`);
  if (userData.dietaryPreferences?.length) {
    contextParts.push(`Dietary Preferences: ${userData.dietaryPreferences.join(', ')}`);
  }
  if (userData.restrictions?.length) {
    contextParts.push(`Restrictions/Allergies: ${userData.restrictions.join(', ')}`);
  }
  if (userData.activityLevel) contextParts.push(`Activity Level: ${userData.activityLevel}`);
  if (userData.healthMetrics) {
    contextParts.push(`Health Metrics: ${JSON.stringify(userData.healthMetrics)}`);
  }
  if (userData.recentLogs?.length) {
    contextParts.push(`Recent Nutrition Logs: ${userData.recentLogs.length} entries`);
  }

  return contextParts.join('\n');
};

// ============================================================================
// MAIN HOOK
// ============================================================================
export const useNutritionCoachAPI = (
  config: UseNutritionCoachAPIConfig
): UseNutritionCoachAPIReturn => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastIntent, setLastIntent] = useState<IntentType | null>(null);

  const configRef = useRef(config);
  configRef.current = config;

  // --------------------------------------------------------------------------
  // Build conversation history for API
  // --------------------------------------------------------------------------
  const buildConversationHistory = useCallback(() => {
    return messages.map((msg) => ({
      role: msg.role as 'user' | 'assistant',
      content: msg.content,
    }));
  }, [messages]);

  // --------------------------------------------------------------------------
  // Call OpenAI API
  // --------------------------------------------------------------------------
  const callOpenAI = useCallback(
    async (userMessage: string, intent: IntentType): Promise<string> => {
      const { apiKey, model, temperature, maxTokens, userData } = configRef.current;

      const systemPrompt = getPromptByIntent(intent, userData);
      const conversationHistory = buildConversationHistory();

      const apiMessages = [
        { role: 'system', content: systemPrompt },
        ...conversationHistory,
        { role: 'user', content: userMessage },
      ];

      const response = await fetch(OPENAI_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: model || DEFAULT_MODEL,
          messages: apiMessages,
          temperature: temperature || DEFAULT_TEMPERATURE,
          max_tokens: maxTokens || DEFAULT_MAX_TOKENS,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || `API Error: ${response.status}`);
      }

      const data = await response.json();
      return data.choices[0]?.message?.content || '';
    },
    [buildConversationHistory]
  );

  // --------------------------------------------------------------------------
  // Send Message (Auto Intent Classification)
  // --------------------------------------------------------------------------
  const sendMessage = useCallback(
    async (userMessage: string, forceIntent?: IntentType): Promise<void> => {
      if (!userMessage.trim()) return;

      setIsLoading(true);
      setError(null);

      // Classify intent
      const intent = forceIntent || classifyUserIntent(userMessage);
      setLastIntent(intent);

      // Add user message
      const userMsg: Message = {
        id: generateId(),
        role: 'user',
        content: userMessage,
        intent,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMsg]);

      try {
        const response = await callOpenAI(userMessage, intent);

        // Add assistant message
        const assistantMsg: Message = {
          id: generateId(),
          role: 'assistant',
          content: response,
          intent,
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, assistantMsg]);
      } catch (err: any) {
        setError(err.message || 'Failed to get response');

        // Add error message
        const errorMsg: Message = {
          id: generateId(),
          role: 'assistant',
          content: 'Sorry, I encountered an error. Please try again.',
          intent,
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, errorMsg]);
      } finally {
        setIsLoading(false);
      }
    },
    [callOpenAI]
  );

  // --------------------------------------------------------------------------
  // Specific Intent Methods
  // --------------------------------------------------------------------------
  const sendInternalQuery = useCallback(
    async (message: string): Promise<void> => {
      await sendMessage(message, 'INTERNAL');
    },
    [sendMessage]
  );

  const sendCoachQuery = useCallback(
    async (message: string): Promise<void> => {
      await sendMessage(message, 'COACH');
    },
    [sendMessage]
  );

  const sendExternalQuery = useCallback(
    async (message: string): Promise<void> => {
      await sendMessage(message, 'EXTERNAL');
    },
    [sendMessage]
  );

  // --------------------------------------------------------------------------
  // Utility Methods
  // --------------------------------------------------------------------------
  const clearMessages = useCallback(() => {
    setMessages([]);
    setLastIntent(null);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    sendInternalQuery,
    sendCoachQuery,
    sendExternalQuery,
    clearMessages,
    clearError,
    lastIntent,
  };
};

export default useNutritionCoachAPI;
