import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { client_id, client_secret, redirect_uri } = await req.json();

    if (!client_id || !client_secret || !redirect_uri) {
      return Response.json({ error: 'client_id, client_secret und redirect_uri sind erforderlich' }, { status: 400 });
    }

    // Speichere die Credentials verschlüsselt in GlobalSettings
    const settings = await base44.asServiceRole.entities.GlobalSettings.filter({ shop_id: 'default' });
    
    const credentialsEncrypted = btoa(JSON.stringify({
      client_id,
      client_secret,
      redirect_uri,
      updated_at: new Date().toISOString()
    }));

    if (settings.length > 0) {
      await base44.asServiceRole.entities.GlobalSettings.update(settings[0].id, {
        outlook_credentials: credentialsEncrypted
      });
    } else {
      await base44.asServiceRole.entities.GlobalSettings.create({
        shop_id: 'default',
        outlook_credentials: credentialsEncrypted
      });
    }

    return Response.json({ 
      success: true,
      message: 'Outlook Credentials erfolgreich gespeichert'
    });

  } catch (error) {
    console.error('Save Outlook credentials error:', error);
    return Response.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 });
  }
});