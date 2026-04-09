import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id, name, description, status } = await req.json();
    
    if (!id) {
      return Response.json({ error: 'Tag ID required' }, { status: 400 });
    }

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) updateData.status = status;

    await base44.entities.AIAgentTag.update(id, updateData);
    
    const tags = await base44.entities.AIAgentTag.filter({ id });
    return Response.json(tags[0]);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});