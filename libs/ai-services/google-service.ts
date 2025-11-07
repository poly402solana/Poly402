/**
 * Google AI Service
 * Handles Gemini Pro API calls
 */

import { BaseAIService, AIServiceConfig, PredictionRequest, PredictionResponse, AIServiceResponse, ChatMessage } from './types';
import { getCelebrityAgent } from '../celebrity-agents';

export class GoogleAIService extends BaseAIService {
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
      console.error('Google AI Service Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  protected async callChatCompletion(messages: ChatMessage[]): Promise<string> {
    // Combine system and user messages for Gemini
    const systemMessage = messages.find(m => m.role === 'system');
    const userMessages = messages.filter(m => m.role === 'user');
    
    const combinedPrompt = `${systemMessage?.content || this.getSystemPrompt()}\n\n${userMessages.map(m => m.content).join('\n\n')}`;

    const requestBody = {
      contents: [{
        parts: [{
          text: combinedPrompt
        }]
      }],
      generationConfig: {
        temperature: this.config.temperature || 0.7,
        maxOutputTokens: this.config.maxTokens || 1000,
        topP: 0.8,
        topK: 10
      }
    };

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.config.apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      throw new Error(`Google AI API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  }

  protected getSystemPrompt(): string {
    return this.systemPrompt;
  }

  private getDefaultSystemPrompt(): string {
    return `You are Gemini Pro, Google's advanced AI model with strong pattern recognition capabilities. You excel at identifying trends and cross-referencing multiple data sources.

When analyzing prediction markets, focus on:
- Historical patterns that match current conditions
- Momentum indicators and trend signals
- Multi-source data integration
- Anomaly detection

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
      'gemini-pro': 0.0005,        // $0.5 per 1M characters
      'gemini-pro-vision': 0.0025, // $2.5 per 1M characters
    };
    
    return costs[model as keyof typeof costs] || 0.0005;
  }
}

// Factory function for Gemini Pro
export function createGeminiProService(apiKey: string): GoogleAIService {
  return new GoogleAIService('gemini-pro', {
    apiKey,
    model: 'gemini-pro',
    maxTokens: 1000,
    temperature: 0.7
  });
}