// Lean Node-Library für Support Hero Flows.
// Nur Items die tatsächlich von unseren Templates genutzt werden ODER für Brand/Dropship-Custom-Flows essentiell sind.
import { Zap, Clock, Mail, MessageCircle, ShoppingBag, Check, Bell, Tag as TagIcon, Globe, Calendar, RefreshCw, AlertTriangle, FileText, Camera, ListChecks, Truck, User } from 'lucide-react';

export const TRIGGERS = {
  groups: [
    {
      label: 'Paket-Events',
      items: [
        { key: 'usecase_detected',  label: 'Use-Case erkannt',         desc: 'Wenn Brain einen Case klassifiziert',     Icon: Zap },
        { key: 'tracking_event',    label: 'Tracking-Update',          desc: 'Carrier sendet neuen Status',             Icon: Truck },
        { key: 'sla_breach',        label: 'SLA überschritten',        desc: 'Lieferzeit-Versprechen verletzt',         Icon: AlertTriangle },
        { key: 'package_stuck',     label: 'Paket hängt',              desc: 'Kein Update seit X Tagen',                Icon: Clock },
      ],
    },
    {
      label: 'Order-Events (Shopify)',
      items: [
        { key: 'order_created',     label: 'Bestellung eingegangen',   desc: 'Neue Order in Shopify',                   Icon: ShoppingBag },
        { key: 'order_fulfilled',   label: 'Versandet',                desc: 'Tracking-Nr. erstellt',                   Icon: Truck },
      ],
    },
    {
      label: 'Kommunikation',
      items: [
        { key: 'customer_reply',    label: 'Kunde antwortet',          desc: 'Mail/WA-Reply eingegangen',               Icon: Mail },
        { key: 'customer_keyword',  label: 'Antwort enthält Wort',     desc: 'z.B. „refund", „kaputt"',                 Icon: MessageCircle },
        { key: 'no_reply',          label: 'Keine Antwort seit X',     desc: 'Stille auf Kunden-Seite',                 Icon: Clock },
      ],
    },
    {
      label: 'Manuell & Zeit',
      items: [
        { key: 'manual_trigger',    label: 'Operator startet',         desc: 'Aus dem Pakete-Drawer manuell ausgelöst', Icon: User },
        { key: 'schedule',          label: 'Zeitplan',                 desc: 'Täglich, wöchentlich, Cron',              Icon: Calendar },
      ],
    },
  ],
};

export const CONDITIONS = {
  groups: [
    {
      label: 'Order & Wert',
      items: [
        { key: 'order_value',       label: 'Bestellwert',              desc: '> / < / = ein Betrag',                    Icon: ShoppingBag },
      ],
    },
    {
      label: 'Versand',
      items: [
        { key: 'carrier',           label: 'Carrier',                  desc: 'DHL / DPD / Hermes',                      Icon: Truck },
        { key: 'destination',       label: 'Ziel-Land',                desc: 'DE / AT / EU / Welt',                     Icon: Globe },
      ],
    },
    {
      label: 'Daten am Paket',
      items: [
        { key: 'has_photo',         label: 'Foto-Beweis vorhanden?',   desc: 'Ja / Nein',                               Icon: Camera },
        { key: 'use_case',          label: 'Use-Case ist',             desc: 'Pickup / Adresse / Defekt …',              Icon: Zap },
      ],
    },
  ],
};

