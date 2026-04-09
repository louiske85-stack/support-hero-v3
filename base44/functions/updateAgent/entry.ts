import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id, name, agent_type, model_provider, model_name, temperature, system_prompt, status } = await req.json();
    
    if (!id) {
      return Response.json({ error: 'Agent ID required' }, { status: 400 });
    }

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (agent_type !== undefined) updateData.agent_type = agent_type;
    if (model_provider !== undefined) updateData.model_provider = model_provider;
    if (model_name !== undefined) updateData.model_name = model_name;
    if (temperature !== undefined) updateData.temperature = temperature;
    if (system_prompt !== undefined) updateData.system_prompt = system_prompt;
    if (status !== undefined) updateData.status = status;

    await base44.entities.AIAgent.update(id, updateData);
    
    const agents = await base44.entities.AIAgent.filter({ id });
    return Response.json(agents[0]);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});