import React from 'react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

const AFTER_HOURS = [
  { key: '24_7', label: 'Immer antworten (24/7)', desc: 'KI antwortet rund um die Uhr' },
  { key: 'auto_response', label: 'Auto-Response senden', desc: 'Automatische Info, dass innerhalb der Geschäftszeiten geantwortet wird' },
  { key: 'wait', label: 'Bis Geschäftszeiten warten', desc: 'KI antwortet erst bei Geschäftsstart' },
];

export default function AfterHoursSection({ value, onChange }) {
  const afterHours = value || 'auto_response';

  return (
    <div>
      <div style={{ fontSize: 16, fontWeight: 600, color: '#0F172A', marginBottom: 4 }}>Verhalten außerhalb der Geschäftszeiten</div>
      <div style={{ fontSize: 14, color: '#64748B', marginBottom: 12 }}>Was passiert nach Geschäftsschluss</div>

      <div style={{ background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 8, padding: 20 }}>
        <RadioGroup value={afterHours} onValueChange={onChange} className="gap-3">
          {AFTER_HOURS.map(opt => (
            <label key={opt.key} htmlFor={`ah-${opt.key}`} className="flex items-start gap-3 cursor-pointer">
              <RadioGroupItem value={opt.key} id={`ah-${opt.key}`} className="mt-0.5" />
              <div>
                <div style={{ fontSize: 14, fontWeight: 500, color: '#0F172A' }}>{opt.label}</div>
                <div style={{ fontSize: 13, color: '#64748B', marginTop: 1 }}>{opt.desc}</div>
              </div>
            </label>
          ))}
        </RadioGroup>
      </div>
    </div>
  );
}