export const ACTIONS = {
  groups: [
    {
      label: 'Kommunikation',
      items: [
        { key: 'klaviyo_mail',      label: 'Klaviyo: E-Mail',          desc: 'Template-Trigger an Klaviyo',             Icon: Mail,           logo: '/logos/integrations/klaviyo.png' },
        { key: 'whatsapp_customer', label: 'WhatsApp an Kunde',        desc: 'Direktnachricht',                          Icon: MessageCircle,  logo: '/logos/channels/whatsapp.webp' },
        { key: 'whatsapp_supplier', label: 'WhatsApp an Supplier',     desc: 'Push in Lieferanten-Gruppe',              Icon: MessageCircle,  logo: '/logos/channels/whatsapp.webp' },
      ],
    },
    {
      label: 'Shopify',
      items: [
        { key: 'shopify_draft',     label: 'Draft Order erstellen',    desc: 'Ersatz beim Supplier',                    Icon: ShoppingBag,    logo: '/logos/integrations/shopify.png' },
        { key: 'shopify_redeliver', label: 'Re-Delivery',              desc: 'Versand erneut anstoßen',                 Icon: Truck,          logo: '/logos/integrations/shopify.png' },
        { key: 'shopify_refund',    label: 'Refund auslösen',          desc: 'Voll oder teilweise',                     Icon: RefreshCw,      logo: '/logos/integrations/shopify.png' },
        { key: 'shopify_cancel',    label: 'Order stornieren',         desc: 'Komplett canceln',                        Icon: AlertTriangle,  logo: '/logos/integrations/shopify.png' },
      ],
    },
    {
      label: 'Steuerung',
      items: [
        { key: 'wait',              label: 'Warten',                   desc: 'Stunden / Tage / bis Zeit',                Icon: Clock },
        { key: 'end',               label: 'Flow beenden',             desc: 'Aktionspfad endet',                        Icon: Check },
      ],
    },
    {
      label: 'Daten & Tags',
      items: [
        { key: 'add_tag',           label: 'Tag hinzufügen',           desc: 'Auf das Paket',                            Icon: TagIcon },
        { key: 'remove_tag',        label: 'Tag entfernen',            desc: 'Vom Paket',                                Icon: TagIcon },
        { key: 'set_status',        label: 'Status setzen',            desc: 'Use-Case manuell ändern',                  Icon: ListChecks },
      ],
    },
    {
      label: 'Operator & Intern',
      items: [
        { key: 'notify_operator',   label: 'Operator benachrichtigen', desc: 'Pending Approval / Notification',          Icon: Bell },
        { key: 'add_to_brain',      label: 'Ins Brain-Board',          desc: 'Manuell zur Queue hinzufügen',             Icon: Zap },
        { key: 'internal_note',     label: 'Interne Notiz',            desc: 'An Paket anhängen',                        Icon: FileText },
      ],
    },
  ],
};

export const NODE_META = {
  // Triggers
  usecase_detected:  { kind: 'trigger', Icon: Zap,           color: '#0F172A', bg: '#0F172A',  text: '#FFFFFF' },
  tracking_event:    { kind: 'trigger', Icon: Truck,         color: '#0F172A', bg: '#0F172A',  text: '#FFFFFF', logo: '/logos/integrations/shopify.png' },
  sla_breach:        { kind: 'trigger', Icon: AlertTriangle, color: '#0F172A', bg: '#0F172A',  text: '#FFFFFF', logo: '/logos/integrations/shopify.png' },
  package_stuck:     { kind: 'trigger', Icon: Clock,         color: '#0F172A', bg: '#0F172A',  text: '#FFFFFF', logo: '/logos/integrations/shopify.png' },
  order_created:     { kind: 'trigger', Icon: ShoppingBag,   color: '#0F172A', bg: '#0F172A',  text: '#FFFFFF', logo: '/logos/integrations/shopify.png' },
  order_fulfilled:   { kind: 'trigger', Icon: Truck,         color: '#0F172A', bg: '#0F172A',  text: '#FFFFFF', logo: '/logos/integrations/shopify.png' },
  customer_reply:    { kind: 'trigger', Icon: Mail,          color: '#0F172A', bg: '#0F172A',  text: '#FFFFFF' },
  customer_keyword:  { kind: 'trigger', Icon: MessageCircle, color: '#0F172A', bg: '#0F172A',  text: '#FFFFFF' },
  no_reply:          { kind: 'trigger', Icon: Clock,         color: '#0F172A', bg: '#0F172A',  text: '#FFFFFF' },
  manual_trigger:    { kind: 'trigger', Icon: User,          color: '#0F172A', bg: '#0F172A',  text: '#FFFFFF' },
  schedule:          { kind: 'trigger', Icon: Calendar,      color: '#0F172A', bg: '#0F172A',  text: '#FFFFFF' },
  // Conditions
  order_value:       { kind: 'cond',    Icon: ShoppingBag,   color: '#B45309', bg: '#FEF3C7',  text: '#0F172A' },
  carrier:           { kind: 'cond',    Icon: Truck,         color: '#B45309', bg: '#FEF3C7',  text: '#0F172A' },
  destination:       { kind: 'cond',    Icon: Globe,         color: '#B45309', bg: '#FEF3C7',  text: '#0F172A' },
  has_photo:         { kind: 'cond',    Icon: Camera,        color: '#B45309', bg: '#FEF3C7',  text: '#0F172A' },
  use_case:          { kind: 'cond',    Icon: Zap,           color: '#B45309', bg: '#FEF3C7',  text: '#0F172A' },
  // Actions
  klaviyo_mail:      { kind: 'action',  Icon: Mail,          color: '#0F172A', bg: '#FFFFFF',  text: '#0F172A', logo: '/logos/integrations/klaviyo.png' },
  gmail_send:        { kind: 'action',  Icon: Mail,          color: '#0F172A', bg: '#FFFFFF',  text: '#0F172A', logo: '/logos/channels/gmail.webp' },
  whatsapp_customer: { kind: 'action',  Icon: MessageCircle, color: '#25D366', bg: '#FFFFFF',  text: '#0F172A', logo: '/logos/channels/whatsapp.webp' },
  whatsapp_supplier: { kind: 'action',  Icon: MessageCircle, color: '#25D366', bg: '#FFFFFF',  text: '#0F172A', logo: '/logos/channels/whatsapp.webp' },
  shopify_draft:     { kind: 'action',  Icon: ShoppingBag,   color: '#96BF48', bg: '#FFFFFF',  text: '#0F172A', logo: '/logos/integrations/shopify.png' },
  shopify_redeliver: { kind: 'action',  Icon: Truck,         color: '#96BF48', bg: '#FFFFFF',  text: '#0F172A', logo: '/logos/integrations/shopify.png' },
  shopify_refund:    { kind: 'action',  Icon: RefreshCw,     color: '#96BF48', bg: '#FFFFFF',  text: '#0F172A', logo: '/logos/integrations/shopify.png' },
  shopify_cancel:    { kind: 'action',  Icon: AlertTriangle, color: '#96BF48', bg: '#FFFFFF',  text: '#0F172A', logo: '/logos/integrations/shopify.png' },
  wait:              { kind: 'action',  Icon: Clock,         color: '#94A3B8', bg: '#FFFFFF',  text: '#475569' },
  end:               { kind: 'action',  Icon: Check,         color: '#94A3B8', bg: '#F8FAFC',  text: '#94A3B8' },
  add_tag:           { kind: 'action',  Icon: TagIcon,       color: '#0369A1', bg: '#FFFFFF',  text: '#0F172A' },
  remove_tag:        { kind: 'action',  Icon: TagIcon,       color: '#0369A1', bg: '#FFFFFF',  text: '#0F172A' },
  set_status:        { kind: 'action',  Icon: ListChecks,    color: '#0369A1', bg: '#FFFFFF',  text: '#0F172A' },
  notify_operator:   { kind: 'action',  Icon: Bell,          color: '#B91C1C', bg: '#FFFFFF',  text: '#0F172A' },
  add_to_brain:      { kind: 'action',  Icon: Zap,           color: '#0F172A', bg: '#FFFFFF',  text: '#0F172A' },
  internal_note:     { kind: 'action',  Icon: FileText,      color: '#475569', bg: '#FFFFFF',  text: '#0F172A' },
};

