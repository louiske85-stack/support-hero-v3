import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  X, Search, Check, ChevronDown, ChevronUp, UserX, Sparkles,
  Inbox, Mail, MessageCircle, User, Clock, AlertTriangle,
  FileEdit, Star, Ban, CheckCircle, Flag,
} from 'lucide-react';

/* ─────────────────────────────────────────────────────────────
   Neue Ansicht erstellen — Richpanel-Architektur, Support-Hero-Ästhetik.
   Kopf: Icon + Name · Sichtbarkeit · Kategorie
   Filter: Akkordeon-Sektionen (Basis / Zuweisung / KI / Tags / Zeit / Antwort)
   ───────────────────────────────────────────────────────────── */

const ICON_CHOICES = [
  { key: 'inbox', Icon: Inbox }, { key: 'mail', Icon: Mail }, { key: 'chat', Icon: MessageCircle },
  { key: 'user', Icon: User }, { key: 'clock', Icon: Clock }, { key: 'alert', Icon: AlertTriangle },
  { key: 'draft', Icon: FileEdit }, { key: 'star', Icon: Star }, { key: 'spam', Icon: Ban },
  { key: 'check', Icon: CheckCircle }, { key: 'flag', Icon: Flag },
];

const AI_LABELS = [
  { key: 'return',     label: 'Retoure/Umtausch',   color: '#F59E0B' },
  { key: 'order',      label: 'Bestellstatus',      color: '#3B82F6' },
  { key: 'delivery',   label: 'Lieferausnahme',     color: '#EF4444' },
  { key: 'legal',      label: 'Rechtliches',        color: '#DC2626' },
  { key: 'marketing',  label: 'Werbung',            color: '#06B6D4' },
  { key: 'system',     label: 'System',             color: '#6366F1' },
  { key: 'management', label: 'Geschäftsführung',   color: '#8B5CF6' },
  { key: 'general',    label: 'Allgemein',          color: '#94A3B8' },
];

const TEAM_MEMBERS = [
  { id: 'me',     name: 'Louis Keßler',  initials: 'LK', meta: 'du' },
  { id: 'marie',  name: 'Marie Schmidt', initials: 'MS' },
  { id: 'jonas',  name: 'Jonas Weber',   initials: 'JW' },
  { id: 'anna',   name: 'Anna Fischer',  initials: 'AF' },
  { id: 'tom',    name: 'Tom Bauer',     initials: 'TB' },
  { id: 'sarah',  name: 'Sarah König',   initials: 'SK' },
];

const TAG_OPTIONS = [
  { key: 'retoure',   label: 'Retoure' },
  { key: 'versand',   label: 'Versand' },
  { key: 'bestellung',label: 'Bestellung' },
  { key: 'rechnung',  label: 'Rechnung' },
  { key: 'zahlung',   label: 'Zahlung' },
  { key: 'vip',       label: 'VIP-Kunde' },
  { key: 'marketing', label: 'Marketing' },
  { key: 'beschwerde',label: 'Beschwerde' },
  { key: 'feedback',  label: 'Feedback' },
  { key: 'bug',       label: 'Bug-Report' },
];

const CATEGORIES = [
  { key: 'personal',  label: 'Persönlich',  hint: 'Nur du siehst diese Ansicht in deiner Sidebar' },
  { key: 'shared',    label: 'Geteilt',     hint: 'Team-weit sichtbar unter „Geteilt"' },
  { key: 'inbox',     label: 'Posteingang', hint: 'Gruppiert mit den Standard-Ansichten' },
  { key: 'sla',       label: 'SLA & Dringend', hint: 'Gruppiert mit SLA-Ansichten' },
];

const DEFAULTS = {
  // Basis
  status: 'open',
  channel: 'all',
  priority: 'all',
  readState: 'all',
  replyState: 'all',
  // Zuweisung
  assignedTo: [],          // [] = alle; '__unassigned__' möglich
  // KI
  aiLabels: [],
  sentiment: 'all',        // all | positive | neutral | negative
  // Tags
  includeTags: [],
  excludeTags: [],
  // Zeit
  age: 'all',
  hasDraft: 'all',
  snoozeState: 'active',   // active (nicht-gesnoozed) | snoozed | all
  // Antwort
  lastReplyFrom: 'all',    // all | customer | agent | bot
};

