import React, { useState } from 'react';
import {
  X, Settings as SettingsIcon, Database, FileText, Tag as TagIcon, Star,
  Users, Clock, Building2, Webhook, Upload, ClipboardList,
} from 'lucide-react';
import GeneralTab       from './settings/tabs/GeneralTab';
import FieldsTab        from './settings/tabs/FieldsTab';
import FormsTab         from './settings/tabs/FormsTab';
import TopicsTab        from './settings/tabs/TopicsTab';
import CsatTab          from './settings/tabs/CsatTab';
import AssignmentTab    from './settings/tabs/AssignmentTab';
import HoursTab         from './settings/tabs/HoursTab';
import BrandsTab        from './settings/tabs/BrandsTab';
import WebhooksTab      from './settings/tabs/WebhooksTab';
import ImportTab        from './settings/tabs/ImportTab';
import AuditTab         from './settings/tabs/AuditTab';

const STORAGE_KEY = 'sh_posteingang_helpdesk_v1';
const DEFAULT_SETTINGS = {
  autoBccEnabled: false,
  autoBccEmail: '',
  maskCreditCards: true,
  requireTopicOnClose: false,
  disableMessageDeletion: false,
  appendHistory: true,
  linkPreview: true,
  lockFormFields: false,
  liveChatTranscriptEmails: true,
  followUpOnSnooze: true,
  followUpAfterDays: 3,
  defaultFromEmail: 'support@shop.de',
};

export function loadHelpdeskSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch (_) {
    return { ...DEFAULT_SETTINGS };
  }
}

const TABS = [
  { key: 'general',    label: 'Allgemein',         Icon: SettingsIcon,   group: 'Basis' },
  { key: 'fields',     label: 'Felder',             Icon: Database,       group: 'Daten' },
  { key: 'forms',      label: 'Formulare',          Icon: ClipboardList,  group: 'Daten' },
  { key: 'topics',     label: 'Themen',             Icon: TagIcon,        group: 'Daten' },
  { key: 'csat',       label: 'CSAT',               Icon: Star,           group: 'Qualität' },
  { key: 'assignment', label: 'Zuweisung',          Icon: Users,          group: 'Workflow' },
  { key: 'hours',      label: 'Geschäftszeiten',    Icon: Clock,          group: 'Workflow' },
  { key: 'brands',     label: 'Marken',             Icon: Building2,      group: 'Organisation' },
  { key: 'webhooks',   label: 'Webhooks',           Icon: Webhook,        group: 'Integrationen' },
  { key: 'import',     label: 'Import',             Icon: Upload,         group: 'Integrationen' },
  { key: 'audit',      label: 'Audit-Log',          Icon: FileText,       group: 'Sicherheit' },
];

const TAB_COMPONENTS = {
  general:    GeneralTab,
  fields:     FieldsTab,
  forms:      FormsTab,
  topics:     TopicsTab,
  csat:       CsatTab,
  assignment: AssignmentTab,
  hours:      HoursTab,
  brands:     BrandsTab,
  webhooks:   WebhooksTab,
  import:     ImportTab,
  audit:      AuditTab,
};

export default function HelpdeskSettingsPanel({ onClose, initialTab = 'general' }) {
  const [active, setActive] = useState(initialTab);
  const ActiveComponent = TAB_COMPONENTS[active] || GeneralTab;

  // Group tabs by group for the sidebar
  const groups = TABS.reduce((acc, t) => {
    (acc[t.group] = acc[t.group] || []).push(t);
    return acc;
  }, {});

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(15,23,42,0.4)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(96vw, 1100px)', height: 'min(94vh, 820px)', overflow: 'hidden',
          background: '#FFFFFF', borderRadius: 14,
          boxShadow: '0 24px 48px -12px rgba(15,23,42,0.25)',
          display: 'flex', flexDirection: 'column',
        }}
      >
        {/* Header */}
        <div style={{
          height: 56, flexShrink: 0, padding: '0 24px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderBottom: '1px solid #E5E7EB',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <SettingsIcon size={16} color="#64748B" strokeWidth={1.8} />
            <div style={{ fontSize: 15, fontWeight: 600, color: '#0F172A' }}>Posteingang-Einstellungen</div>
          </div>
          <button
            onClick={onClose}
            style={{ width: 32, height: 32, borderRadius: 8, border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748B', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#F1F5F9'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
          >
            <X size={16} strokeWidth={1.8} />
          </button>
        </div>

        {/* Body: Sidebar + Content */}
        <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
          {/* Sidebar */}
          <div style={{
            width: 220, flexShrink: 0,
            borderRight: '1px solid #E5E7EB',
            padding: '14px 10px', overflowY: 'auto',
            background: '#FAFBFC',
          }}>
            {Object.entries(groups).map(([group, items]) => (
              <div key={group} style={{ marginBottom: 16 }}>
                <div style={{
                  fontSize: 10, fontWeight: 600, color: '#94A3B8',
                  textTransform: 'uppercase', letterSpacing: '.06em',
                  padding: '4px 10px 6px',
                }}>{group}</div>
                {items.map(t => {
                  const isActive = active === t.key;
                  const Icon = t.Icon;
                  return (
                    <button
                      key={t.key}
                      onClick={() => setActive(t.key)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 8,
                        width: '100%', padding: '7px 10px', borderRadius: 6,
                        background: isActive ? '#FFFFFF' : 'transparent',
                        boxShadow: isActive ? '0 0 0 1px rgba(226,232,240,0.8), 0 1px 2px rgba(15,23,42,0.04)' : 'none',
                        border: 'none', cursor: 'pointer',
                        color: isActive ? '#0F172A' : '#64748B',
                        fontSize: 12.5, fontWeight: isActive ? 600 : 500,
                        fontFamily: 'inherit', textAlign: 'left',
                        marginBottom: 2,
                      }}
                      onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = '#F1F5F9'; }}
                      onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
                    >
                      <Icon size={13} strokeWidth={1.8} color={isActive ? '#645CFF' : '#94A3B8'} />
                      {t.label}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Content */}
          <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <ActiveComponent />
          </div>
        </div>
      </div>
    </div>
  );
}
