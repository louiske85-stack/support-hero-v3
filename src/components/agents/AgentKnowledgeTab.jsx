import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Trash2, Globe, FileText } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function AgentKnowledgeTab({ agentId, initialSources = [] }) {
  const [sources, setSources] = useState(initialSources);
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [adding, setAdding] = useState(false);

  useEffect(() => { setSources(initialSources); }, [initialSources]);

  const addWebsite = async () => {
    const url = websiteUrl.trim();
    if (!url) return;
    setAdding(true);
    try {
      const created = await base44.entities.KnowledgeSource.create({
        agent_id: agentId,
        type: "websites",
        name: url.replace(/^https?:\/\//, ""),
        content: url,
      });
      setSources((prev) => [...prev, created]);
      setWebsiteUrl("");
    } finally { setAdding(false); }
  };

  const addFile = async (file) => {
    if (!file) return;
    const ext = file.name.toLowerCase().split(".").pop();
    if (!["pdf", "txt"].includes(ext)) return;
    setAdding(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      const created = await base44.entities.KnowledgeSource.create({
        agent_id: agentId,
        type: "files",
        name: file.name,
        content: file_url,
      });
      setSources((prev) => [...prev, created]);
    } finally { setAdding(false); }
  };

  const removeSource = async (src) => {
    await base44.entities.KnowledgeSource.delete(src.id);
    setSources((prev) => prev.filter((s) => s.id !== src.id));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <h3 className="text-sm font-semibold text-slate-900 mb-1">Wissensquellen</h3>
        <p className="text-xs text-slate-500">Diese Quellen erweitern die Wissensbasis des Agents.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <h4 className="text-sm font-semibold text-slate-900 mb-2">Website hinzufügen</h4>
          <div className="flex gap-2">
            <Input placeholder="https://..." value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} />
            <Button onClick={addWebsite} disabled={adding || !websiteUrl}>Hinzufügen</Button>
          </div>
          <p className="text-xs text-slate-500 mt-2">Nur öffentlich zugängliche Seiten.</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <h4 className="text-sm font-semibold text-slate-900 mb-2">Datei hochladen (PDF, TXT)</h4>
          <input type="file" accept=".pdf,.txt" onChange={(e) => addFile(e.target.files?.[0])} />
          <p className="text-xs text-slate-500 mt-2">Max. übliche Dateigrößen; größere Dateien können abgelehnt werden.</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="grid grid-cols-[40px_1fr_120px_80px] px-5 py-3 bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
          <div></div>
          <div>Name</div>
          <div>Typ</div>
          <div className="text-right">Aktion</div>
        </div>
        <div className="divide-y divide-slate-100">
          {sources.map((s) => {
            const isWebsite = s.data?.type === "websites" || s.type === "websites";
            const type = s.data?.type || s.type;
            const name = s.data?.name || s.name;
            return (
              <div key={s.id} className="grid grid-cols-[40px_1fr_120px_80px] px-5 py-4 items-center">
                <div className="text-slate-500">{isWebsite ? <Globe className="w-4 h-4" /> : <FileText className="w-4 h-4" />}</div>
                <div className="text-[13px] text-slate-900">{name}</div>
                <div>
                  <Badge className="bg-slate-100 text-slate-700 border border-slate-200">{type}</Badge>
                </div>
                <div className="flex justify-end">
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-red-600" onClick={() => removeSource(s)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            );
          })}
          {sources.length === 0 && (
            <div className="p-6 text-center text-sm text-slate-500">Noch keine Wissensquellen hinzugefügt.</div>
          )}
        </div>
      </div>
    </div>
  );
}