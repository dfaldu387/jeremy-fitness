/**
 * Nutrition Coach API Service
 * Handles OpenAI API calls with three-tier prompt system
 */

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

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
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

export interface NutritionCoachResponse {
  success: boolean;
  message: string;
  intent: IntentType;
  error?: string;
}

export interface APIConfig {
  apiKey: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

// ============================================================================
// CONSTANTS
// ============================================================================
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';
const DEFAULT_MODEL = 'gpt-4o';
const DEFAULT_TEMPERATURE = 0.7;
const DEFAULT_MAX_TOKENS = 1000;

// ============================================================================
// PROMPT SELECTOR
// ============================================================================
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

  // Add user context for COACH intent
  if (intent === 'COACH' && userData) {
    const userContext = buildUserContext(userData);
    return `${basePrompt}\n\n${userContext}`;
  }

  return basePrompt;
};

// ============================================================================
// USER CONTEXT BUILDER
// ============================================================================
const buildUserContext = (userData: UserData): string => {
  const contextParts: string[] = ['────────────────────────\nUSER CONTEXT\n────────────────────────'];

  if (userData.name) {
    contextParts.push(`Name: ${userData.name}`);
  }
  if (userData.goals?.length) {
    contextParts.push(`Goals: ${userData.goals.join(', ')}`);
  }
  if (userData.dietaryPreferences?.length) {
    contextParts.push(`Dietary Preferences: ${userData.dietaryPreferences.join(', ')}`);
  }
  if (userData.restrictions?.length) {
    contextParts.push(`Restrictions/Allergies: ${userData.restrictions.join(', ')}`);
  }
  if (userData.activityLevel) {
    contextParts.push(`Activity Level: ${userData.activityLevel}`);
  }
  if (userData.healthMetrics) {
    contextParts.push(`Health Metrics: ${JSON.stringify(userData.healthMetrics)}`);
  }
  if (userData.recentLogs?.length) {
    contextParts.push(`Recent Nutrition Logs: ${userData.recentLogs.length} entries available`);
  }

  return contextParts.join('\n');
};

// ============================================================================
// MAIN API CLASS
// ============================================================================
class NutritionCoachAPI {
  private apiKey: string;
  private model: string;
  private temperature: number;
  private maxTokens: number;
  private conversationHistory: ChatMessage[] = [];

  constructor(config: APIConfig) {
    this.apiKey = config.apiKey;
    this.model = config.model || DEFAULT_MODEL;
    this.temperature = config.temperature || DEFAULT_TEMPERATURE;
    this.maxTokens = config.maxTokens || DEFAULT_MAX_TOKENS;
  }

  // --------------------------------------------------------------------------
  // Send Message with Auto Intent Classification
  // --------------------------------------------------------------------------
  async sendMessage(
    userMessage: string,
    userData?: UserData
  ): Promise<NutritionCoachResponse> {
    try {
      // Classify intent
      const intent = classifyUserIntent(userMessage);

      // Get appropriate prompt
      const systemPrompt = getPromptByIntent(intent, userData);

      // Build messages array
      const messages: ChatMessage[] = [
        { role: 'system', content: systemPrompt },
        ...this.conversationHistory,
        { role: 'user', content: userMessage },
      ];

      // Make API call
      const response = await this.callOpenAI(messages);

      // Add to conversation history
      this.conversationHistory.push({ role: 'user', content: userMessage });
      this.conversationHistory.push({ role: 'assistant', content: response });

      return {
        success: true,
        message: response,
        intent,
      };
    } catch (error: any) {
      return {
        success: false,
        message: '',
        intent: 'EXTERNAL',
        error: error.message || 'An error occurred',
      };
    }
  }

