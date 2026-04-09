import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * CRITICAL: Ensures every user has a workspace
 * Returns workspace_id for current user
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if workspace exists for this user
    const existingWorkspaces = await base44.entities.Workspace.filter({
      owner_email: user.email
    });

    let workspace;
    if (existingWorkspaces.length > 0) {
      workspace = existingWorkspaces[0];
    } else {
      // Create workspace
      workspace = await base44.entities.Workspace.create({
        name: `${user.full_name || user.email}'s Workspace`,
        owner_email: user.email,
        status: 'active',
        plan: 'free'
      });
      console.log(`Created workspace ${workspace.id} for ${user.email}`);
    }

    return Response.json({
      workspace_id: workspace.id,
      workspace
    });
  } catch (error) {
    console.error('ensureWorkspace error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});