function matchesFilters(c, f) {
  if (f.status !== 'all' && c.status !== f.status) return false;
  if (f.channel !== 'all' && c.channel !== f.channel) return false;
  if (f.priority !== 'all' && (c.priority || 'low') !== f.priority) return false;
  if (f.readState === 'read' && c.unread) return false;
  if (f.readState === 'unread' && !c.unread) return false;
  if (f.replyState === 'replied' && !c.lastReplyFrom) return false;
  if (f.replyState === 'unreplied' && c.lastReplyFrom && c.lastReplyFrom !== 'customer') return false;

  if (f.assignedTo.length > 0) {
    const isUnassignedMatch = f.assignedTo.includes('__unassigned__') && c.assignedTo == null;
    const isMemberMatch = c.assignedTo != null && f.assignedTo.includes(c.assignedTo);
    if (!isUnassignedMatch && !isMemberMatch) return false;
  }
  if (f.aiLabels.length > 0 && !f.aiLabels.includes(c.aiLabel)) return false;
  if (f.sentiment !== 'all' && c.sentiment !== f.sentiment) return false;

  if (f.includeTags.length > 0) {
    const tags = c.tags || [];
    if (!f.includeTags.some(t => tags.includes(t))) return false;
  }
  if (f.excludeTags.length > 0) {
    const tags = c.tags || [];
    if (f.excludeTags.some(t => tags.includes(t))) return false;
  }

  if (f.hasDraft === 'yes' && !(c.draft || '').trim()) return false;
  if (f.hasDraft === 'no' && (c.draft || '').trim()) return false;
  // Snooze-Status filtern: active = zeige nur nicht-gesnoozte, snoozed = nur gesnoozte, all = beide.
  const isSnoozed = c.snoozedUntil && c.snoozedUntil > Date.now();
  if (f.snoozeState === 'active' && isSnoozed) return false;
  if (f.snoozeState === 'snoozed' && !isSnoozed) return false;
  // Kompatibilität: Posteingang normalisiert auf `timestamp`, Demo-Records haben `time`.
  const ts = c.timestamp || c.time;
  if (f.age !== 'all' && ts) {
    const hours = (Date.now() - new Date(ts).getTime()) / 3600000;
    if (hours < Number(f.age)) return false;
  }
  if (f.lastReplyFrom !== 'all' && (c.lastReplyFrom || 'customer') !== f.lastReplyFrom) return false;
  return true;
}

