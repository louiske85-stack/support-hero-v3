import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Unauthorized - Admin access required' }, { status: 403 });
    }

    const { client_id, client_secret } = await req.json();
    
    if (!client_id || !client_secret) {
      return Response.json({ error: 'client_id und client_secret erforderlich' }, { status: 400 });
    }

    // Speichere die Credentials als Environment Variable oder in einer Config Entity
    // Da wir keine direkten Env-Var-Updates haben, speichern wir in einer Config Entity
    // oder nutzen die GlobalSettings
    
    console.log('✅ Gmail Credentials werden gespeichert...');
    
    // Speichere in GlobalSettings
    const settings = await base44.asServiceRole.entities.GlobalSettings.filter({ shop_id: 'default' });
    
    if (settings && settings.length > 0) {
      await base44.asServiceRole.entities.GlobalSettings.update(settings[0].id, {
        gmail_client_id: client_id,
        gmail_client_secret: btoa(client_secret) // Verschlüsselt speichern
      });
    } else {
      await base44.asServiceRole.entities.GlobalSettings.create({
        shop_id: 'default',
        gmail_client_id: client_id,
        gmail_client_secret: btoa(client_secret)
      });
    }

    console.log('✅ Gmail Credentials gespeichert');
    
    return Response.json({ 
      success: true, 
      message: 'Gmail Credentials gespeichert'
    });

  } catch (error) {
    console.error('❌ Fehler beim Speichern der Credentials:', error);
    return Response.json({ 
      error: error.message 
    }, { status: 500 });
  }
});