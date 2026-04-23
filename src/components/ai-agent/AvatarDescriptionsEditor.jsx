import React from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import GradientAvatar from "@/components/rules/GradientAvatar.jsx";

const NAMES = ["Emmi", "Lisa", "Lotte", "Sophia", "Simon"];

export default function AvatarDescriptionsEditor({ avatarDescriptions = {}, setAvatarDescriptions = () => {} }) {
  const [openFor, setOpenFor] = React.useState(null);
  const [draft, setDraft] = React.useState("");
  const handleChange = (name, value) => {
    setAvatarDescriptions({ ...avatarDescriptions, [name]: value });
  };

  return (
    <Card className="p-5">
      <div className="mb-3">
        <div className="text-sm font-semibold text-slate-900">Avatar-Beschreibungen</div>
        <p className="text-xs text-slate-600">Schreibe je Charakter, wie er spricht: Ton, Do's & Don'ts, Beispiele.</p>
      </div>
      <div className="space-y-3">
        {NAMES.map((name) => (
          <div key={name} className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <GradientAvatar name={name} size={28} />
              <div>
                <div className="text-sm font-medium text-slate-900">{name}</div>
                <div className="text-xs text-slate-500 truncate max-w-[220px]">
                  {(avatarDescriptions?.[name] || "").slice(0, 80) || "Keine Beschreibung"}
                </div>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setDraft(avatarDescriptions?.[name] || "");
                setOpenFor(name);
              }}
            >
              Beschreibung öffnen
            </Button>
          </div>
        ))}

        <Dialog open={!!openFor} onOpenChange={(v) => !v && setOpenFor(null)}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Beschreibung – {openFor}</DialogTitle>
              <DialogDescription>Definiere Ton, Beispiele und Tabus.</DialogDescription>
            </DialogHeader>
            <Textarea
              rows={8}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Beschreibung für ${openFor || ""}`}
            />
            <DialogFooter>
              <Button variant="ghost" onClick={() => setOpenFor(null)}>Abbrechen</Button>
              <button
                type="button"
                onClick={() => {
                  if (openFor) {
                    handleChange(openFor, draft);
                    toast.success('Beschreibung gespeichert');
                  }
                  setOpenFor(null);
                }}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  height: 32, padding: '0 12px',
                  fontSize: 12, fontWeight: 500,
                  color: '#FFFFFF',
                  background: '#6366F1',
                  border: 'none', borderRadius: 6,
                  cursor: 'pointer',
                  boxShadow: '0 1px 2px rgba(99,102,241,0.25)',
                  transition: 'background 120ms ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#4F46E5')}
                onMouseLeave={(e) => (e.currentTarget.style.background = '#6366F1')}
              >
                <Save size={14} strokeWidth={1.8} />
                Speichern
              </button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Card>
  );
}