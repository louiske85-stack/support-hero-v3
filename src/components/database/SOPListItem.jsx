import React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText } from "lucide-react";

export default function SOPListItem({ sop, onClick }) {
  return (
    <button onClick={onClick} className="w-full text-left">
      <Card className="p-4 hover:shadow-sm transition-all">
        <div className="flex items-start gap-3">
          <div className="h-9 w-9 rounded-md bg-slate-100 flex items-center justify-center">
            <FileText className="w-4 h-4 text-slate-600" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="font-medium text-slate-900">{sop.title}</div>
              <Badge className="bg-violet-100 text-violet-700">SOP</Badge>
              {sop.status === "Aktiv" && <Badge className="bg-emerald-100 text-emerald-700">Aktiv</Badge>}
              {sop.source?.includes("Onboarding") && <Badge variant="outline">Aus Onboarding</Badge>}
            </div>
            <div className="text-xs text-slate-500 mt-1">Zuletzt geändert: {new Date(sop.updatedAt).toLocaleString()}</div>
          </div>
        </div>
      </Card>
    </button>
  );
}