export default function InboxCreateViewModal({ onClose, onSave, conversations = [] }) {
  const [name, setName] = useState('');
  const [iconKey, setIconKey] = useState('inbox');
  const [visibility, setVisibility] = useState('everyone'); // everyone | only_me | shared
  const [sharedWith, setSharedWith] = useState([]);
  const [category, setCategory] = useState('personal');
  const [filters, setFilters] = useState(DEFAULTS);

  const update = (patch) => setFilters(prev => ({ ...prev, ...patch }));

  const matchCount = useMemo(
    () => conversations.filter(c => matchesFilters(c, filters)).length,
    [filters, conversations]
  );

  const countFor = (group, value) => {
    const hypothetical = { ...filters, [group]: value };
    return conversations.filter(c => matchesFilters(c, hypothetical)).length;
  };

  const activeFilterCount = useMemo(() => {
    let n = 0;
    if (filters.status !== DEFAULTS.status) n++;
    if (filters.channel !== DEFAULTS.channel) n++;
    if (filters.priority !== DEFAULTS.priority) n++;
    if (filters.readState !== DEFAULTS.readState) n++;
    if (filters.replyState !== DEFAULTS.replyState) n++;
    if (filters.assignedTo.length > 0) n++;
    if (filters.aiLabels.length > 0) n++;
    if (filters.sentiment !== DEFAULTS.sentiment) n++;
    if (filters.includeTags.length > 0) n++;
    if (filters.excludeTags.length > 0) n++;
    if (filters.age !== DEFAULTS.age) n++;
    if (filters.hasDraft !== DEFAULTS.hasDraft) n++;
    if (filters.snoozeState !== DEFAULTS.snoozeState) n++;
    if (filters.lastReplyFrom !== DEFAULTS.lastReplyFrom) n++;
    return n;
  }, [filters]);

  // Sektion-spezifische Active-Counts (im Akkordeon-Header als kleine Badge)
  const sectionActive = {
    basis: [
      filters.status !== DEFAULTS.status,
      filters.channel !== DEFAULTS.channel,
      filters.priority !== DEFAULTS.priority,
      filters.readState !== DEFAULTS.readState,
      filters.replyState !== DEFAULTS.replyState,
    ].filter(Boolean).length,
    assignment: filters.assignedTo.length > 0 ? 1 : 0,
    ai: (filters.aiLabels.length > 0 ? 1 : 0) + (filters.sentiment !== DEFAULTS.sentiment ? 1 : 0),
    tags: (filters.includeTags.length > 0 ? 1 : 0) + (filters.excludeTags.length > 0 ? 1 : 0),
    time: (filters.age !== DEFAULTS.age ? 1 : 0) + (filters.hasDraft !== DEFAULTS.hasDraft ? 1 : 0) + (filters.snoozeState !== DEFAULTS.snoozeState ? 1 : 0),
    reply: filters.lastReplyFrom !== DEFAULTS.lastReplyFrom ? 1 : 0,
  };

  const canSave = name.trim().length > 0;

  const handleSave = () => {
    if (!canSave) return;
    onSave({
      name: name.trim(),
      iconKey,
      visibility,
      sharedWith,
      category,
      filters,
    });
    onClose();
  };

  const resetAll = () => setFilters(DEFAULTS);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose(); }
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && canSave) { e.preventDefault(); handleSave(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canSave, name, iconKey, visibility, sharedWith, category, filters]);

  // Option-Listen
  const assignedOptions = useMemo(() => ([
    {
      key: '__unassigned__',
      label: 'Nicht zugewiesen',
      renderPrefix: () => (
        <span style={{
          width: 22, height: 22, borderRadius: '50%',
          border: '1.5px dashed #CBD5E1',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0, background: '#FFFFFF',
        }}>
          <UserX size={11} color="#94A3B8" strokeWidth={1.8} />
        </span>
      ),
    },
    ...TEAM_MEMBERS.map(m => ({
      key: m.id,
      label: m.name,
      meta: m.meta,
      renderPrefix: () => (
        <span style={{
          width: 22, height: 22, borderRadius: '50%',
          background: '#F1F5F9', color: '#64748B',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 10, fontWeight: 600, flexShrink: 0,
        }}>{m.initials}</span>
      ),
    })),
  ]), []);

  const teamMemberOptions = useMemo(() => TEAM_MEMBERS.map(m => ({
    key: m.id,
    label: m.name,
    meta: m.meta,
    renderPrefix: () => (
      <span style={{
        width: 22, height: 22, borderRadius: '50%',
        background: '#F1F5F9', color: '#64748B',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 10, fontWeight: 600, flexShrink: 0,
      }}>{m.initials}</span>
    ),
  })), []);

  const labelOptions = useMemo(() => AI_LABELS.map(l => ({
    key: l.key,
    label: l.label,
    renderPrefix: () => (
      <span style={{ width: 10, height: 10, borderRadius: '50%', background: l.color, flexShrink: 0 }} />
    ),
  })), []);

  const tagOptions = useMemo(() => TAG_OPTIONS.map(t => ({
    key: t.key,
    label: t.label,
    renderPrefix: () => (
      <span style={{
        width: 14, height: 14, borderRadius: 3,
        background: '#EEF2FF', border: '1px solid #E0E7FF', flexShrink: 0,
      }} />
    ),
  })), []);

  const categoryHint = CATEGORIES.find(c => c.key === category)?.hint;

  return (
    <>
      <div onClick={onClose}
        style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.35)', zIndex: 80 }} />
      <div role="dialog" style={{
        position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
        width: 'min(680px, 94vw)', maxHeight: '90vh',
        background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12,
        boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 12px 32px rgba(15,23,42,0.12)',
        zIndex: 81,
        display: 'flex', flexDirection: 'column',
        fontFamily: 'inherit',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '14px 18px', borderBottom: '1px solid #F1F5F9', flexShrink: 0,
        }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 600, color: '#0F172A', letterSpacing: '-0.005em' }}>
              Neue Ansicht erstellen
            </div>
            <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
              Wähle Sichtbarkeit, Kategorie und Filter.
            </div>
          </div>
          <button onClick={onClose} style={closeBtn}>
            <X size={16} strokeWidth={1.8} />
          </button>
        </div>

        {/* Scroll-Body */}
        <div style={{
          flex: 1, overflow: 'auto',
          padding: '14px 18px 18px',
          display: 'flex', flexDirection: 'column', gap: 16,
        }}>
          {/* Icon + Name */}
          <div>
            <FieldLabel>Name & Icon</FieldLabel>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 6 }}>
              <IconPickerTrigger value={iconKey} onChange={setIconKey} />
              <input
                autoFocus
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="z.B. Dringende offene Tickets"
                style={{
                  flex: 1, height: 36, padding: '0 12px',
                  border: '1px solid #E2E8F0', borderRadius: 8,
                  fontSize: 13.5, fontWeight: 500, color: '#0F172A',
                  fontFamily: 'inherit', outline: 'none',
                  background: '#FFFFFF', boxSizing: 'border-box',
                  transition: 'border-color 120ms',
                }}
                onFocus={e => (e.currentTarget.style.borderColor = '#CBD5E1')}
                onBlur={e => (e.currentTarget.style.borderColor = '#E2E8F0')}
              />
            </div>
          </div>

          {/* Sichtbarkeit */}
          <div>
            <FieldLabel>Wer kann diese Ansicht sehen?</FieldLabel>
            <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
              <VisibilityPill
                active={visibility === 'everyone'}
                onClick={() => setVisibility('everyone')}
                label="Alle"
                hint="Gesamtes Team"
              />
              <VisibilityPill
                active={visibility === 'only_me'}
                onClick={() => setVisibility('only_me')}
                label="Nur ich"
                hint="Privat"
              />
              <VisibilityPill
                active={visibility === 'shared'}
                onClick={() => setVisibility('shared')}
                label="Geteilt"
                hint="Ausgewählte Personen"
              />
            </div>
            {visibility === 'shared' && (
              <div style={{ marginTop: 8 }}>
                <MultiSelectDropdown
                  value={sharedWith}
                  onChange={setSharedWith}
                  options={teamMemberOptions}
                  placeholderAll="Mit wem teilen …"
                  searchPlaceholder="Mitarbeiter suchen …"
                  triggerFormat="names"
                />
              </div>
            )}
          </div>

          {/* Kategorie */}
          <div>
            <FieldLabel>Kategorie</FieldLabel>
            <div style={{ marginTop: 6 }}>
              <CategoryDropdown value={category} onChange={setCategory} options={CATEGORIES} />
              {categoryHint && (
                <div style={{ fontSize: 11.5, color: '#94A3B8', marginTop: 5, paddingLeft: 2 }}>
                  {categoryHint}
                </div>
              )}
            </div>
          </div>

          {/* Filter-Überschrift */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            paddingTop: 6, marginTop: 2, borderTop: '1px solid #F1F5F9',
          }}>
            <div style={{
              fontSize: 11.5, fontWeight: 600, color: '#64748B',
              textTransform: 'uppercase', letterSpacing: '0.04em',
              marginTop: 10,
            }}>
              Filter
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
              <span style={{
                fontSize: 12, color: '#64748B',
                fontVariantNumeric: 'tabular-nums',
              }}>
                {matchCount} {matchCount === 1 ? 'Ticket passt' : 'Tickets passen'}
              </span>
              {activeFilterCount > 0 && (
                <>
                  <span style={{ color: '#E2E8F0' }}>·</span>
                  <button
                    onClick={resetAll}
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer',
                      padding: 0, fontSize: 12, fontWeight: 500,
                      color: '#94A3B8', fontFamily: 'inherit',
                      transition: 'color 120ms',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.color = '#4F46E5')}
                    onMouseLeave={e => (e.currentTarget.style.color = '#94A3B8')}
                  >
                    Zurücksetzen
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Filter-Akkordeons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <Accordion title="Basis" activeCount={sectionActive.basis} defaultOpen>
              <FilterGrid>
                <FilterGroup label="Status">
                  <ChipGroup
                    value={filters.status}
                    onChange={(v) => update({ status: v })}
                    countFor={(v) => countFor('status', v)}
                    options={[
                      { key: 'all',    label: 'Alle' },
                      { key: 'open',   label: 'Offen' },
                      { key: 'closed', label: 'Gelöst' },
                      { key: 'spam',   label: 'Spam' },
                    ]}
                  />
                </FilterGroup>
                <FilterGroup label="Kanal">
                  <ChipGroup
                    value={filters.channel}
                    onChange={(v) => update({ channel: v })}
                    countFor={(v) => countFor('channel', v)}
                    options={[
                      { key: 'all',      label: 'Alle' },
                      { key: 'email',    label: 'E-Mail',    icon: Mail },
                      { key: 'livechat', label: 'Live-Chat', icon: MessageCircle },
                    ]}
                  />
                </FilterGroup>
                <FilterGroup label="Priorität">
                  <ChipGroup
                    value={filters.priority}
                    onChange={(v) => update({ priority: v })}
                    options={[
                      { key: 'all',  label: 'Egal' },
                      { key: 'high', label: 'Hoch' },
                      { key: 'low',  label: 'Niedrig' },
                    ]}
                  />
                </FilterGroup>
                <FilterGroup label="Gelesen">
                  <ChipGroup
                    value={filters.readState}
                    onChange={(v) => update({ readState: v })}
                    options={[
                      { key: 'all',    label: 'Egal' },
                      { key: 'unread', label: 'Ungelesen' },
                      { key: 'read',   label: 'Gelesen' },
                    ]}
                  />
                </FilterGroup>
                <FilterGroup label="Antwort-Status" span={2}>
                  <ChipGroup
                    value={filters.replyState}
                    onChange={(v) => update({ replyState: v })}
                    options={[
                      { key: 'all',       label: 'Egal' },
                      { key: 'unreplied', label: 'Wartet auf Antwort' },
                      { key: 'replied',   label: 'Schon geantwortet' },
                    ]}
                  />
                </FilterGroup>
              </FilterGrid>
            </Accordion>

            <Accordion title="Zuweisung" activeCount={sectionActive.assignment}>
              <FilterGroup label="Zugewiesen an">
                <MultiSelectDropdown
                  value={filters.assignedTo}
                  onChange={(v) => update({ assignedTo: v })}
                  options={assignedOptions}
                  placeholderAll="Alle Mitarbeiter"
                  searchPlaceholder="Mitarbeiter suchen …"
                  triggerFormat="names"
                />
              </FilterGroup>
            </Accordion>

            <Accordion title="AI Label" activeCount={sectionActive.ai} aiBadge>
              <FilterGrid>
                <FilterGroup label="AI-Label" span={2}>
                  <MultiSelectDropdown
                    value={filters.aiLabels}
                    onChange={(v) => update({ aiLabels: v })}
                    options={labelOptions}
                    placeholderAll="Alle Labels"
                    searchPlaceholder="Label suchen …"
                    triggerFormat="names"
                  />
                </FilterGroup>
                <FilterGroup label="Sentiment" span={2}>
                  <ChipGroup
                    value={filters.sentiment}
                    onChange={(v) => update({ sentiment: v })}
                    options={[
                      { key: 'all',      label: 'Egal' },
                      { key: 'positive', label: 'Positiv', dot: '#10B981' },
                      { key: 'neutral',  label: 'Neutral', dot: '#94A3B8' },
                      { key: 'negative', label: 'Negativ', dot: '#EF4444' },
                    ]}
                  />
                </FilterGroup>
              </FilterGrid>
            </Accordion>

            <Accordion title="Tags" activeCount={sectionActive.tags}>
              <FilterGrid>
                <FilterGroup label="Muss einen Tag haben">
                  <MultiSelectDropdown
                    value={filters.includeTags}
                    onChange={(v) => update({ includeTags: v })}
                    options={tagOptions}
                    placeholderAll="Alle Tags"
                    searchPlaceholder="Tag suchen …"
                    triggerFormat="names"
                  />
                </FilterGroup>
                <FilterGroup label="Darf NICHT haben">
                  <MultiSelectDropdown
                    value={filters.excludeTags}
                    onChange={(v) => update({ excludeTags: v })}
                    options={tagOptions}
                    placeholderAll="Keine Ausschlüsse"
                    searchPlaceholder="Tag suchen …"
                    triggerFormat="names"
                  />
                </FilterGroup>
              </FilterGrid>
            </Accordion>

            <Accordion title="Zeit, Entwurf & Snooze" activeCount={sectionActive.time}>
              <FilterGrid>
                <FilterGroup label="Alter">
                  <ChipGroup
                    value={filters.age}
                    onChange={(v) => update({ age: v })}
                    countFor={(v) => countFor('age', v)}
                    options={[
                      { key: 'all', label: 'Egal' },
                      { key: '24',  label: '> 24 h' },
                      { key: '48',  label: '> 2 Tage' },
                      { key: '168', label: '> 1 Woche' },
                    ]}
                  />
                </FilterGroup>
                <FilterGroup label="Entwurf">
                  <ChipGroup
                    value={filters.hasDraft}
                    onChange={(v) => update({ hasDraft: v })}
                    countFor={(v) => countFor('hasDraft', v)}
                    options={[
                      { key: 'all', label: 'Egal' },
                      { key: 'yes', label: 'Nur mit' },
                      { key: 'no',  label: 'Ohne' },
                    ]}
                  />
                </FilterGroup>
                <FilterGroup label="Snooze-Status">
                  <ChipGroup
                    value={filters.snoozeState}
                    onChange={(v) => update({ snoozeState: v })}
                    countFor={(v) => countFor('snoozeState', v)}
                    options={[
                      { key: 'active',  label: 'Aktiv' },
                      { key: 'snoozed', label: 'Gesnoozed' },
                      { key: 'all',     label: 'Alle' },
                    ]}
                  />
                </FilterGroup>
              </FilterGrid>
            </Accordion>

            <Accordion title="Letzte Antwort von" activeCount={sectionActive.reply}>
              <FilterGroup label="Zuletzt geantwortet hat">
                <ChipGroup
                  value={filters.lastReplyFrom}
                  onChange={(v) => update({ lastReplyFrom: v })}
                  options={[
                    { key: 'all',      label: 'Egal' },
                    { key: 'customer', label: 'Kunde' },
                    { key: 'agent',    label: 'Agent' },
                    { key: 'bot',      label: 'KI-Agent' },
                  ]}
                />
              </FilterGroup>
            </Accordion>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
          padding: '12px 18px',
          borderTop: '1px solid #F1F5F9', flexShrink: 0,
          background: '#FAFBFC',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{
              fontSize: 13, fontWeight: 600, color: '#0F172A',
              fontVariantNumeric: 'tabular-nums',
            }}>
              {matchCount}
            </span>
            <span style={{ fontSize: 12, color: '#64748B' }}>
              {matchCount === 1 ? 'Ticket' : 'Tickets'}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={onClose} style={ghostBtn}>Abbrechen</button>
            <button
              onClick={handleSave}
              disabled={!canSave}
              style={{
                ...primaryBtn,
                background: canSave ? '#6366F1' : '#CBD5E1',
                cursor: canSave ? 'pointer' : 'default',
                boxShadow: canSave ? '0 1px 2px rgba(99,102,241,0.25)' : 'none',
              }}
              onMouseEnter={e => { if (canSave) e.currentTarget.style.background = '#4F46E5'; }}
              onMouseLeave={e => { if (canSave) e.currentTarget.style.background = '#6366F1'; }}
            >
              Speichern
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

