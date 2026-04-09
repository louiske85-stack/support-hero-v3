import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { agent_id, name, description, status } = await req.json();
    
    if (!agent_id || !name) {
      return Response.json({ error: 'agent_id and name required' }, { status: 400 });
    }

    const tag = await base44.entities.AIAgentTag.create({
      agent_id,
      name,
      description: description || '',
      status: status || 'draft'
    });

    return Response.json(tag);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});