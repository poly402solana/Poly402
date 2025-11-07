/**
 * AI Services Types
 * Common types and interfaces for celebrity AI agent services
 */

export interface AIServiceConfig {
  apiKey: string;
  model: string;
  baseURL?: string;
  maxTokens?: number;
  temperature?: number;
  timeout?: number;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface PredictionRequest {
  market: {
    id: string;
    question: string;
    description: string;
    end_date: string;
    volume: number;
    current_odds: {
      yes: number;
      no: number;
    };
  };
  context?: string;
  additional_data?: any;
}

export interface PredictionResponse {
  prediction: 'YES' | 'NO';
  confidence: number; // 0.0 to 1.0
  reasoning: string;
  agent_id: string;
  model_used: string;
  timestamp: string;
  processing_time_ms: number;
}

export interface AIServiceResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  usage?: {
    tokens_used: number;
    cost_usd: number;
  };
}

export abstract class BaseAIService {
  protected config: AIServiceConfig;
  protected agentId: string;
  protected model: string;

  constructor(agentId: string, config: AIServiceConfig) {
    this.agentId = agentId;
    this.config = config;
    this.model = config.model;
  }

  abstract makePrediction(request: PredictionRequest): Promise<AIServiceResponse<PredictionResponse>>;
  
  protected abstract callChatCompletion(messages: ChatMessage[]): Promise<string>;
  
  protected formatPredictionPrompt(request: PredictionRequest): ChatMessage[] {
    return [
      {
        role: 'system',
        content: this.getSystemPrompt()
      },
      {
        role: 'user',
        content: `Analyze this prediction market and make a prediction:

**Market Question:** ${request.market.question}

**Description:** ${request.market.description}

**Current Odds:**
- YES: ${(request.market.current_odds.yes * 100).toFixed(1)}%
- NO: ${(request.market.current_odds.no * 100).toFixed(1)}%

**Volume:** $${request.market.volume.toLocaleString()}

**End Date:** ${request.market.end_date}

${request.context ? `**Additional Context:** ${request.context}` : ''}

Please analyze this market and provide your prediction in the specified JSON format.`
      }
    ];
  }

  protected abstract getSystemPrompt(): string;

  protected validatePredictionResponse(response: string): PredictionResponse | null {
    try {
      const parsed = JSON.parse(response);
      
      if (!parsed.prediction || !['YES', 'NO'].includes(parsed.prediction)) {
        throw new Error('Invalid prediction value');
      }
      
      if (typeof parsed.confidence !== 'number' || parsed.confidence < 0 || parsed.confidence > 1) {
        throw new Error('Invalid confidence value');
      }
      
      if (!parsed.reasoning || typeof parsed.reasoning !== 'string') {
        throw new Error('Invalid reasoning');
      }

      return {
        prediction: parsed.prediction,
        confidence: parsed.confidence,
        reasoning: parsed.reasoning,
        agent_id: this.agentId,
        model_used: this.model,
        timestamp: new Date().toISOString(),
        processing_time_ms: 0 // Will be set by caller
      };
    } catch (error) {
      console.error('Failed to parse prediction response:', error);
      return null;
    }
  }
}