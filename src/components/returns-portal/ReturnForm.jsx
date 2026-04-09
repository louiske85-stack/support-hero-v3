import React from 'react';
import { useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UploadCloud } from 'lucide-react';

export default function ReturnForm({ onSubmitted, defaults }) {
  const [form, setForm] = React.useState({
    order_number: defaults?.order_number || '',
    email: defaults?.email || '',
    full_name: '',
    phone: '',
    preferred_resolution: 'refund',
    reason: 'wrong_size',
    description: '',
    photos: [],
  });

  const createMutation = useMutation({
    mutationFn: (payload) => base44.entities.ReturnRequest.create(payload),
    onSuccess: (data) => onSubmitted?.(data),
  });

  const onFileChange = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const urls = [];
    for (const f of files) {
      const { file_url } = await base44.integrations.Core.UploadFile({ file: f });
      urls.push(file_url);
    }
    setForm((v) => ({ ...v, photos: [...v.photos, ...urls] }));
  };

  const removePhoto = (url) => {
    setForm((v) => ({ ...v, photos: v.photos.filter((p) => p !== url) }));
  };

  const onSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate({ ...form, status: 'Submitted' });
  };

  return (
    <Card>
      <CardContent className="p-6">
        <form onSubmit={onSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Bestellnummer</Label>
              <Input
                value={form.order_number}
                onChange={(e) => setForm({ ...form, order_number: e.target.value })}
                placeholder="#12345"
                required
              />
            </div>
            <div>
              <Label>E-Mail</Label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="kunde@example.com"
                required
              />
            </div>
            <div>
              <Label>Vollständiger Name (optional)</Label>
              <Input
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                placeholder="Max Mustermann"
              />
            </div>
            <div>
              <Label>Telefon (optional)</Label>
              <Input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+49 ..."
              />
            </div>
            <div>
              <Label>Bevorzugte Lösung</Label>
              <Select
                value={form.preferred_resolution}
                onValueChange={(v) => setForm({ ...form, preferred_resolution: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="refund">Rückerstattung</SelectItem>
                  <SelectItem value="replacement">Ersatzlieferung</SelectItem>
                  <SelectItem value="store_credit">Gutschrift</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Grund</Label>
              <Select value={form.reason} onValueChange={(v) => setForm({ ...form, reason: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="wrong_size">Falsche Größe</SelectItem>
                  <SelectItem value="defective">Defekt</SelectItem>
                  <SelectItem value="changed_mind">Anders entschieden</SelectItem>
                  <SelectItem value="wrong_item">Falscher Artikel</SelectItem>
                  <SelectItem value="other">Sonstiges</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label>Beschreibung</Label>
            <Textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Beschreiben Sie kurz das Problem..."
              className="min-h-28"
            />
          </div>

          <div>
            <Label>Fotos (optional)</Label>
            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-md border cursor-pointer hover:bg-slate-50">
                <UploadCloud className="w-4 h-4 text-slate-600" />
                <span className="text-sm">Dateien auswählen</span>
                <input type="file" className="hidden" multiple accept="image/*" onChange={onFileChange} />
              </label>
              {createMutation.isPending && (
                <span className="text-xs text-slate-500">Lädt hoch...</span>
              )}
            </div>
            {form.photos.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-3">
                {form.photos.map((url) => (
                  <div key={url} className="relative group">
                    <img src={url} alt="upload" className="h-20 w-20 object-cover rounded-md border" />
                    <button
                      type="button"
                      onClick={() => removePhoto(url)}
                      className="absolute -top-2 -right-2 bg-white border rounded-full text-xs px-1.5 py-0.5 opacity-0 group-hover:opacity-100"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Button type="submit" className="w-full md:w-auto" disabled={createMutation.isPending}>
            {createMutation.isPending ? 'Wird gesendet...' : 'Anfrage senden'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}