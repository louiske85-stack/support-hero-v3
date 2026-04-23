import React, { useState, useEffect } from 'react';
import api from '@/api/apiClient';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Package, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

export default function RetourenAnmeldungPage() {
  const queryClient = useQueryClient();
  const [workspaceId, setWorkspaceId] = useState(null);
  const [formData, setFormData] = useState({
    order_number: '',
    customer_name: '',
    customer_email: '',
    refund_type: 'PartialRefund',
    refund_amount: '',
    refund_percentage: '',
    reason: '',
    refunded_product: '',
    returned_shipment: false,
  });

  useEffect(() => {
    const loadWorkspace = async () => {
      try {
        const user = await api.auth.me();
        const workspaces = await api.entities.Workspace.filter({ owner_email: user.email });
        if (workspaces.length > 0) {
          setWorkspaceId(workspaces[0].id);
        } else {
          const created = await api.entities.Workspace.create({
            owner_email: user.email,
            name: user.full_name || 'Mein Workspace',
          });
          setWorkspaceId(created.id);
        }
      } catch (error) {
        console.error('Error loading workspace:', error);
      }
    };
    loadWorkspace();
  }, []);

  const createMutation = useMutation({
    mutationFn: async (data) => {
      if (!workspaceId) throw new Error('Workspace nicht verfügbar — bitte Seite neu laden');
      // Get next refund number
      const existingReturns = await api.entities.ReturnsSheet.filter({ workspace_id: workspaceId });
      const nextRefundNumber = existingReturns.length + 1;

      return await api.entities.ReturnsSheet.create({
        workspace_id: workspaceId,
        refund_number: nextRefundNumber,
        ...data,
        request_date: new Date().toISOString(),
        execution_status: 'Pending',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['retouren', workspaceId]);
      toast.success('Retoure erfolgreich angemeldet');
      // Reset form
      setFormData({
        order_number: '',
        customer_name: '',
        customer_email: '',
        refund_type: 'PartialRefund',
        refund_amount: '',
        refund_percentage: '',
        reason: '',
        refunded_product: '',
        returned_shipment: false,
      });
    },
    onError: (error) => {
      toast.error('Fehler beim Anlegen der Retoure: ' + error.message);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.order_number || !formData.customer_email || !formData.refund_type) {
      toast.error('Bitte füllen Sie alle Pflichtfelder aus');
      return;
    }

    createMutation.mutate(formData);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Retoure anmelden</h1>
        <p className="text-slate-500 mt-1 text-sm">
          Erfassen Sie eine neue Rückerstattung
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            Retouren-Formular
          </CardTitle>
          <CardDescription>
            Alle mit * markierten Felder sind Pflichtfelder
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Customer Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-sm border-b pb-2">Kundeninformationen</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="customer_name">Kundenname</Label>
                  <Input
                    id="customer_name"
                    value={formData.customer_name}
                    onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                    placeholder="Max Mustermann"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customer_email">E-Mail *</Label>
                  <Input
                    id="customer_email"
                    type="email"
                    required
                    value={formData.customer_email}
                    onChange={(e) => setFormData({ ...formData, customer_email: e.target.value })}
                    placeholder="kunde@beispiel.de"
                  />
                </div>
              </div>
            </div>

            {/* Order Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-sm border-b pb-2">Bestellinformationen</h3>
              <div className="space-y-2">
                <Label htmlFor="order_number">Bestellnummer *</Label>
                <Input
                  id="order_number"
                  required
                  value={formData.order_number}
                  onChange={(e) => setFormData({ ...formData, order_number: e.target.value })}
                  placeholder="#12345"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="refunded_product">Produkt</Label>
                <Input
                  id="refunded_product"
                  value={formData.refunded_product}
                  onChange={(e) => setFormData({ ...formData, refunded_product: e.target.value })}
                  placeholder="Produktname"
                />
              </div>
            </div>

            {/* Refund Details */}
            <div className="space-y-4">
              <h3 className="font-semibold text-sm border-b pb-2">Rückerstattungsdetails</h3>
              <div className="space-y-2">
                <Label htmlFor="refund_type">Typ *</Label>
                <Select
                  value={formData.refund_type}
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="refund_amount">Betrag (€)</Label>
                  <Input
                    id="refund_amount"
                    type="number"
                    step="0.01"
                    value={formData.refund_amount}
                    onChange={(e) => setFormData({ ...formData, refund_amount: parseFloat(e.target.value) || '' })}
                    placeholder="0.00"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="refund_percentage">Prozentsatz (%)</Label>
                  <Input
                    id="refund_percentage"
                    type="number"
                    step="1"
                    min="0"
                    max="100"
                    value={formData.refund_percentage}
                    onChange={(e) => setFormData({ ...formData, refund_percentage: parseInt(e.target.value) || '' })}
                    placeholder="0"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="reason">Grund</Label>
                <Textarea
                  id="reason"
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  placeholder="Beschreiben Sie den Grund für die Rückerstattung..."
                  rows={4}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setFormData({
                  order_number: '',
                  customer_name: '',
                  customer_email: '',
                  refund_type: 'PartialRefund',
                  refund_amount: '',
                  refund_percentage: '',
                  reason: '',
                  refunded_product: '',
                  returned_shipment: false,
                })}
              >
                Zurücksetzen
              </Button>
              <Button type="submit" disabled={createMutation.isPending} className="bg-slate-900 hover:bg-slate-800">
                {createMutation.isPending ? (
                  'Wird angelegt...'
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Retoure anmelden
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}