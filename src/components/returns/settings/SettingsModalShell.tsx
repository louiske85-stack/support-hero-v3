import React from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";

interface SettingsModalShellProps {
  title: string;
  subtitle?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave?: () => void;
  saveLabel?: string;
  children: React.ReactNode;
}

export default function SettingsModalShell({
  title,
  subtitle,
  open,
  onOpenChange,
  onSave,
  saveLabel = "Speichern",
  children,
}: SettingsModalShellProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 max-w-3xl w-[96vw] border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-slate-200 bg-white">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900"
          >
            <ChevronLeft className="h-5 w-5" />
            <span className="text-sm font-medium">Zurück</span>
          </button>
          <div className="text-center">
            <div className="text-base sm:text-lg font-semibold text-slate-900">{title}</div>
            {subtitle && <div className="text-xs sm:text-sm text-slate-500">{subtitle}</div>}
          </div>
          <div className="min-w-[96px] flex justify-end">
            <Button onClick={onSave} className="bg-violet-600 hover:bg-violet-700">
              {saveLabel}
            </Button>
          </div>
        </div>
        <div className="bg-white p-4 sm:p-6 max-h-[80vh] overflow-auto">{children}</div>
      </DialogContent>
    </Dialog>
  );
}