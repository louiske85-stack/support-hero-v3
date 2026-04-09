import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { version_a_id, version_b_id } = await req.json();
    
    if (!version_a_id || !version_b_id) {
      return Response.json({ error: 'Both version IDs required' }, { status: 400 });
    }

    const versionA = await base44.entities.SOPVersion.get(version_a_id);
    const versionB = await base44.entities.SOPVersion.get(version_b_id);

    if (!versionA || !versionB) {
      return Response.json({ error: 'Version not found' }, { status: 404 });
    }

    // Simple field-by-field comparison
    const differences = [];

    const compareField = (field, labelA, labelB) => {
      const valA = JSON.stringify(versionA[field]);
      const valB = JSON.stringify(versionB[field]);
      
      if (valA !== valB) {
        differences.push({
          field,
          old_value: versionA[field],
          new_value: versionB[field],
          old_label: labelA,
          new_label: labelB
        });
      }
    };

    compareField('title', `v${versionA.version_number}`, `v${versionB.version_number}`);
    compareField('description', `v${versionA.version_number}`, `v${versionB.version_number}`);
    compareField('coverage_criteria', `v${versionA.version_number}`, `v${versionB.version_number}`);
    compareField('allowed_actions', `v${versionA.version_number}`, `v${versionB.version_number}`);
    compareField('constraints', `v${versionA.version_number}`, `v${versionB.version_number}`);
    compareField('auto_send_allowed', `v${versionA.version_number}`, `v${versionB.version_number}`);
    compareField('auto_send_confidence_threshold', `v${versionA.version_number}`, `v${versionB.version_number}`);
    compareField('response_template', `v${versionA.version_number}`, `v${versionB.version_number}`);

    return Response.json({
      success: true,
      version_a: {
        version_number: versionA.version_number,
        created_date: versionA.created_date,
        changed_by: versionA.changed_by
      },
      version_b: {
        version_number: versionB.version_number,
        created_date: versionB.created_date,
        changed_by: versionB.changed_by
      },
      differences,
      has_changes: differences.length > 0
    });

  } catch (error) {
    console.error('Compare versions error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});