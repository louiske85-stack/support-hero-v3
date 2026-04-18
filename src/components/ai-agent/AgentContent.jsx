import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import { useAgent } from "@/components/agents/useAgent";
import AgentTabs from "@/components/ai-agent/AgentTabs";
import AgentOverviewTab from "@/components/ai-agent/AgentOverviewTab";
import TestTabContent from "@/components/ai-agent/TestTabContent";
import DatabaseSetupWizard from "@/components/database-setup/DatabaseSetupWizard.jsx";
import DatabaseTabContent from "@/components/ai-agent/DatabaseTabContent";
import OptimizationTabContent from "@/components/ai-agent/OptimizationTabContent";
import RulesTabContent from "@/components/ai-agent/RulesTabContent";



import { CATEGORIES } from "@/components/db-setup/CATEGORIES";

import DatabaseBoard from "@/components/ai-agent/DatabaseBoard";




import { MessageSquare, Save, Settings } from "lucide-react";

export default function AgentContent({ agentId }) {
  const { agent, isLoading, updateAgent, updateTag, toggleFunctionCall, chatWithAgent } = useAgent(agentId);

  const defaultAutopilot = {
    critical_handover: [],
    refunds_policy: "none",
    refunds_max_eur: 0,
    allowed_answers: ["bestellstatus", "versand", "allgemein"],
    answer_style: "freundlich_hilfsbereit",
    uncertainty_behavior: "draft"
  };

  const [agentType, setAgentType] = useState("email");
  const [model, setModel] = useState("gpt-4o-mini");
  const [temperature, setTemperature] = useState(0.7);
  const [systemPrompt, setSystemPrompt] = useState("");
  const [activeTab, setActiveTab] = useState("uebersicht");

  // Sync with ?tab=... so clicks from side navigation update the active tab
  const VALID_TABS = ['uebersicht','optimierung','datenbank','test','regeln'];
  useEffect(() => {
    const applyFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const t = params.get('tab');
      if (t && VALID_TABS.includes(t)) {
        setActiveTab(t);
      }
    };
    applyFromUrl();
    const onPop = () => applyFromUrl();
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const location = useLocation();
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const t = params.get('tab');
    if (t && VALID_TABS.includes(t) && t !== activeTab) {
      setActiveTab(t);
    }
  }, [location.search, activeTab]);

  const [autopilotDraft, setAutopilotDraft] = useState(defaultAutopilot);
  const [persistedAutopilot, setPersistedAutopilot] = useState(null);
  const [workspaceId, setWorkspaceId] = useState("");
  const [settingsId, setSettingsId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const hasUnsaved = JSON.stringify(autopilotDraft) !== JSON.stringify(persistedAutopilot || defaultAutopilot);

  const [testInput, setTestInput] = useState("");
  const [testResult, setTestResult] = useState(null);

  // Datenbank-Setup state & storage
  const [setupOpen, setSetupOpen] = useState(false);
  const [sops, setSops] = useState([]);
  const [activeCat, setActiveCat] = useState(CATEGORIES && CATEGORIES[0] && CATEGORIES[0].key || "allgemein");
  const [selectedSop, setSelectedSop] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const lsKey = `agent_sops_${workspaceId || 'default'}`;
  const setupKey = `database_setup_completed_${workspaceId || 'default'}`;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(lsKey);
      setSops(raw ? JSON.parse(raw) : []);
    } catch {
      setSops([]);
    }
  }, [lsKey]);

  const setupCompleted = (() => {
    try {return localStorage.getItem(setupKey) === 'true';} catch {return false;}
  })();

  const countsByCat = React.useMemo(() => {
    const c = {};
    sops.forEach((s) => {c[s.categoryKey] = (c[s.categoryKey] || 0) + 1;});
    return c;
  }, [sops]);

  const listedSops = React.useMemo(() => sops.filter((s) => s.categoryKey === activeCat), [sops, activeCat]);

  // Ensure a selected SOP when switching categories
  useEffect(() => {
    const next = sops.find((s) => s.categoryKey === activeCat);
    setSelectedSop(next || null);
  }, [activeCat, sops]);

  const handleStartSetup = () => setSetupOpen(true);
  const handleCompleteSetup = (created) => {
    localStorage.setItem(lsKey, JSON.stringify(created));
    localStorage.setItem(setupKey, 'true');
    setSops(created);
    setSetupOpen(false);
  };

  useEffect(() => {
    if (agent?.data) {
      setAgentType(agent.data.agent_type || "email");
      setModel(agent.data.model_name || "gpt-4o-mini");
      setTemperature(agent.data.temperature ?? 0.7);
      setSystemPrompt(agent.data.system_prompt || "");
    }
  }, [agent?.data]);

  // Ensure workspaceId is available
  useEffect(() => {
    if (workspaceId) return;
    (async () => {
      try {
        const { data } = await base44.functions.invoke("ensureWorkspace", {});
        const wid = data?.workspace_id;
        if (wid) setWorkspaceId(wid);
      } catch (_) {}
    })();
  }, [workspaceId]);

  // Load persisted Autopilot settings
  useEffect(() => {
    if (!workspaceId) return;
    (async () => {
      try {
        const settings = await base44.entities.GlobalSettings.filter({ workspace_id: workspaceId }, "-updated_date", 1);
        const current = settings?.[0];
        if (current) {
          setSettingsId(current.id);
          const ap = current.autopilot_settings || {};
          const merged = { ...defaultAutopilot, ...ap };
          setAutopilotDraft(merged);
          setPersistedAutopilot(merged);
        } else {
          setPersistedAutopilot(defaultAutopilot);
          setAutopilotDraft(defaultAutopilot);
        }
      } catch (e) {
        console.error(e);
      }
    })();
  }, [workspaceId]);

  const handleSave = async () => {
    try {
      setIsSaving(true);
      if (!workspaceId) {
        const { data } = await base44.functions.invoke("ensureWorkspace", {});
        const wid = data?.workspace_id;if (!wid) throw new Error("Kein Workspace gefunden");
        setWorkspaceId(wid);
      }
      if (settingsId) {
        await base44.entities.GlobalSettings.update(settingsId, { autopilot_settings: autopilotDraft });
        setPersistedAutopilot(autopilotDraft);
      } else {
        const created = await base44.entities.GlobalSettings.create({ workspace_id: workspaceId, autopilot_settings: autopilotDraft });
        setSettingsId(created.id);
        setPersistedAutopilot(autopilotDraft);
      }
      toast.success("KI Autopilot wurde aktualisiert");
    } catch (e) {
      toast.error("Speichern fehlgeschlagen: " + (e?.message || ""));
    } finally {
      setIsSaving(false);
    }
  };

  const handleSendChat = async ({ messages, model, temperature, systemPrompt }) => {
    try {
      const res = await chatWithAgent.mutateAsync({ messages, model, temperature, systemPrompt });
      return res;
    } catch (e) {
      toast.error("Chat fehlgeschlagen");
      return { message: "Fehler: " + (e?.message || "") };
    }
  };

  const handleToggleTagStatus = async (tag, toActive) => {
    try {
      await updateTag.mutateAsync({ id: tag.id, status: toActive ? "active" : "draft" });
      toast.success("Tag-Verhalten aktualisiert");
    } catch (e) {
      toast.error("Aktualisierung fehlgeschlagen");
    }
  };

  const handleToggleFunctionCall = async (fc) => {
    try {
      await toggleFunctionCall.mutateAsync({ id: fc.id, is_active: !fc.data?.is_active });
      toast.success("Function Call aktualisiert");
    } catch (e) {
      toast.error("Aktualisierung fehlgeschlagen");
    }
  };

  const navigate = useNavigate();
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    const params = new URLSearchParams(location.search);
    params.set("tab", tab);
    navigate(`${window.location.pathname}?${params.toString()}`, { replace: true });
  };



  const MOCK_TEST_RESULT = {
    status: "Auto-Send",
    answer: "Gerne helfe ich Ihnen mit der Rückgabe weiter. Da Ihre Bestellung vor 10 Tagen geliefert wurde, sind Sie innerhalb der 14‑Tage-Frist. Ich habe Ihnen ein vorfrankiertes Rücksendeetikett erstellt. Sobald das Paket bei uns eingeht, erstatten wir den Betrag über die ursprüngliche Zahlungsart.",
    hint: "Stil: freundlich & sachlich",
    why: {
      sop: "Retouren – Standard (14 Tage)",
      confidence: 92,
      rules: ["Auto-Send erlaubt"],
      fallbacks: ["Keine Eskalationsregel ausgelöst"]
    }
  };
  const runTest = () => setTestResult(MOCK_TEST_RESULT);
  const applyPreset = (text) => setTestInput(text);

  const [dbAnswered, setDbAnswered] = useState(0);
  const [dbTotal, setDbTotal] = useState(30);
  const [dbAll, setDbAll] = useState(false);
  const [pendingQuestion, setPendingQuestion] = useState(null);

  // Offene Fragen ableiten (vereinfachte Logik aus SOP-Inhalten)
  const parsePairs = (content = "") => {
    const lines = (content || "").split("\n").map(l => l.trim()).filter(Boolean);
    const pairs = [];
    lines.forEach((line) => {
      if (line.startsWith("- ")) {
        const noDash = line.slice(2);
        const idx = noDash.indexOf(":");
        if (idx > -1) {
          const q = noDash.slice(0, idx).trim();
          const a = noDash.slice(idx + 1).trim();
          pairs.push({ q, a });
        }
      }
    });
    return pairs;
  };

  const openQuestions = React.useMemo(() => {
    const items = [];
    (sops || []).forEach((doc) => {
      if (doc?.source === "DatabaseSetup") {
        const pairs = parsePairs(doc?.content || "");
        pairs.forEach((p) => {
          const missing = !p.a || p.a.trim().length < 5;
          if (missing) {
            const cat = CATEGORIES.find(c => c.key === doc.categoryKey);
            items.push({
              question: p.q,
              sopId: doc.id,
              sopTitle: doc.title,
              categoryKey: doc.categoryKey,
              categoryLabel: cat?.label,
              why: "Diese Vorgabe erhöht die Antwortsicherheit und vermeidet Eskalationen.",
            });
          }
        });
      }
    });
    return items.slice(0, 8);
  }, [sops]);

  const handleAnswerJump = (item) => {
    setActiveTab('datenbank');
    setPendingQuestion({ docId: item.sopId, question: item.question });
  };

  const tabDescriptions = {
    uebersicht: "Status deines KI-Agenten auf einen Blick",
    datenbank: "Verwalte SOPs und Inhalte",
    optimierung: "Verbessere die Genauigkeit und Konfidenz deines Agenten",
    test: "Teste wie dein Agent auf Kundenanfragen reagiert",
    regeln: "Konfiguriere wie dein KI-Agent antwortet und agiert"
  };

  const tabTitles = {
    uebersicht: "Übersicht",
    datenbank: "Datenbank",
    optimierung: "Optimierung",
    test: "Test",
    regeln: "Einstellungen"
  };

  return (
    <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: '#0A2540', margin: 0 }}>KI-Autopilot</h1>
          <p style={{ fontSize: 14, color: '#697386', margin: '2px 0 0' }}>{tabDescriptions[activeTab]}</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {(hasUnsaved || isSaving) && (
            <button
              onClick={handleSave}
              disabled={isSaving}
              style={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                height: 36, padding: '0 16px', borderRadius: 6,
                border: 'none', background: '#7C6BF2',
                color: '#FFFFFF', fontSize: 14, fontWeight: 500,
                cursor: isSaving ? 'not-allowed' : 'pointer',
                opacity: isSaving ? 0.7 : 1,
                transition: 'background 0.15s',
              }}
              onMouseEnter={(e) => { if (!isSaving) e.currentTarget.style.background = '#6D5CE8'; }}
              onMouseLeave={(e) => { if (!isSaving) e.currentTarget.style.background = '#7C6BF2'; }}
            >
              {isSaving ? 'Speichert...' : 'Speichern'}
            </button>
          )}
        </div>
      </div>

      <AgentTabs activeTab={activeTab} onChange={handleTabChange} />

      <div className="mt-6">
        {activeTab === 'uebersicht' && (
          <AgentOverviewTab onNavigate={handleTabChange} />
        )}

          {activeTab === 'optimierung' && (
          <OptimizationTabContent onNavigate={handleTabChange} />
          )}

          {activeTab === 'regeln' && (
                        <RulesTabContent
                          personality={autopilotDraft?.active_personality || 'lisa'}
                          setPersonality={(v) => setAutopilotDraft({ ...autopilotDraft, active_personality: v })}
                          autoSend={!!autopilotDraft?.auto_send}
                          setAutoSend={(v) => setAutopilotDraft({ ...autopilotDraft, auto_send: !!v })}
                          confidence={autopilotDraft?.confidence_threshold ?? 90}
                          setConfidence={(v) => setAutopilotDraft({ ...autopilotDraft, confidence_threshold: v })}
                          avatarDescriptions={autopilotDraft?.avatar_descriptions || {}}
                          setAvatarDescriptions={(obj) => setAutopilotDraft({ ...autopilotDraft, avatar_descriptions: obj })}
                        />
                        )}

          {activeTab === 'test' && <TestTabContent />}

        {activeTab === 'datenbank' &&
        <>
            <DatabaseTabContent onOpenSetup={() => setSetupOpen(true)} />
            <DatabaseSetupWizard
              open={setupOpen}
              onOpenChange={setSetupOpen}
              topics={CATEGORIES}
              onComplete={handleCompleteSetup}
              workspaceId={workspaceId} 
            />
          </>
        }
      </div>
    </div>);

}