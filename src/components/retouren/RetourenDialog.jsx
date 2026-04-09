import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

export default function RetourenDialog({ retoure, open, onOpenChange, workspaceId }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({});

  useEffect(() => {
    if (retoure) {
      setFormData(retoure);
    }
  }, [retoure]);

  const updateMutation = useMutation({
    mutationFn: async (data) => {
      return await base44.entities.ReturnsSheet.update(retoure.id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['retouren', workspaceId]);
      toast.success('Retoure aktualisiert');
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error('Fehler beim Aktualisieren: ' + error.message);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    updateMutation.mutate(formData);
  };

  const handleProcessRefund = async () => {
    // Hier könnte die Shopify-Rückerstattungs-Integration angebunden werden
    toast.info('Rückerstattung wird verarbeitet...');
    updateMutation.mutate({ 
      ...formData, 
      execution_status: 'Completed' 
    });
  };

  if (!retoure) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Retoure bearbeiten #{retoure.refund_number}</DialogTitle>
          <DialogDescription>
            Bestellnummer: {retoure.order_number || 'N/A'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Customer Info */}
          <div className="space-y-2">
            <h3 className="font-semibold text-sm">Kundeninformationen</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="customer_name">Kundenname</Label>
                <Input
                  id="customer_name"
                  value={formData.customer_name || ''}
                  onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="customer_email">E-Mail</Label>
                <Input
                  id="customer_email"
                  type="email"
                  value={formData.customer_email || ''}
                  onChange={(e) => setFormData({ ...formData, customer_email: e.target.value })}
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Refund Details */}
          <div className="space-y-2">
            <h3 className="font-semibold text-sm">Rückerstattungsdetails</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="refund_type">Typ</Label>
                <Select
                  value={formData.refund_type || 'PartialRefund'}
                  onValueChange={(value) => setFormData({ ...formData, refund_type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PartialRefund">Teilrückerstattung</SelectItem>
                    <SelectItem value="FullRefund">Vollrückerstattung</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="refund_amount">Betrag (€)</Label>
                <Input
                  id="refund_amount"
                  type="number"
                  step="0.01"
                  value={formData.refund_amount || ''}
                  onChange={(e) => setFormData({ ...formData, refund_amount: parseFloat(e.target.value) })}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="refunded_product">Produkt</Label>
              <Input
                id="refunded_product"
                value={formData.refunded_product || ''}
                onChange={(e) => setFormData({ ...formData, refunded_product: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="reason">Grund</Label>
              <Textarea
                id="reason"
                value={formData.reason || ''}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                rows={3}
              />
            </div>
          </div>

          <Separator />

          {/* Status */}
          <div className="space-y-2">
            <h3 className="font-semibold text-sm">Status</h3>
            <div className="flex items-center gap-2">
              <Label>Aktueller Status:</Label>
              <Badge>
                {formData.execution_status || 'NotExecuted'}
              </Badge>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Abbrechen
            </Button>
            {formData.execution_status !== 'Completed' && (
              <Button type="button" onClick={handleProcessRefund} variant="default">
                Rückerstattung ausführen
              </Button>
            )}
            <Button type="submit">
              Speichern
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}