  // --------------------------------------------------------------------------
  // Send Message with Specific Intent (Override Auto-Classification)
  // --------------------------------------------------------------------------
  async sendMessageWithIntent(
    userMessage: string,
    intent: IntentType,
    userData?: UserData
  ): Promise<NutritionCoachResponse> {
    try {
      const systemPrompt = getPromptByIntent(intent, userData);

      const messages: ChatMessage[] = [
        { role: 'system', content: systemPrompt },
        ...this.conversationHistory,
        { role: 'user', content: userMessage },
      ];

      const response = await this.callOpenAI(messages);

      this.conversationHistory.push({ role: 'user', content: userMessage });
      this.conversationHistory.push({ role: 'assistant', content: response });

      return {
        success: true,
        message: response,
        intent,
      };
    } catch (error: any) {
      return {
        success: false,
        message: '',
        intent,
        error: error.message || 'An error occurred',
      };
    }
  }

  // --------------------------------------------------------------------------
  // Internal Query (App/Tool Questions)
  // --------------------------------------------------------------------------
  async askInternal(userMessage: string): Promise<NutritionCoachResponse> {
    return this.sendMessageWithIntent(userMessage, 'INTERNAL');
  }

  // --------------------------------------------------------------------------
  // Coach Query (Nutrition Coaching)
  // --------------------------------------------------------------------------
  async askCoach(
    userMessage: string,
    userData?: UserData
  ): Promise<NutritionCoachResponse> {
    return this.sendMessageWithIntent(userMessage, 'COACH', userData);
  }

  // --------------------------------------------------------------------------
  // External Query (General Questions)
  // --------------------------------------------------------------------------
  async askExternal(userMessage: string): Promise<NutritionCoachResponse> {
    return this.sendMessageWithIntent(userMessage, 'EXTERNAL');
  }

  // --------------------------------------------------------------------------
  // OpenAI API Call
  // --------------------------------------------------------------------------
  private async callOpenAI(messages: ChatMessage[]): Promise<string> {
    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages,
        temperature: this.temperature,
        max_tokens: this.maxTokens,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || `API Error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || '';
  }

  // --------------------------------------------------------------------------
  // Conversation Management
  // --------------------------------------------------------------------------
  clearHistory(): void {
    this.conversationHistory = [];
  }

  getHistory(): ChatMessage[] {
    return [...this.conversationHistory];
  }

  setHistory(history: ChatMessage[]): void {
    this.conversationHistory = history;
  }

  // --------------------------------------------------------------------------
  // Configuration
  // --------------------------------------------------------------------------
  updateConfig(config: Partial<APIConfig>): void {
    if (config.apiKey) this.apiKey = config.apiKey;
    if (config.model) this.model = config.model;
    if (config.temperature) this.temperature = config.temperature;
    if (config.maxTokens) this.maxTokens = config.maxTokens;
  }
}

// ============================================================================
// SINGLETON INSTANCE FACTORY
// ============================================================================
let nutritionCoachInstance: NutritionCoachAPI | null = null;

export const initNutritionCoachAPI = (config: APIConfig): NutritionCoachAPI => {
  nutritionCoachInstance = new NutritionCoachAPI(config);
  return nutritionCoachInstance;
};

export const getNutritionCoachAPI = (): NutritionCoachAPI | null => {
  return nutritionCoachInstance;
};

// ============================================================================
// STANDALONE FUNCTIONS (For Simple Use Cases)
// ============================================================================
export const sendNutritionCoachMessage = async (
  apiKey: string,
  userMessage: string,
  userData?: UserData,
  options?: {
    model?: string;
    temperature?: number;
    maxTokens?: number;
    forceIntent?: IntentType;
  }
): Promise<NutritionCoachResponse> => {
  try {
    const intent = options?.forceIntent || classifyUserIntent(userMessage);
    const systemPrompt = getPromptByIntent(intent, userData);

    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: options?.model || DEFAULT_MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage },
        ],
        temperature: options?.temperature || DEFAULT_TEMPERATURE,
        max_tokens: options?.maxTokens || DEFAULT_MAX_TOKENS,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || `API Error: ${response.status}`);
    }

    const data = await response.json();

    return {
      success: true,
      message: data.choices[0]?.message?.content || '',
      intent,
    };
  } catch (error: any) {
    return {
      success: false,
      message: '',
      intent: 'EXTERNAL',
      error: error.message || 'An error occurred',
    };
  }
};

// ============================================================================
// EXPORTS
// ============================================================================
export default NutritionCoachAPI;
