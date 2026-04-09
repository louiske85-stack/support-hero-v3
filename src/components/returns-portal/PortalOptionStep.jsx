import React from "react";
import PortalOptionCard from "./PortalOptionCard.jsx";
import { Button } from "@/components/ui/button";

export default function PortalOptionStep({ settings, value, onChange, onNext }) {
  const o = settings?.options || {}; const c = settings?.credit_options || {};
  const options = [
    o.exchange_enabled && { key: "exchange", title: "Umtausch/Ersatz" },
    o.keep_with_discount_enabled && { key: "keep_discount", title: `Behalten mit ${o.keep_discount_percent || 0}% Rabatt` },
    o.return_shipping_enabled && { key: "return_shipping", title: "Zurücksenden" },
    c.shop_now_enabled && { key: "shop_now", title: "Jetzt shoppen (Guthaben)" },
    c.voucher_code_enabled && { key: "voucher", title: `Gutscheincode${c.voucher_bonus_percent ? ` (+${c.voucher_bonus_percent}% Bonus)` : ''}` },
    c.refund_enabled && { key: "refund", title: "Geld zurück" },
  ].filter(Boolean);
  React.useEffect(() => { if (options.length === 1) onChange(options[0].key); }, [options.length]);
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-center">Was möchtest du tun?</h2>
      <div className="grid sm:grid-cols-2 gap-3">
        {options.map(opt => (
          <PortalOptionCard key={opt.key} title={opt.title} selected={value === opt.key} onSelect={() => onChange(opt.key)} />
        ))}
      </div>
      <Button className="w-full" disabled={!value} onClick={onNext}>Weiter</Button>
    </div>
  );
}