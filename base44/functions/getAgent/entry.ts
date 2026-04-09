import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(req.url);
    const agentId = url.searchParams.get('id');
    
    if (!agentId) {
      return Response.json({ error: 'Agent ID required' }, { status: 400 });
    }

    // Get agent
    const agents = await base44.entities.AIAgent.filter({ id: agentId });
    if (!agents || agents.length === 0) {
      return Response.json({ error: 'Agent not found' }, { status: 404 });
    }
    const agent = agents[0];

    // Get related data
    const tags = await base44.entities.AIAgentTag.filter({ agent_id: agentId });
    const functionCalls = await base44.entities.FunctionCall.filter({ agent_id: agentId });
    const knowledgeSources = await base44.entities.KnowledgeSource.filter({ agent_id: agentId });

    return Response.json({
      ...agent,
      tags: tags || [],
      function_calls: functionCalls || [],
      knowledge_sources: knowledgeSources || []
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});