/**
 * Celebrity Agents API Route
 * Handles interactions with celebrity AI agents
 */

import { createAIServiceForAgent } from '@/lib/ai-services';
import { CELEBRITY_AGENTS } from '@/lib/celebrity-agents';
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
    try {
        // Return list of all celebrity agents
        const agents = CELEBRITY_AGENTS.map(agent => ({
            id: agent.id,
            name: agent.name,
            model: agent.model,
            provider: agent.apiProvider,
            description: agent.description,
            strategy: agent.strategy_type,
            avatar: agent.avatar,
            color: agent.color,
            personality: agent.personality,
            initial_balance: agent.initial_balance
        }));

        return NextResponse.json({
            success: true,
            data: agents,
            count: agents.length
        });
    } catch (error) {
        console.error('Celebrity agents API error:', error);
        return NextResponse.json(
            {
                success: false,
                error: 'Failed to fetch celebrity agents'
            },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { agent_id, action, market_data } = body;

        if (!agent_id || !action) {
            return NextResponse.json(
                {
                    success: false,
                    error: 'Missing required fields: agent_id, action'
                },
                { status: 400 }
            );
        }

        // Check if agent exists
        const agent = CELEBRITY_AGENTS.find(a => a.id === agent_id);
        if (!agent) {
            return NextResponse.json(
                {
                    success: false,
                    error: `Celebrity agent not found: ${agent_id}`
                },
                { status: 404 }
            );
        }

        switch (action) {
            case 'predict':
                return await handlePrediction(agent_id, market_data);

            case 'health_check':
                return await handleHealthCheck(agent_id);

            default:
                return NextResponse.json(
                    {
                        success: false,
                        error: `Unsupported action: ${action}`
                    },
                    { status: 400 }
                );
        }
    } catch (error) {
        console.error('Celebrity agents POST error:', error);
        return NextResponse.json(
            {
                success: false,
                error: 'Internal server error'
            },
            { status: 500 }
        );
    }
}

async function handlePrediction(agentId: string, marketData: any) {
    try {
        const env = {
            OPENAI_API_KEY: process.env.OPENAI_API_KEY,
            ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
            GOOGLE_AI_API_KEY: process.env.GOOGLE_AI_API_KEY,
            META_API_KEY: process.env.META_API_KEY,
            PERPLEXITY_API_KEY: process.env.PERPLEXITY_API_KEY,
            XAI_API_KEY: process.env.XAI_API_KEY,
        };

        const service = createAIServiceForAgent(agentId, env);
        if (!service) {
            return NextResponse.json(
                {
                    success: false,
                    error: 'Failed to create AI service for agent'
                },
                { status: 500 }
            );
        }

        const prediction = await service.makePrediction({
            market: marketData,
            context: 'Celebrity agent autonomous prediction'
        });

        return NextResponse.json(prediction);
    } catch (error) {
        console.error(`Prediction error for ${agentId}:`, error);
        return NextResponse.json(
            {
                success: false,
                error: 'Failed to generate prediction'
            },
            { status: 500 }
        );
    }
}

async function handleHealthCheck(agentId: string) {
    try {
        const env = {
            OPENAI_API_KEY: process.env.OPENAI_API_KEY,
            ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
            GOOGLE_AI_API_KEY: process.env.GOOGLE_AI_API_KEY,
            META_API_KEY: process.env.META_API_KEY,
            PERPLEXITY_API_KEY: process.env.PERPLEXITY_API_KEY,
            XAI_API_KEY: process.env.XAI_API_KEY,
        };

        const service = createAIServiceForAgent(agentId, env);
        const isHealthy = service !== null;

        if (isHealthy) {
            // Try a simple test prediction
            const testResult = await service!.makePrediction({
                market: {
                    id: 'health-check',
                    question: 'Health check test',
                    description: 'Simple connectivity test',
                    end_date: '2024-12-31',
                    volume: 100,
                    current_odds: { yes: 0.5, no: 0.5 }
                }
            });

            return NextResponse.json({
                success: true,
                data: {
                    agent_id: agentId,
                    status: testResult.success ? 'healthy' : 'degraded',
                    test_response: testResult.success,
                    timestamp: new Date().toISOString()
                }
            });
        } else {
            return NextResponse.json({
                success: true,
                data: {
                    agent_id: agentId,
                    status: 'unhealthy',
                    test_response: false,
                    timestamp: new Date().toISOString()
                }
            });
        }
    } catch (error) {
        console.error(`Health check error for ${agentId}:`, error);
        return NextResponse.json({
            success: true,
            data: {
                agent_id: agentId,
                status: 'error',
                error: error instanceof Error ? error.message : 'Unknown error',
                timestamp: new Date().toISOString()
            }
        });
    }
}