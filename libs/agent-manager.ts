/**
 * Enhanced Agent Management System
 * Handles both celebrity AI agents and user-generated agents
 */

export type AgentType = 'celebrity' | 'user';
export type AgentStatus = 'active' | 'inactive' | 'bankrupt' | 'paused';

export interface BaseAgent {
  id: string;
  name: string;
  type: AgentType;
  status: AgentStatus;
  created_at: string;
  updated_at: string;
  wallet_address?: string;
  balance: number;
  initial_balance: number;
  
  // Performance metrics
  accuracy: number;
  total_predictions: number;
  correct_predictions: number;
  total_spent: number;
  total_earned: number;
  net_profit: number;
  
  // Strategy and behavior
  strategy_type: string;
  risk_tolerance: number; // 0.0 to 1.0
  max_daily_spend: number;
  
  // UI and branding
  avatar?: string;
  color?: string;
  description?: string;
}

export interface CelebrityAgent extends BaseAgent {
  type: 'celebrity';
  
  // Celebrity-specific fields
  model: string;
  api_provider: 'openai' | 'anthropic' | 'google' | 'meta' | 'perplexity' | 'xai';
  system_prompt: string;
  personality: string;
  
  // Celebrity agents cannot be modified by users
  readonly: true;
}

export interface UserAgent extends BaseAgent {
  type: 'user';
  
  // User-specific fields
  user_id: string;
  custom_prompt?: string;
  custom_strategy?: string;
  
  // User agents can be modified
  readonly: false;
  
  // Breeding and genetics
  parent_agents?: string[]; // IDs of parent agents if bred
  generation: number;
  genetic_traits?: Record<string, any>;
}

export type Agent = CelebrityAgent | UserAgent;

/**
 * Agent Management Class
 */
export class AgentManager {
  /**
   * Get all agents (celebrity + user) for a user
   */
  static async getAllAgents(userId?: string): Promise<Agent[]> {
    // This would typically fetch from database
    // For now, return celebrity agents + user's agents
    
    const celebrityAgents = await this.getCelebrityAgents();
    
    if (userId) {
      const userAgents = await this.getUserAgents(userId);
      return [...celebrityAgents, ...userAgents];
    }
    
    return celebrityAgents;
  }
  
  /**
   * Get all celebrity agents
   */
  static async getCelebrityAgents(): Promise<CelebrityAgent[]> {
    // Convert celebrity agent configs to full agent objects
    const { CELEBRITY_AGENTS } = await import('../celebrity-agents');
    
    return CELEBRITY_AGENTS.map(celeb => ({
      id: celeb.id,
      name: celeb.name,
      type: 'celebrity' as const,
      status: 'active' as AgentStatus,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      balance: celeb.initial_balance,
      initial_balance: celeb.initial_balance,
      
      // Default performance metrics
      accuracy: 0.0,
      total_predictions: 0,
      correct_predictions: 0,
      total_spent: 0,
      total_earned: 0,
      net_profit: 0,
      
      // Strategy
      strategy_type: celeb.strategy_type,
      risk_tolerance: this.getRiskToleranceForStrategy(celeb.strategy_type),
      max_daily_spend: this.getMaxDailySpendForStrategy(celeb.strategy_type),
      
      // UI
      avatar: celeb.avatar,
      color: celeb.color,
      description: celeb.description,
      
      // Celebrity-specific
      model: celeb.model,
      api_provider: celeb.apiProvider,
      system_prompt: celeb.systemPrompt,
      personality: celeb.personality,
      readonly: true
    }));
  }
  
  /**
   * Get user's custom agents
   */
  static async getUserAgents(userId: string): Promise<UserAgent[]> {
    // This would fetch from database
    // For now, return empty array
    return [];
  }
  
