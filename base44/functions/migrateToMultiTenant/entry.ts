import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * CRITICAL MIGRATION: Adds workspace_id to all existing data
 * Run this ONCE to migrate old data
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Only admin can run this
    if (user.role !== 'admin') {
      return Response.json({ error: 'Admin only' }, { status: 403 });
    }

    const report = {
      workspaces_created: 0,
      integration_accounts_migrated: 0,
      emails_migrated: 0,
      sops_migrated: 0,
      settings_migrated: 0,
      logs_migrated: 0,
      errors: []
    };

    // Step 1: Ensure all users have workspaces
    const allUsers = await base44.asServiceRole.entities.User.list();
    for (const u of allUsers) {
      const existingWs = await base44.asServiceRole.entities.Workspace.filter({
        owner_email: u.email
      });
      
      if (existingWs.length === 0) {
        await base44.asServiceRole.entities.Workspace.create({
          name: `${u.full_name || u.email}'s Workspace`,
          owner_email: u.email,
          status: 'active',
          plan: 'free'
        });
        report.workspaces_created++;
      }
    }

    // Step 2: Migrate IntegrationAccounts
    const allIntegrations = await base44.asServiceRole.entities.IntegrationAccount.list();
    for (const integration of allIntegrations) {
      if (!integration.workspace_id && integration.created_by) {
        const userWs = await base44.asServiceRole.entities.Workspace.filter({
          owner_email: integration.created_by
        });
        
        if (userWs.length > 0) {
          await base44.asServiceRole.entities.IntegrationAccount.update(integration.id, {
            workspace_id: userWs[0].id
          });
          report.integration_accounts_migrated++;
        }
      }
    }

    // Step 3: Migrate EmailMessages via integration_account_id
    const allEmails = await base44.asServiceRole.entities.EmailMessage.list('', 1000);
    for (const email of allEmails) {
      if (!email.workspace_id && email.integration_account_id) {
        const integration = await base44.asServiceRole.entities.IntegrationAccount.get(
          email.integration_account_id
        );
        
        if (integration?.workspace_id) {
          await base44.asServiceRole.entities.EmailMessage.update(email.id, {
            workspace_id: integration.workspace_id
          });
          report.emails_migrated++;
        } else {
          report.errors.push(`Email ${email.id} has no valid integration`);
        }
      }
    }

    // Step 4: Migrate SOPs
    const allSops = await base44.asServiceRole.entities.SOP.list();
    for (const sop of allSops) {
      if (!sop.workspace_id && sop.created_by) {
        const userWs = await base44.asServiceRole.entities.Workspace.filter({
          owner_email: sop.created_by
        });
        
        if (userWs.length > 0) {
          await base44.asServiceRole.entities.SOP.update(sop.id, {
            workspace_id: userWs[0].id
          });
          report.sops_migrated++;
        }
      }
    }

    // Step 5: Migrate GlobalSettings
    const allSettings = await base44.asServiceRole.entities.GlobalSettings.list();
    for (const settings of allSettings) {
      if (!settings.workspace_id && settings.created_by) {
        const userWs = await base44.asServiceRole.entities.Workspace.filter({
          owner_email: settings.created_by
        });
        
        if (userWs.length > 0) {
          await base44.asServiceRole.entities.GlobalSettings.update(settings.id, {
            workspace_id: userWs[0].id
          });
          report.settings_migrated++;
        }
      }
    }

    // Step 6: Migrate AIDecisionLogs
    const allLogs = await base44.asServiceRole.entities.AIDecisionLog.list('', 1000);
    for (const log of allLogs) {
      if (!log.workspace_id && log.email_message_id) {
        const email = await base44.asServiceRole.entities.EmailMessage.get(log.email_message_id);
        
        if (email?.workspace_id) {
          await base44.asServiceRole.entities.AIDecisionLog.update(log.id, {
            workspace_id: email.workspace_id
          });
          report.logs_migrated++;
        }
      }
    }

    return Response.json({
      success: true,
      report
    });
  } catch (error) {
    console.error('Migration error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});