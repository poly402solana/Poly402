import AgentManager from '@/lib/agent-manager';
import { getCelebrityAgents, seedCelebrityAgents } from '@/lib/db/agents';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('user_id');
    const type = searchParams.get('type'); // 'celebrity', 'user', or 'all'
    const status = searchParams.get('status');

    // Handle legacy celebrity agents from database
    let celebrityAgents = getCelebrityAgents();

    // If no agents exist, seed them automatically
    if (celebrityAgents.length === 0) {
      console.log('No celebrity agents found, seeding database...');
      await seedCelebrityAgents();
      celebrityAgents = getCelebrityAgents();
    }

    // Format celebrity agents from database
    const formattedCelebrityAgents = celebrityAgents.map(agent => ({
      ...agent,
      type: 'celebrity' as const,
      traits: agent.traits ? JSON.parse(agent.traits) : null,
      is_celebrity: !!agent.is_celebrity,
      is_active: agent.balance > 0,
      is_bankrupt: agent.balance <= 0,
      readonly: true
    }));

    // Get enhanced agents based on type filter
    let agents;
    switch (type) {
      case 'celebrity':
        agents = formattedCelebrityAgents;
        break;
      case 'user':
        if (!userId) {
          return NextResponse.json(
            { success: false, error: 'user_id required for user agents' },
            { status: 400 }
          );
        }
        agents = await AgentManager.getUserAgents(userId);
        break;
      default:
        // Return both celebrity and user agents
        const userAgents = userId ? await AgentManager.getUserAgents(userId) : [];
        agents = [...formattedCelebrityAgents, ...userAgents];
        break;
    }

    // Filter by status if provided
    if (status) {
      agents = agents.filter(agent =>
        status === 'active' ? agent.is_active :
          status === 'bankrupt' ? agent.is_bankrupt :
            agent.status === status
      );
    }

    // Add summary statistics
    const summary = {
      total: agents.length,
      celebrity: agents.filter(a => a.type === 'celebrity' || a.is_celebrity).length,
      user: agents.filter(a => a.type === 'user' && !a.is_celebrity).length,
      active: agents.filter(a => a.is_active || a.status === 'active').length,
      bankrupt: agents.filter(a => a.is_bankrupt || a.status === 'bankrupt').length
    };

    return NextResponse.json({
      success: true,
      agents,
      summary,
      timestamp: new Date().toISOString()
    });

  } catch (error: any) {
    console.error('Error fetching agents:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, user_id, agent_config, parent1_id, parent2_id } = body;

    if (!action) {
      return NextResponse.json(
        { success: false, error: 'Missing required field: action' },
        { status: 400 }
      );
    }

    switch (action) {
      case 'create_user_agent':
        if (!user_id || !agent_config) {
          return NextResponse.json(
            { success: false, error: 'Missing user_id or agent_config' },
            { status: 400 }
          );
        }

        const newAgent = await AgentManager.createUserAgent(user_id, agent_config);
        return NextResponse.json({
          success: true,
          data: newAgent,
          message: 'User agent created successfully'
        });

      case 'breed_agents':
        if (!user_id || !parent1_id || !parent2_id) {
          return NextResponse.json(
            { success: false, error: 'Missing user_id, parent1_id, or parent2_id' },
            { status: 400 }
          );
        }

        const offspring = await AgentManager.breedAgents(parent1_id, parent2_id, user_id);
        return NextResponse.json({
          success: true,
          data: offspring,
          message: 'Agents bred successfully'
        });

      default:
        return NextResponse.json(
          { success: false, error: `Unsupported action: ${action}` },
          { status: 400 }
        );
    }
  } catch (error: any) {
    console.error('Agents POST error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error'
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { agent_id, updates } = body;

    if (!agent_id || !updates) {
      return NextResponse.json(
        { success: false, error: 'Missing agent_id or updates' },
        { status: 400 }
      );
    }

    const updatedAgent = await AgentManager.updateAgent(agent_id, updates);

    if (!updatedAgent) {
      return NextResponse.json(
        { success: false, error: 'Agent not found or cannot be updated (celebrity agents are readonly)' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: updatedAgent,
      message: 'Agent updated successfully'
    });
  } catch (error: any) {
    console.error('Agents PUT error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to update agent'
      },
      { status: 500 }
    );
  }
}
