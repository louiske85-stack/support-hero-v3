import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id, is_active } = await req.json();
    
    if (!id || is_active === undefined) {
      return Response.json({ error: 'ID and is_active required' }, { status: 400 });
    }

    await base44.entities.FunctionCall.update(id, { is_active });
    
    const functionCalls = await base44.entities.FunctionCall.filter({ id });
    return Response.json(functionCalls[0]);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});