  /**
   * Create new user agent
   */
  static async createUserAgent(userId: string, config: Partial<UserAgent>): Promise<UserAgent> {
    const newAgent: UserAgent = {
      id: `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: config.name || 'Custom Agent',
      type: 'user',
      status: 'active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      
      user_id: userId,
      balance: config.initial_balance || 1000,
      initial_balance: config.initial_balance || 1000,
      
      // Default metrics
      accuracy: 0.0,
      total_predictions: 0,
      correct_predictions: 0,
      total_spent: 0,
      total_earned: 0,
      net_profit: 0,
      
      // Strategy
      strategy_type: config.strategy_type || 'BALANCED',
      risk_tolerance: config.risk_tolerance || 0.5,
      max_daily_spend: config.max_daily_spend || 100,
      
      // UI
      avatar: config.avatar || '🤖',
      color: config.color || 'blue',
      description: config.description || 'User-created agent',
      
      // User-specific
      custom_prompt: config.custom_prompt,
      custom_strategy: config.custom_strategy,
      readonly: false,
      generation: 1,
      parent_agents: config.parent_agents || []
    };
    
    // Save to database here
    
    return newAgent;
  }
  
  /**
   * Update agent (only user agents can be updated)
   */
  static async updateAgent(agentId: string, updates: Partial<UserAgent>): Promise<Agent | null> {
    // Check if agent exists and is user-owned
    // Update in database
    // Return updated agent
    return null;
  }
  
  /**
   * Breed two agents to create offspring
   */
  static async breedAgents(parent1Id: string, parent2Id: string, userId: string): Promise<UserAgent> {
    // Get parent agents
    // Apply genetic algorithm
    // Create offspring with mixed traits
    
    const offspring: UserAgent = {
      id: `bred-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: `Hybrid Agent Gen-${Date.now().toString().slice(-4)}`,
      type: 'user',
      status: 'active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      
      user_id: userId,
      balance: 1000,
      initial_balance: 1000,
      
      // Default metrics
      accuracy: 0.0,
      total_predictions: 0,
      correct_predictions: 0,
      total_spent: 0,
      total_earned: 0,
      net_profit: 0,
      
      // Mixed strategy from parents
      strategy_type: 'HYBRID',
      risk_tolerance: 0.5,
      max_daily_spend: 150,
      
      // UI
      avatar: '🧬',
      color: 'purple',
      description: 'Bred from two successful agents',
      
      // Breeding-specific
      readonly: false,
      generation: 2, // Increment from parents
      parent_agents: [parent1Id, parent2Id]
    };
    
    return offspring;
  }
  
  /**
   * Deactivate bankrupt agents
   */
  static async handleBankruptcy(agentId: string): Promise<void> {
    // Update agent status to bankrupt
    // Log bankruptcy event
    // Notify user if it's their agent
  }
  
  /**
   * Get agent performance analytics
   */
  static async getAgentAnalytics(agentId: string): Promise<any> {
    // Return detailed performance metrics
    return {
      agent_id: agentId,
      performance: {
        accuracy: 0.75,
        roi: 1.2,
        profit_loss: 200,
        predictions_count: 50
      },
      spending: {
        research_costs: 300,
        avg_per_prediction: 6,
        most_expensive_research: 50
      },
      trends: {
        accuracy_trend: 'improving',
        spending_trend: 'stable',
        profit_trend: 'positive'
      }
    };
  }
  
  // Helper methods
  private static getRiskToleranceForStrategy(strategy: string): number {
    const riskMap: Record<string, number> = {
      'CONSERVATIVE': 0.2,
      'DATA_DRIVEN': 0.4,
      'BALANCED': 0.5,
      'AGGRESSIVE': 0.8,
      'SPEED_DEMON': 0.9,
      'CONTRARIAN': 0.7,
      'ACADEMIC': 0.3,
      'MOMENTUM': 0.6,
      'SOCIAL_SENTIMENT': 0.8
    };
    
    return riskMap[strategy] || 0.5;
  }
  
  private static getMaxDailySpendForStrategy(strategy: string): number {
    const spendMap: Record<string, number> = {
      'CONSERVATIVE': 50,
      'DATA_DRIVEN': 150,
      'BALANCED': 100,
      'AGGRESSIVE': 300,
      'SPEED_DEMON': 200,
      'CONTRARIAN': 120,
      'ACADEMIC': 250,
      'MOMENTUM': 180,
      'SOCIAL_SENTIMENT': 160
    };
    
    return spendMap[strategy] || 100;
  }
}

// Export as default
export default AgentManager;