import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { CreditCard, CheckCircle2, ExternalLink } from "lucide-react";

export default function BillingPanel({ onClose }) {
  const [connecting, setConnecting] = React.useState(false);

  const handleConnectStripe = async () => {
    // Frontend placeholder – actual installation is triggered by the assistant.
    setConnecting(true);
    try {
      // Show a subtle feedback; backend flow will be added after installation
      setTimeout(() => setConnecting(false), 800);
    } catch (e) {
      setConnecting(false);
    }
  };

  return (
    <div>
      <div className="mb-4">
        <h2 className="text-xl font-semibold">Abrechnung</h2>
        <p className="text-sm text-slate-500">Verwalte dein Abo und Zahlungsdaten.</p>
      </div>

      <Card className="border-slate-200 rounded-xl shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div className="flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-slate-400" />
            <CardTitle className="text-base">Stripe-Abrechnung</CardTitle>
          </div>
          <Badge variant="outline" className="text-xs text-slate-600">Nicht verbunden</Badge>
        </CardHeader>
        <Separator />
        <CardContent className="pt-4">
          <p className="text-sm text-slate-600 mb-4">
            Verbinde Stripe, um Rechnungen, Zahlungsmethoden und dein Abo direkt im Kundenportal zu verwalten.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={handleConnectStripe} disabled={connecting}>
              {connecting ? "Verbinde…" : "Mit Stripe verbinden"}
            </Button>
            <Button variant="outline" disabled className="gap-2">
              Kundenportal öffnen <ExternalLink className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-xs text-slate-400 mt-3">
            Nach der Verbindung kannst du das Kundenportal hier öffnen und dein Abo verwalten.
          </p>
        </CardContent>
      </Card>

      <div className="mt-6 text-xs text-slate-500 flex items-center gap-2">
        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
        DSGVO-konforme Zahlungsabwicklung über Stripe
      </div>
    </div>
  );
}