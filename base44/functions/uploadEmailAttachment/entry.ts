import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('file');
    const email_message_id = formData.get('email_message_id');
    const workspace_id = formData.get('workspace_id');

    if (!file || !email_message_id || !workspace_id) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Upload file
    const uploadResult = await base44.integrations.Core.UploadFile({ file });
    const file_url = uploadResult.file_url;

    // Create attachment record
    const attachment = await base44.entities.EmailAttachment.create({
      workspace_id,
      email_message_id,
      filename: file.name,
      file_url,
      file_size: file.size,
      mime_type: file.type || 'application/octet-stream'
    });

    return Response.json({
      success: true,
      attachment_id: attachment.id,
      file_url
    });

  } catch (error) {
    console.error('Upload attachment error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});