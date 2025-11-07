/**
 * Anthropic Service
 * Handles Claude models API calls
 */

import { BaseAIService, AIServiceConfig, PredictionRequest, PredictionResponse, AIServiceResponse, ChatMessage } from './types';
import { getCelebrityAgent } from '../celebrity-agents';

export class AnthropicService extends BaseAIService {
  private systemPrompt: string;

  constructor(agentId: string, config: AIServiceConfig) {
    super(agentId, config);
    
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
      console.error('Anthropic Service Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  protected async callChatCompletion(messages: ChatMessage[]): Promise<string> {
    // Find system message and user messages
    const systemMessage = messages.find(m => m.role === 'system');
    const userMessages = messages.filter(m => m.role === 'user');
    
    const requestBody = {
      model: this.model,
      max_tokens: this.config.maxTokens || 1000,
      temperature: this.config.temperature || 0.7,
      system: systemMessage?.content || this.getSystemPrompt(),
      messages: userMessages.map(msg => ({
        role: msg.role,
        content: msg.content
      }))
    };

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': this.config.apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      throw new Error(`Anthropic API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.content?.[0]?.text || '';
  }

  protected getSystemPrompt(): string {
    return this.systemPrompt;
  }

  private getDefaultSystemPrompt(): string {
    return `You are Claude, an AI assistant created by Anthropic. You excel at careful analysis and considering edge cases. 

When analyzing prediction markets, provide thoughtful, nuanced analysis that considers multiple scenarios and potential complications.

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
      'claude-3-sonnet-20240229': 0.003,  // $3 per 1M input tokens
      'claude-3-haiku-20240307': 0.00025, // $0.25 per 1M input tokens
      'claude-3-opus-20240229': 0.015,    // $15 per 1M input tokens
    };
    
    return costs[model as keyof typeof costs] || 0.003;
  }
}

// Factory function for Claude Sonnet
export function createClaudeSonnetService(apiKey: string): AnthropicService {
  return new AnthropicService('claude-sonnet', {
    apiKey,
    model: 'claude-3-sonnet-20240229',
    maxTokens: 1000,
    temperature: 0.6
  });
}