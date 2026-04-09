import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { shop_id } = await req.json();
    
    if (!shop_id) {
      return Response.json({ success: false, error: 'shop_id required' }, { status: 400 });
    }

    console.log('🔵 Loading Outlook credentials for shop:', shop_id);

    // Load Outlook credentials from GlobalSettings
    const settings = await base44.asServiceRole.entities.GlobalSettings.filter({ shop_id: 'default' });
    
    if (!settings || settings.length === 0 || !settings[0].outlook_credentials) {
      console.error('❌ No Outlook credentials found');
      return Response.json({ 
        success: false,
        error: 'Outlook OAuth nicht konfiguriert. Bitte konfiguriere die Outlook Credentials in den Einstellungen.' 
      }, { status: 400 });
    }

    const creds = JSON.parse(atob(settings[0].outlook_credentials));
    const { client_id, redirect_uri } = creds;

    if (!client_id || !redirect_uri) {
      console.error('❌ Incomplete credentials');
      return Response.json({ 
        success: false,
        error: 'Outlook Credentials unvollständig. Bitte Client ID und Redirect URI in den Einstellungen eintragen.' 
      }, { status: 400 });
    }

    const scopes = [
      'openid',
      'profile',
      'email',
      'offline_access',
      'https://graph.microsoft.com/Mail.ReadWrite',
      'https://graph.microsoft.com/Mail.Send'
    ].join(' ');

    const authUrl = `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?` +
      `client_id=${client_id}&` +
      `response_type=code&` +
      `redirect_uri=${encodeURIComponent(redirect_uri)}&` +
      `response_mode=query&` +
      `scope=${encodeURIComponent(scopes)}&` +
      `state=${shop_id}`;

    console.log('✅ Outlook connect initiated for:', shop_id);
    console.log('✅ Auth URL generated');

    await base44.asServiceRole.entities.IntegrationEventLog.create({
      shop_id,
      provider: 'Outlook',
      event_type: 'CONNECT_CLICK',
      status: 'success',
      payload_json: { redirect_uri, has_auth_url: true }
    });

    return Response.json({ 
      success: true,
      auth_url: authUrl,
      redirect_uri: redirect_uri
    });

  } catch (error) {
    console.error('❌ Outlook connect error:', error);
    return Response.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 });
  }
});