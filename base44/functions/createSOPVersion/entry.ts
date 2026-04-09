import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { sop_id, change_summary } = await req.json();
    
    if (!sop_id) {
      return Response.json({ error: 'sop_id required' }, { status: 400 });
    }

    // Get current SOP
    const sop = await base44.entities.SOP.get(sop_id);
    if (!sop) {
      return Response.json({ error: 'SOP not found' }, { status: 404 });
    }

    // Get all versions for this SOP
    const existingVersions = await base44.asServiceRole.entities.SOPVersion.filter({
      sop_id
    });

    const newVersionNumber = existingVersions.length + 1;

    // Create version snapshot
    const versionData = {
      workspace_id: sop.workspace_id,
      sop_id: sop.id,
      version_number: newVersionNumber,
      title: sop.title,
      description: sop.description,
      coverage_criteria: sop.coverage_criteria,
      allowed_actions: sop.allowed_actions,
      constraints: sop.constraints,
      auto_send_allowed: sop.auto_send_allowed,
      auto_send_confidence_threshold: sop.auto_send_confidence_threshold,
      response_template: sop.response_template,
      escalation_rules: sop.escalation_rules,
      change_summary: change_summary || 'Version created',
      changed_by: user.email
    };

    const version = await base44.asServiceRole.entities.SOPVersion.create(versionData);

    // Update SOP version number
    await base44.entities.SOP.update(sop_id, {
      version: newVersionNumber
    });

    return Response.json({
      success: true,
      version_id: version.id,
      version_number: newVersionNumber
    });

  } catch (error) {
    console.error('Create version error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});