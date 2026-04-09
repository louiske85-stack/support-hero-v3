import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Upload, Paperclip, X, File, Image, FileText, Download } from 'lucide-react';
import { toast } from 'sonner';

const getFileIcon = (mimeType) => {
  if (mimeType.startsWith('image/')) return Image;
  if (mimeType.includes('pdf')) return FileText;
  return File;
};

export default function AttachmentUploader({ emailId, workspaceId, existingAttachments = [], onUploadComplete }) {
  const [uploading, setUploading] = useState(false);
  const [attachments, setAttachments] = useState(existingAttachments);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('email_message_id', emailId);
      formData.append('workspace_id', workspaceId);

      const response = await base44.functions.invoke('uploadEmailAttachment', formData);
      
      const newAttachment = {
        id: response.data.attachment_id,
        filename: file.name,
        file_url: response.data.file_url,
        file_size: file.size,
        mime_type: file.type
      };

      setAttachments(prev => [...prev, newAttachment]);
      if (onUploadComplete) onUploadComplete(newAttachment);
      toast.success(`${file.name} hochgeladen`);
    } catch (error) {
      toast.error('Upload fehlgeschlagen: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = async (attachmentId) => {
    try {
      await base44.entities.EmailAttachment.delete(attachmentId);
      setAttachments(prev => prev.filter(a => a.id !== attachmentId));
      toast.success('Anhang entfernt');
    } catch (error) {
      toast.error('Fehler beim Entfernen');
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="space-y-3">
      {/* Upload Button */}
      <div>
        <input
          type="file"
          id={`file-upload-${emailId}`}
          className="hidden"
          onChange={handleFileUpload}
          disabled={uploading}
        />
        <label htmlFor={`file-upload-${emailId}`}>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={uploading}
            asChild
          >
            <span>
              {uploading ? (
                <>
                  <Upload className="w-4 h-4 mr-2 animate-pulse" />
                  Wird hochgeladen...
                </>
              ) : (
                <>
                  <Paperclip className="w-4 h-4 mr-2" />
                  Anhang hinzufügen
                </>
              )}
            </span>
          </Button>
        </label>
      </div>

      {/* Attachments List */}
      {attachments.length > 0 && (
        <div className="space-y-2">
          {attachments.map((attachment) => {
            const FileIcon = getFileIcon(attachment.mime_type);
            
            return (
              <Card key={attachment.id} className="p-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-slate-100 rounded flex items-center justify-center shrink-0">
                    <FileIcon className="w-4 h-4 text-slate-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {attachment.filename}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatFileSize(attachment.file_size)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => window.open(attachment.file_url, '_blank')}
                    >
                      <Download className="w-3 h-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-red-500 hover:text-red-600"
                      onClick={() => handleRemove(attachment.id)}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}