export function nodeLabel(key) {
  for (const cat of [TRIGGERS, CONDITIONS, ACTIONS]) {
    for (const g of cat.groups) {
      const f = g.items.find(i => i.key === key);
      if (f) return f.label;
    }
  }
  return key;
}

// ─── TRIGGER CONFIG SCHEMAS ──────────────────────────────────────────────────
// Pro Trigger ein konfigurierbares Schema. Felder: { key, label, type, options?, placeholder?, help? }
export const TRIGGER_CONFIG_SCHEMAS = {
  order_created: [
    { key: 'min_value',     label: 'Mindest-Bestellwert (€)', type: 'number', placeholder: 'z.B. 50',     help: 'Nur Orders ab diesem Wert lösen aus. Leer = alle.' },
    { key: 'max_value',     label: 'Max-Bestellwert (€)',     type: 'number', placeholder: 'leer = kein Limit' },
    { key: 'countries',     label: 'Nur aus Ländern',         type: 'multiselect', options: [
      { value: 'DE', label: 'Deutschland' }, { value: 'AT', label: 'Österreich' }, { value: 'CH', label: 'Schweiz' },
      { value: 'FR', label: 'Frankreich' },  { value: 'NL', label: 'Niederlande' }, { value: 'EU', label: 'EU gesamt' }, { value: 'WORLD', label: 'Weltweit' },
    ]},
    { key: 'customer_tags', label: 'Kunden-Tag enthält', type: 'tags', placeholder: 'z.B. VIP, Wholesale', help: 'Mehrere mit Enter trennen.' },
    { key: 'exclude_repeat', label: 'Wiederkehrende Kunden ausschließen', type: 'toggle' },
  ],
  order_fulfilled: [
    { key: 'carrier', label: 'Carrier', type: 'multiselect', options: [
      { value: 'dhl', label: 'DHL' }, { value: 'dpd', label: 'DPD' }, { value: 'hermes', label: 'Hermes' }, { value: 'ups', label: 'UPS' },
    ]},
    { key: 'delay_hours', label: 'Verzögerung (Stunden)', type: 'number', placeholder: '0 = sofort', help: 'Erst nach X Stunden auslösen — Puffer für manuelle Korrekturen.' },
  ],
  usecase_detected: [
    { key: 'useCase', label: 'Use-Case', type: 'select', options: [
      { value: 'pickup_required', label: 'Pickup Required' },
      { value: 'address_issue',   label: 'Adressproblem' },
      { value: 'damaged_product', label: 'Defekt / Schaden' },
      { value: 'sla_breach',      label: 'SLA-Verstoß' },
      { value: 'tracking_stuck',  label: 'Tracking hängt' },
      { value: 'customer_inquiry', label: 'Kunden-Rückfrage' },
    ]},
    { key: 'confidence_min', label: 'Mindest-Konfidenz (%)', type: 'number', placeholder: 'z.B. 70', help: 'Nur auslösen, wenn Brain-Score ≥ X%. Leer = ab 0%.' },
  ],
  tracking_event: [
    { key: 'event_types', label: 'Events', type: 'multiselect', options: [
      { value: 'delivered', label: 'Zugestellt' }, { value: 'out_for_delivery', label: 'In Zustellung' }, { value: 'exception', label: 'Ausnahme' },
      { value: 'in_transit', label: 'Unterwegs' }, { value: 'returned', label: 'Rückläufer' }, { value: 'pickup', label: 'Abholbereit' },
      { value: 'refused', label: 'Annahme verweigert' }, { value: 'damaged', label: 'Beschädigt' }, { value: 'not_found', label: 'Tracking nicht gefunden' },
    ]},
  ],
  sla_breach: [
    { key: 'sla_type', label: 'SLA-Typ', type: 'select', options: [
      { value: 'delivery', label: 'Lieferzeit überschritten' }, { value: 'response', label: 'Antwort-SLA' }, { value: 'resolution', label: 'Auflösungs-SLA' },
    ]},
    { key: 'grace_hours', label: 'Toleranz (Stunden)', type: 'number', placeholder: '0', help: 'Zusätzliche Stunden bevor Trigger feuert.' },
  ],
  package_stuck: [
    { key: 'days_min', label: 'Mindest-Tage ohne Update', type: 'number', placeholder: '3' },
  ],
  customer_reply: [
    { key: 'channels', label: 'Kanäle', type: 'multiselect', options: [
      { value: 'mail', label: 'E-Mail' }, { value: 'whatsapp', label: 'WhatsApp' }, { value: 'chat', label: 'Chat' },
    ]},
    { key: 'sentiment', label: 'Nur bei Stimmung', type: 'select', options: [
      { value: '', label: 'Egal' }, { value: 'negative', label: 'Negativ' }, { value: 'positive', label: 'Positiv' }, { value: 'neutral', label: 'Neutral' },
    ]},
  ],
  customer_keyword: [
    { key: 'keywords', label: 'Schlüsselwörter', type: 'tags', placeholder: 'z.B. refund, kaputt, wo ist', help: 'Flow startet, wenn Antwort eins davon enthält.' },
    { key: 'match_mode', label: 'Vergleich', type: 'select', options: [
      { value: 'any', label: 'Irgendeins' }, { value: 'all', label: 'Alle' }, { value: 'exact', label: 'Exakt' },
    ]},
  ],
  no_reply: [
    { key: 'from', label: 'Seite', type: 'select', options: [
      { value: 'customer', label: 'Kunde' }, { value: 'supplier', label: 'Supplier' },
    ]},
    { key: 'hours_min', label: 'Mindest-Stunden Stille', type: 'number', placeholder: '24' },
  ],
  schedule: [
    { key: 'cadence', label: 'Frequenz', type: 'select', options: [
      { value: 'daily', label: 'Täglich' }, { value: 'weekly', label: 'Wöchentlich' }, { value: 'monthly', label: 'Monatlich' }, { value: 'cron', label: 'Custom Cron' },
    ]},
    { key: 'time', label: 'Uhrzeit', type: 'text', placeholder: '09:00' },
    { key: 'weekdays', label: 'Wochentage', type: 'multiselect', options: [
      { value: 'mo', label: 'Mo' }, { value: 'di', label: 'Di' }, { value: 'mi', label: 'Mi' }, { value: 'do', label: 'Do' }, { value: 'fr', label: 'Fr' }, { value: 'sa', label: 'Sa' }, { value: 'so', label: 'So' },
    ]},
  ],
  manual_trigger: [
    { key: 'role', label: 'Wer darf auslösen', type: 'select', options: [
      { value: 'all', label: 'Alle Operator' }, { value: 'senior', label: 'Senior Operator' }, { value: 'admin', label: 'Admin' },
    ]},
  ],
};