/* ── Primitives ── */

function FieldLabel({ children }) {
  return (
    <div style={{
      fontSize: 11.5, fontWeight: 600, color: '#475569',
      letterSpacing: '-0.005em',
    }}>
      {children}
    </div>
  );
}

function FilterGrid({ children }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: 12,
    }}>
      {children}
    </div>
  );
}

function FilterGroup({ label, children, span = 1 }) {
  return (
    <div style={{ gridColumn: span === 2 ? '1 / -1' : 'auto' }}>
      <div style={{
        fontSize: 11, fontWeight: 500, color: '#94A3B8',
        letterSpacing: '-0.005em',
        marginBottom: 6, paddingLeft: 2,
      }}>
        {label}
      </div>
      {children}
    </div>
  );
}

/* ── Accordion ── */
function Accordion({ title, activeCount = 0, aiBadge = false, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={{
      border: '1px solid #E2E8F0', borderRadius: 8,
      background: '#FFFFFF',
      overflow: 'hidden',
    }}>
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          width: '100%',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '10px 12px',
          background: open ? '#F8FAFC' : '#FFFFFF',
          border: 'none', cursor: 'pointer',
          fontFamily: 'inherit',
          transition: 'background 120ms',
        }}
        onMouseEnter={e => { if (!open) e.currentTarget.style.background = '#F8FAFC'; }}
        onMouseLeave={e => { if (!open) e.currentTarget.style.background = '#FFFFFF'; }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{
            fontSize: 13, fontWeight: 600, color: '#0F172A',
            letterSpacing: '-0.005em',
          }}>
            {title}
          </span>
          {aiBadge && (
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 3,
              fontSize: 10, fontWeight: 600,
              color: '#6366F1',
              padding: '1px 6px', borderRadius: 4,
              background: '#EEF2FF',
              letterSpacing: '0.02em',
            }}>
              <Sparkles size={9} strokeWidth={2.2} />
              KI
            </span>
          )}
          {activeCount > 0 && (
            <span style={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              minWidth: 18, height: 18, padding: '0 5px',
              fontSize: 10.5, fontWeight: 600, color: '#4338CA',
              background: '#EEF2FF',
              border: '1px solid rgba(99,102,241,0.2)',
              borderRadius: 10,
              fontVariantNumeric: 'tabular-nums',
            }}>
              {activeCount}
            </span>
          )}
        </div>
        {open
          ? <ChevronUp size={13} color="#94A3B8" strokeWidth={1.8} />
          : <ChevronDown size={13} color="#94A3B8" strokeWidth={1.8} />}
      </button>
      {open && (
        <div style={{
          padding: '10px 12px 12px',
          borderTop: '1px solid #F1F5F9',
          background: '#FFFFFF',
        }}>
          {children}
        </div>
      )}
    </div>
  );
}

