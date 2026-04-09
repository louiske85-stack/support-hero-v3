import React from "react";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import GradientAvatar from "@/components/rules/GradientAvatar.jsx";

export default function CustomAvatarEditor({ customAvatar = {}, setCustomAvatar = () => {} }) {
  const { name = "", gradient = "", description = "" } = customAvatar || {};

  return (
    <Card className="p-5">
      <div className="mb-3">
        <div className="text-sm font-semibold text-slate-900">Custom-Avatar</div>
        <p className="text-xs text-slate-600">Erstelle einen eigenen Avatar mit individuellem Gradient passend zu deiner Marke.</p>
      </div>

      <div className="flex items-center gap-4">
        <GradientAvatar name={name || "Lisa"} customGradient={gradient || undefined} size={40} />
        <div className="grid sm:grid-cols-3 gap-3 w-full">
          <div>
            <Label className="text-xs text-slate-600">Name</Label>
            <Input value={name} onChange={(e) => setCustomAvatar({ ...customAvatar, name: e.target.value })} placeholder="z.B. BrandBuddy" />
          </div>
          <div className="sm:col-span-2">
            <Label className="text-xs text-slate-600">CSS-Gradient</Label>
            <Input value={gradient} onChange={(e) => setCustomAvatar({ ...customAvatar, gradient: e.target.value })} placeholder="z.B. radial-gradient(circle at 30% 30%, #aaf, #55f)" />
          </div>
        </div>
      </div>

      <div className="mt-4">
        <Label className="text-xs text-slate-600">Beschreibung</Label>
        <Textarea
          rows={5}
          value={description}
          onChange={(e) => setCustomAvatar({ ...customAvatar, description: e.target.value })}
          placeholder="Wie spricht der Avatar? Tonalität, Dos & Don'ts, Beispiele ..."
        />
      </div>
    </Card>
  );
}