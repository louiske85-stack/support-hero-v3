import React from "react";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import GradientAvatar from "@/components/rules/GradientAvatar.jsx";

const NAMES = ["Emmi", "Lisa", "Lotte", "Sophia", "Simon"];

export default function AvatarSopSelector({ avatarSops = {}, setAvatarSops = () => {}, sops = [] }) {
  const handleChange = (name, sopId) => {
    setAvatarSops({ ...avatarSops, [name]: sopId });
  };

  return (
    <Card className="p-5">
      <div className="mb-3">
        <div className="text-sm font-semibold text-slate-900">SOP je Avatar</div>
        <p className="text-xs text-slate-600">Ordne jedem Standard-Avatar eine SOP zu.</p>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        {NAMES.map((name) => (
          <div key={name} className="flex items-center gap-3">
            <GradientAvatar name={name} size={28} />
            <div className="flex-1">
              <Label className="text-xs text-slate-600">{name}</Label>
              <Select value={avatarSops?.[name] || ""} onValueChange={(v) => handleChange(name, v)}>
                <SelectTrigger className="h-8 text-sm">
                  <SelectValue placeholder="SOP wählen" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>Keine</SelectItem>
                  {sops.map((s) => (
                    <SelectItem key={s.id || s.title} value={s.id || s.title}>{s.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}