/* ── VisibilityPill ── */
function VisibilityPill({ active, onClick, label, hint }) {
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1,
        display: 'flex', flexDirection: 'column', alignItems: 'flex-start',
        gap: 1,
        padding: '8px 10px', borderRadius: 8,
        background: active ? '#EEF2FF' : '#FFFFFF',
        border: `1px solid ${active ? 'rgba(99,102,241,0.35)' : '#E2E8F0'}`,
        cursor: 'pointer', fontFamily: 'inherit',
        textAlign: 'left',
        transition: 'background 120ms, border-color 120ms',
      }}
      onMouseEnter={e => { if (!active) e.currentTarget.style.background = '#F8FAFC'; }}
      onMouseLeave={e => { if (!active) e.currentTarget.style.background = '#FFFFFF'; }}
    >
      <span style={{
        fontSize: 12.5, fontWeight: 600,
        color: active ? '#4338CA' : '#0F172A',
      }}>
        {label}
      </span>
      <span style={{
        fontSize: 11, fontWeight: 500,
        color: active ? 'rgba(67,56,202,0.75)' : '#94A3B8',
      }}>
        {hint}
      </span>
    </button>
  );
}

/* ── useAnchoredPopover — misst Trigger, flippt je nach Platz nach oben ── */
function useAnchoredPopover(triggerRef, open, onClose, estimatedHeight = 300) {
  const popoverRef = useRef(null);
  const [pos, setPos] = useState(null);

  useLayoutEffect(() => {
    if (!open || !triggerRef.current) { setPos(null); return; }
    const measure = () => {
      const t = triggerRef.current;
      if (!t) return;
      const r = t.getBoundingClientRect();
      const vh = window.innerHeight;
      const spaceBelow = vh - r.bottom - 8;
      const spaceAbove = r.top - 8;
      const wantHeight = popoverRef.current?.offsetHeight || estimatedHeight;
      const openUp = spaceBelow < Math.min(wantHeight, 240) && spaceAbove > spaceBelow;
      setPos({
        left: Math.max(8, r.left),
        width: r.width,
        openUp,
        top:    openUp ? undefined : r.bottom + 4,
        bottom: openUp ? vh - r.top + 4 : undefined,
        maxHeight: openUp ? spaceAbove : spaceBelow,
      });
    };
    measure();
    const onScroll = () => onClose?.();
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', onScroll, true);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [open, triggerRef, onClose, estimatedHeight]);

  useEffect(() => {
    if (!open) return;
    const h = (e) => {
      if (triggerRef.current?.contains(e.target)) return;
      if (popoverRef.current?.contains(e.target)) return;
      onClose?.();
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [open, triggerRef, onClose]);

  return { popoverRef, pos };
}

/* ── CategoryDropdown ── */
function CategoryDropdown({ value, onChange, options }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const { popoverRef, pos } = useAnchoredPopover(triggerRef, open, () => setOpen(false), 220);
  const current = options.find(o => o.key === value) || options[0];
  return (
    <>
      <button
        ref={triggerRef}
        onClick={() => setOpen(v => !v)}
        style={{
          width: '100%',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
          height: 36, padding: '0 12px', borderRadius: 8,
          background: open ? '#F8FAFC' : '#FFFFFF',
          border: `1px solid ${open ? '#CBD5E1' : '#E2E8F0'}`,
          fontSize: 13, fontWeight: 500, color: '#0F172A',
          cursor: 'pointer', fontFamily: 'inherit',
          textAlign: 'left',
          transition: 'background 120ms, border-color 120ms',
        }}
        onMouseEnter={e => { if (!open) e.currentTarget.style.background = '#F8FAFC'; }}
        onMouseLeave={e => { if (!open) e.currentTarget.style.background = '#FFFFFF'; }}
      >
        <span>{current.label}</span>
        <ChevronDown size={13} color="#94A3B8" strokeWidth={1.8} />
      </button>
      {open && pos && createPortal(
        <div
          ref={popoverRef}
          style={{
            position: 'fixed',
            left: pos.left, width: pos.width,
            top: pos.top, bottom: pos.bottom,
            maxHeight: pos.maxHeight,
            background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 8,
            boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 12px 32px rgba(15,23,42,0.12)',
            zIndex: 120, padding: 4,
            overflow: 'auto',
          }}
        >
          {options.map(opt => {
            const active = value === opt.key;
            return (
              <button
                key={opt.key}
                onClick={() => { onChange(opt.key); setOpen(false); }}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  gap: 10, width: '100%', padding: '8px 10px', borderRadius: 6,
                  background: active ? '#EEF2FF' : 'transparent',
                  border: 'none', cursor: 'pointer',
                  textAlign: 'left', fontFamily: 'inherit',
                  transition: 'background 100ms',
                }}
                onMouseEnter={e => { if (!active) e.currentTarget.style.background = '#F8FAFC'; }}
                onMouseLeave={e => { if (!active) e.currentTarget.style.background = active ? '#EEF2FF' : 'transparent'; }}
              >
                <span style={{
                  fontSize: 13, fontWeight: active ? 600 : 500,
                  color: active ? '#4338CA' : '#0F172A',
                }}>
                  {opt.label}
                </span>
                {active && <Check size={12} color="#6366F1" strokeWidth={2.4} />}
              </button>
            );
          })}
        </div>,
        document.body
      )}
    </>
  );
}

/* ── Chips ── */
function Chip({ active, count, onClick, dot, children }) {
  const showCount = typeof count === 'number';
  return (
    <button
      onClick={onClick}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        height: 28, padding: '0 10px', borderRadius: 7,
        background: active ? '#EEF2FF' : '#FFFFFF',
        border: `1px solid ${active ? 'rgba(99,102,241,0.3)' : '#E2E8F0'}`,
        fontSize: 12, fontWeight: active ? 600 : 500,
        color: active ? '#4338CA' : '#334155',
        cursor: 'pointer', fontFamily: 'inherit',
        transition: 'background 120ms, border-color 120ms',
      }}
      onMouseEnter={e => { if (!active) e.currentTarget.style.background = '#F8FAFC'; }}
      onMouseLeave={e => { if (!active) e.currentTarget.style.background = '#FFFFFF'; }}
    >
      {dot && (
        <span style={{
          width: 7, height: 7, borderRadius: '50%', background: dot, flexShrink: 0,
        }} />
      )}
      {children}
      {showCount && (
        <span style={{
          fontSize: 10.5, fontWeight: 500,
          color: active ? 'rgba(67,56,202,0.7)' : '#CBD5E1',
          fontVariantNumeric: 'tabular-nums',
        }}>
          {count}
        </span>
      )}
    </button>
  );
}

