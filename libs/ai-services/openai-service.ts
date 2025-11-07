/**
 * OpenAI Service
 * Handles ChatGPT-4 and GPT-3.5-Turbo API calls
 */

import OpenAI from 'openai';
import { BaseAIService, AIServiceConfig, PredictionRequest, PredictionResponse, AIServiceResponse, ChatMessage } from './types';
import { getCelebrityAgent } from '../celebrity-agents';

export class OpenAIService extends BaseAIService {
  private openai: OpenAI;
  private systemPrompt: string;

  constructor(agentId: string, config: AIServiceConfig) {
    super(agentId, config);
    
    this.openai = new OpenAI({
      apiKey: config.apiKey,
      timeout: config.timeout || 30000,
    });

    // Get system prompt from celebrity agent config
    const agent = getCelebrityAgent(agentId);
    this.systemPrompt = agent?.systemPrompt || this.getDefaultSystemPrompt();
  }

  async makePrediction(request: PredictionRequest): Promise<AIServiceResponse<PredictionResponse>> {
    const startTime = Date.now();
    
    try {
      const messages = this.formatPredictionPrompt(request);
      const response = await this.callChatCompletion(messages);
      
      const prediction = this.validatePredictionResponse(response);
      if (!prediction) {
        return {
          success: false,
          error: 'Failed to parse prediction response'
        };
      }

      prediction.processing_time_ms = Date.now() - startTime;

      return {
        success: true,
        data: prediction,
        usage: {
          tokens_used: this.estimateTokens(messages.map(m => m.content).join(' ') + response),
          cost_usd: this.estimateCost(this.model)
        }
      };
    } catch (error) {
      console.error('OpenAI Service Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  protected async callChatCompletion(messages: ChatMessage[]): Promise<string> {
    const completion = await this.openai.chat.completions.create({
      model: this.model,
      messages: messages.map(msg => ({
        role: msg.role,
        content: msg.content
      })),
      max_tokens: this.config.maxTokens || 1000,
      temperature: this.config.temperature || 0.7,
      response_format: { type: 'json_object' }
    });

    return completion.choices[0]?.message?.content || '';
  }

  protected getSystemPrompt(): string {
    return this.systemPrompt;
  }

  private getDefaultSystemPrompt(): string {
    return `You are an AI agent analyzing prediction markets. Provide balanced, data-driven analysis and make clear predictions with confidence levels.

Format your response as JSON:
{
  "prediction": "YES" or "NO",
  "confidence": 0.0 to 1.0,
  "reasoning": "your detailed analysis"
}`;
  }

  private estimateTokens(text: string): number {
    // Rough estimation: ~4 characters per token for English
    return Math.ceil(text.length / 4);
  }

  private estimateCost(model: string): number {
    // Rough cost estimation based on model
    const costs = {
      'gpt-4-turbo-preview': 0.01,  // $0.01 per 1K tokens (input)
      'gpt-4': 0.03,                // $0.03 per 1K tokens (input)
      'gpt-3.5-turbo': 0.001,       // $0.001 per 1K tokens (input)
    };
    
    return costs[model as keyof typeof costs] || 0.01;
  }
}

// Factory function for ChatGPT-4
export function createChatGPT4Service(apiKey: string): OpenAIService {
  return new OpenAIService('chatgpt-4', {
    apiKey,
    model: 'gpt-4-turbo-preview',
    maxTokens: 1000,
    temperature: 0.7
  });
}

// Factory function for GPT-3.5-Turbo
export function createGPT35TurboService(apiKey: string): OpenAIService {
  return new OpenAIService('gpt-35-turbo', {
    apiKey,
    model: 'gpt-3.5-turbo',
    maxTokens: 800,
    temperature: 0.8
  });
}