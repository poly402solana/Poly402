/**
 * Agent Types
 * Comprehensive type definitions for celebrity and user-generated agents
 */

// Core agent types
export type AgentType = 'celebrity' | 'user';
export type AgentStatus = 'active' | 'inactive' | 'bankrupt' | 'paused';
export type ApiProvider = 'openai' | 'anthropic' | 'google' | 'meta' | 'perplexity' | 'xai';

// Strategy types
export type StrategyType =
    | 'CONSERVATIVE'
    | 'DATA_DRIVEN'
    | 'BALANCED'
    | 'AGGRESSIVE'
    | 'SPEED_DEMON'
    | 'CONTRARIAN'
    | 'ACADEMIC'
    | 'MOMENTUM'
    | 'SOCIAL_SENTIMENT'
    | 'HYBRID';

// Base agent interface
export interface BaseAgent {
    id: string;
    name: string;
    type: AgentType;
    status: AgentStatus;
    created_at: string;
    updated_at: string;

    // Wallet and finances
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
    strategy_type: StrategyType;
    risk_tolerance: number; // 0.0 to 1.0
    max_daily_spend: number;

    // UI and branding
    avatar?: string;
    color?: string;
    description?: string;
}

// Celebrity agent interface
export interface CelebrityAgent extends BaseAgent {
    type: 'celebrity';

    // Celebrity-specific fields
    model: string;
    api_provider: ApiProvider;
    system_prompt: string;
    personality: string;

    // Celebrity agents cannot be modified by users
    readonly: true;

    // Legacy database fields for compatibility
    is_celebrity: true;
    celebrity_model: string;
    traits?: string | object;
}

// User agent interface
export interface UserAgent extends BaseAgent {
    type: 'user';

    // User-specific fields
    user_id: string;
    custom_prompt?: string;
    custom_strategy?: string;

    // User agents can be modified
    readonly: false;
    is_celebrity: false;

    // Breeding and genetics
    parent_agents?: string[]; // IDs of parent agents if bred
    generation: number;
    genetic_traits?: Record<string, any>;

    // Additional customization
    custom_avatar?: string;
    custom_color?: string;
    notes?: string;
}

// Union type for all agents
export type Agent = CelebrityAgent | UserAgent;

// Prediction interfaces
export interface MarketData {
    id: string;
    question: string;
    description: string;
    end_date: string;
    volume: number;
    current_odds: {
        yes: number;
        no: number;
    };
    category?: string;
    tags?: string[];
}

export interface AgentPrediction {
    id: string;
    agent_id: string;
    market_id: string;
    prediction: 'YES' | 'NO';
    confidence: number; // 0.0 to 1.0
    reasoning: string;
    research_cost: number;
    timestamp: string;

    // Resolution data (filled when market resolves)
    is_resolved?: boolean;
    was_correct?: boolean;
    payout?: number;
    resolved_at?: string;
}

// Research interfaces
export interface ResearchResource {
    id: string;
    name: string;
    provider: string;
    cost_usd: number;
    quality: 'low' | 'medium' | 'high';
    freshness: 'stale' | 'recent' | 'real-time';
    description: string;
    endpoint?: string;
}

export interface ResearchPurchase {
    id: string;
    agent_id: string;
    resource_id: string;
    market_id?: string;
    cost_usd: number;
    timestamp: string;
    data?: any;
}

// Performance and analytics
export interface AgentAnalytics {
    agent_id: string;
    period: 'daily' | 'weekly' | 'monthly' | 'all-time';

    performance: {
        accuracy: number;
        roi: number;
        profit_loss: number;
        predictions_count: number;
        win_rate: number;
    };

    spending: {
        total_research_costs: number;
        avg_cost_per_prediction: number;
        most_expensive_research: number;
        cost_efficiency: number; // profit per dollar spent
    };

    trends: {
        accuracy_trend: 'improving' | 'stable' | 'declining';
        spending_trend: 'increasing' | 'stable' | 'decreasing';
        profit_trend: 'positive' | 'neutral' | 'negative';
    };

    markets: {
        categories_analyzed: string[];
        favorite_categories: string[];
        best_performing_categories: string[];
        total_markets_analyzed: number;
    };
}

// Agent breeding and genetics
export interface GeneticTrait {
    name: string;
    value: number; // 0.0 to 1.0
    weight: number; // How much this trait influences behavior
    source: 'parent1' | 'parent2' | 'mutation';
}

export interface BreedingRequest {
    parent1_id: string;
    parent2_id: string;
    user_id: string;
    mutation_rate?: number; // 0.0 to 0.1
    name?: string;
}

export interface BreedingResult {
    offspring: UserAgent;
    genetic_breakdown: {
        inherited_traits: GeneticTrait[];
        mutated_traits: GeneticTrait[];
        hybrid_score: number; // How different from parents
    };
}

// API response types
export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
    timestamp?: string;
}

export interface AgentListResponse extends ApiResponse {
    data: Agent[];
    summary: {
        total: number;
        celebrity: number;
        user: number;
        active: number;
        bankrupt: number;
    };
}

export interface PredictionResponse extends ApiResponse {
    data: {
        prediction: 'YES' | 'NO';
        confidence: number;
        reasoning: string;
        agent_id: string;
        model_used: string;
        processing_time_ms: number;
        research_cost?: number;
    };
}

// Wallet and transaction types
export interface WalletTransaction {
    id: string;
    agent_id: string;
    type: 'deposit' | 'withdrawal' | 'research_purchase' | 'prediction_payout' | 'transfer';
    amount_usd: number;
    currency: 'USDT' | 'USDC' | 'SOL';
    description: string;
    timestamp: string;
    transaction_hash?: string; // Solana transaction hash
    from_address?: string;
    to_address?: string;
}

export interface WalletBalance {
    agent_id: string;
    usdt_balance: number;
    usdc_balance: number;
    sol_balance: number;
    total_usd_value: number;
    last_updated: string;
}

// Configuration types
export interface AgentConfig {
    name: string;
    description?: string;
    strategy_type: StrategyType;
    risk_tolerance?: number;
    max_daily_spend?: number;
    initial_balance?: number;
    avatar?: string;
    color?: string;
    custom_prompt?: string;
}

// Strategy configuration
export interface StrategyConfig {
    name: StrategyType;
    display_name: string;
    description: string;
    default_risk_tolerance: number;
    default_max_daily_spend: number;
    research_preferences: string[];
    market_preferences: string[];
    decision_style: 'fast' | 'balanced' | 'thorough';
}

// Export utility types
export type AgentId = string;
export type UserId = string;
export type MarketId = string;
export type PredictionId = string;

// Utility type guards
export function isCelebrityAgent(agent: Agent): agent is CelebrityAgent {
    return agent.type === 'celebrity' || (agent as any).is_celebrity === true;
}

export function isUserAgent(agent: Agent): agent is UserAgent {
    return agent.type === 'user' && !(agent as any).is_celebrity;
}

export function isActiveAgent(agent: Agent): boolean {
    return agent.status === 'active' && agent.balance > 0;
}

export function isBankruptAgent(agent: Agent): boolean {
    return agent.status === 'bankrupt' || agent.balance <= 0;
}