function ChipGroup({ value, onChange, options, countFor }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
      {options.map(opt => {
        const active = value === opt.key;
        const Icon = opt.icon;
        const n = countFor ? countFor(opt.key) : undefined;
        return (
          <Chip key={opt.key} active={active} count={n} dot={opt.dot} onClick={() => onChange(opt.key)}>
            {Icon && <Icon size={12} strokeWidth={1.8} />}
            {opt.label}
          </Chip>
        );
      })}
    </div>
  );
}

/* ── MultiSelectDropdown ── */
function MultiSelectDropdown({
  value, onChange, options, placeholderAll, searchPlaceholder,
  triggerFormat = 'count', // 'count' → "3 ausgewählt" | 'names' → "Louis (+2)"
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const triggerRef = useRef(null);
  const inputRef = useRef(null);
  const { popoverRef, pos } = useAnchoredPopover(triggerRef, open, () => setOpen(false), 320);

  useEffect(() => {
    if (!open) { setQuery(''); return; }
    setTimeout(() => inputRef.current?.focus(), 0);
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(o => o.label.toLowerCase().includes(q));
  }, [query, options]);

  const toggle = (key) => {
    onChange(value.includes(key) ? value.filter(k => k !== key) : [...value, key]);
  };

  const selectedCount = value.length;
  const triggerLabel = (() => {
    if (selectedCount === 0) return placeholderAll;
    if (selectedCount === 1) {
      const o = options.find(opt => opt.key === value[0]);
      return o?.label || `${selectedCount} ausgewählt`;
    }
    if (triggerFormat === 'names') {
      const first = options.find(opt => opt.key === value[0])?.label || '';
      const rest = selectedCount - 1;
      return `${first} (+${rest})`;
    }
    return `${selectedCount} ausgewählt`;
  })();

  return (
    <>
      <button
        ref={triggerRef}
        onClick={() => setOpen(v => !v)}
        style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'space-between',
          gap: 6, width: '100%',
          height: 34, padding: '0 10px 0 12px', borderRadius: 7,
          background: open ? '#F8FAFC' : '#FFFFFF',
          border: `1px solid ${open ? '#CBD5E1' : '#E2E8F0'}`,
          fontSize: 12.5,
          fontWeight: selectedCount > 0 ? 500 : 400,
          color: selectedCount > 0 ? '#0F172A' : '#94A3B8',
          cursor: 'pointer', fontFamily: 'inherit',
          transition: 'background 120ms, border-color 120ms',
          textAlign: 'left',
        }}
        onMouseEnter={e => { if (!open) e.currentTarget.style.background = '#F8FAFC'; }}
        onMouseLeave={e => { if (!open) e.currentTarget.style.background = '#FFFFFF'; }}
      >
        <span style={{
          flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>
          {triggerLabel}
        </span>
        {selectedCount > 0 && (
          <span
            onClick={(e) => { e.stopPropagation(); onChange([]); }}
            title="Auswahl leeren"
            style={{
              width: 16, height: 16, display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#94A3B8', cursor: 'pointer', borderRadius: 3,
            }}
            onMouseEnter={e => (e.currentTarget.style.color = '#DC2626')}
            onMouseLeave={e => (e.currentTarget.style.color = '#94A3B8')}
          >
            <X size={11} strokeWidth={2} />
          </span>
        )}
        <ChevronDown size={12} color="#94A3B8" strokeWidth={1.8} />
      </button>

      {open && pos && createPortal(
        <div
          ref={popoverRef}
          style={{
            position: 'fixed',
            left: pos.left, width: pos.width,
            top: pos.top, bottom: pos.bottom,
            maxHeight: Math.min(pos.maxHeight, 320),
            background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 8,
            boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 12px 32px rgba(15,23,42,0.12)',
            zIndex: 120, fontFamily: 'inherit',
            overflow: 'hidden',
            display: 'flex', flexDirection: 'column',
          }}
        >
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '8px 10px', borderBottom: '1px solid #F1F5F9',
            flexShrink: 0,
          }}>
            <Search size={12} color="#94A3B8" strokeWidth={1.8} />
            <input
              ref={inputRef}
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder={searchPlaceholder || 'Suchen …'}
              style={{
                flex: 1, border: 'none', outline: 'none', background: 'transparent',
                fontSize: 12.5, color: '#0F172A', fontFamily: 'inherit', minWidth: 0,
              }}
            />
            {selectedCount > 0 && (
              <span style={{
                fontSize: 10.5, fontWeight: 600, color: '#6366F1',
                background: '#EEF2FF', padding: '2px 6px', borderRadius: 4,
                fontVariantNumeric: 'tabular-nums',
              }}>
                {selectedCount} gewählt
              </span>
            )}
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: 4 }}>
            {filtered.length === 0 ? (
              <div style={{ padding: '10px', fontSize: 12, color: '#94A3B8', textAlign: 'center' }}>
                Nichts gefunden
              </div>
            ) : (
              filtered.map(opt => {
                const selected = value.includes(opt.key);
                return (
                  <button
                    key={opt.key}
                    onClick={() => toggle(opt.key)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      width: '100%', padding: '6px 8px', borderRadius: 6,
                      background: selected ? '#F8FAFC' : 'transparent',
                      border: 'none', cursor: 'pointer',
                      textAlign: 'left', fontFamily: 'inherit',
                      transition: 'background 100ms',
                    }}
                    onMouseEnter={e => { if (!selected) e.currentTarget.style.background = '#F8FAFC'; }}
                    onMouseLeave={e => { if (!selected) e.currentTarget.style.background = 'transparent'; }}
                  >
                    {opt.renderPrefix?.()}
                    <span style={{
                      flex: 1, fontSize: 13, color: '#1E293B',
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    }}>
                      {opt.label}
                      {opt.meta && (
                        <span style={{ color: '#94A3B8', marginLeft: 5, fontSize: 11 }}>
                          · {opt.meta}
                        </span>
                      )}
                    </span>
                    {selected && <Check size={12} color="#6366F1" strokeWidth={2.4} />}
                  </button>
                );
              })
            )}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

