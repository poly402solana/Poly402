/**
 * AI Service Factory
 * Creates appropriate AI service instances for celebrity agents
 */

import { BaseAIService } from './types';
import { OpenAIService, createChatGPT4Service, createGPT35TurboService } from './openai-service';
import { AnthropicService, createClaudeSonnetService } from './anthropic-service';
import { GoogleAIService, createGeminiProService } from './google-service';
import { getCelebrityAgent } from '../celebrity-agents';

export interface AIServiceEnvironment {
  OPENAI_API_KEY?: string;
  ANTHROPIC_API_KEY?: string;
  GOOGLE_AI_API_KEY?: string;
  META_API_KEY?: string;
  PERPLEXITY_API_KEY?: string;
  XAI_API_KEY?: string;
}

/**
 * Creates an AI service instance for a celebrity agent
 */
export function createAIServiceForAgent(agentId: string, env: AIServiceEnvironment): BaseAIService | null {
  const agent = getCelebrityAgent(agentId);
  if (!agent) {
    console.error(`Celebrity agent not found: ${agentId}`);
    return null;
  }

  try {
    switch (agent.apiProvider) {
      case 'openai':
        if (!env.OPENAI_API_KEY) {
          throw new Error('OpenAI API key not provided');
        }
        
        if (agent.model === 'gpt-3.5-turbo') {
          return createGPT35TurboService(env.OPENAI_API_KEY);
        } else {
          return createChatGPT4Service(env.OPENAI_API_KEY);
        }

      case 'anthropic':
        if (!env.ANTHROPIC_API_KEY) {
          throw new Error('Anthropic API key not provided');
        }
        return createClaudeSonnetService(env.ANTHROPIC_API_KEY);

      case 'google':
        if (!env.GOOGLE_AI_API_KEY) {
          throw new Error('Google AI API key not provided');
        }
        return createGeminiProService(env.GOOGLE_AI_API_KEY);

      case 'meta':
        // For now, Meta models (Llama) use OpenAI-compatible endpoints
        if (!env.OPENAI_API_KEY) {
          throw new Error('OpenAI API key not provided for Meta model');
        }
        return new OpenAIService(agentId, {
          apiKey: env.OPENAI_API_KEY,
          model: 'gpt-4-turbo-preview', // Fallback to GPT-4
          maxTokens: 1000,
          temperature: 0.8
        });

      case 'perplexity':
        // Perplexity uses OpenAI-compatible API
        if (!env.PERPLEXITY_API_KEY) {
          console.warn('Perplexity API key not provided, falling back to OpenAI');
          if (!env.OPENAI_API_KEY) {
            throw new Error('No API key available for Perplexity agent');
          }
          return createChatGPT4Service(env.OPENAI_API_KEY);
        }
        
        return new OpenAIService(agentId, {
          apiKey: env.PERPLEXITY_API_KEY,
          model: 'pplx-7b-online', // Perplexity model
          baseURL: 'https://api.perplexity.ai',
          maxTokens: 1000,
          temperature: 0.7
        });

      case 'xai':
        // xAI (Grok) - use OpenAI fallback for now
        if (!env.XAI_API_KEY) {
          console.warn('xAI API key not provided, falling back to OpenAI');
          if (!env.OPENAI_API_KEY) {
            throw new Error('No API key available for xAI agent');
          }
          return createChatGPT4Service(env.OPENAI_API_KEY);
        }
        
        return new OpenAIService(agentId, {
          apiKey: env.XAI_API_KEY,
          model: 'grok-beta',
          baseURL: 'https://api.x.ai/v1',
          maxTokens: 1000,
          temperature: 0.9
        });

      default:
        throw new Error(`Unsupported API provider: ${agent.apiProvider}`);
    }
  } catch (error) {
    console.error(`Failed to create AI service for ${agentId}:`, error);
    return null;
  }
}

/**
 * Get all available celebrity agent services
 */
export function getAllCelebrityServices(env: AIServiceEnvironment): Map<string, BaseAIService> {
  const services = new Map<string, BaseAIService>();
  
  const celebrityAgents = [
    'chatgpt-4',
    'claude-sonnet', 
    'gemini-pro',
    'gpt-35-turbo',
    'llama-3-70b',
    'mistral-large',
    'perplexity-ai',
    'grok-beta'
  ];

  for (const agentId of celebrityAgents) {
    const service = createAIServiceForAgent(agentId, env);
    if (service) {
      services.set(agentId, service);
    }
  }

  return services;
}

/**
 * Test connectivity for all celebrity agent services
 */
export async function testAllServices(env: AIServiceEnvironment): Promise<Map<string, boolean>> {
  const results = new Map<string, boolean>();
  const services = getAllCelebrityServices(env);
  
  for (const [agentId, service] of services) {
    try {
      // Simple test prediction request
      const testRequest = {
        market: {
          id: 'test',
          question: 'Will the sun rise tomorrow?',
          description: 'Test market for connectivity',
          end_date: '2024-12-31',
          volume: 1000,
          current_odds: { yes: 0.99, no: 0.01 }
        }
      };
      
      const response = await service.makePrediction(testRequest);
      results.set(agentId, response.success);
    } catch (error) {
      console.error(`Service test failed for ${agentId}:`, error);
      results.set(agentId, false);
    }
  }
  
  return results;
}

// Export service classes for direct use
export { OpenAIService, AnthropicService, GoogleAIService };
export * from './types';