/* ── IconPickerTrigger ── */
function IconPickerTrigger({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [open]);
  const current = ICON_CHOICES.find(i => i.key === value) || ICON_CHOICES[0];
  const CurrentIcon = current.Icon;
  return (
    <div ref={ref} style={{ position: 'relative', flexShrink: 0 }}>
      <button
        onClick={() => setOpen(v => !v)}
        title="Icon wählen"
        style={{
          width: 36, height: 36, borderRadius: 8,
          background: open ? '#EEF2FF' : '#F8FAFC',
          border: `1px solid ${open ? '#C7D2FE' : '#E2E8F0'}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', color: open ? '#6366F1' : '#64748B',
          transition: 'background 120ms, border-color 120ms',
        }}
      >
        <CurrentIcon size={14} strokeWidth={1.8} />
      </button>
      {open && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, marginTop: 6,
          background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 10,
          padding: 4, zIndex: 30,
          boxShadow: '0 8px 24px rgba(15,23,42,0.1)',
          display: 'grid', gridTemplateColumns: 'repeat(6, 32px)', gap: 2,
        }}>
          {ICON_CHOICES.map(({ key, Icon }) => {
            const active = value === key;
            return (
              <button
                key={key}
                onClick={() => { onChange(key); setOpen(false); }}
                style={{
                  width: 32, height: 32, borderRadius: 6,
                  background: active ? '#EEF2FF' : 'transparent',
                  border: 'none', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: active ? '#6366F1' : '#64748B',
                  transition: 'background 120ms',
                }}
                onMouseEnter={e => { if (!active) e.currentTarget.style.background = '#F1F5F9'; }}
                onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
              >
                <Icon size={13} strokeWidth={1.8} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ── Shared styles ── */
const closeBtn = {
  width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
  background: 'transparent', border: 'none', borderRadius: 6, cursor: 'pointer', color: '#94A3B8',
  transition: 'background 120ms',
};
const ghostBtn = {
  height: 34, padding: '0 14px', borderRadius: 8,
  fontSize: 13, fontWeight: 500, color: '#64748B',
  background: '#FFFFFF', border: '1px solid #E2E8F0',
  cursor: 'pointer', fontFamily: 'inherit',
  transition: 'background 120ms',
};
const primaryBtn = {
  height: 34, padding: '0 16px', borderRadius: 8,
  fontSize: 13, fontWeight: 600, color: '#FFFFFF',
  background: '#6366F1', border: 'none', cursor: 'pointer',
  fontFamily: 'inherit', boxShadow: '0 1px 2px rgba(99,102,241,0.25)',
  transition: 'background 120ms',
};
