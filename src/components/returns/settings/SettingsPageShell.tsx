import React from "react";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { toast } from "sonner";

type Props = {
  title: string;
  subtitle?: string;
  actionsRight?: React.ReactNode;
  onSave?: () => void;
  children: React.ReactNode;
};

export default function SettingsPageShell({ title, subtitle, actionsRight, onSave, children }: Props) {
  const handleSave = () => {
    if (onSave) onSave();
    // eslint-disable-next-line no-console
    console.log("SAVE_CLICK (Demo)");
    toast.success("Gespeichert (Demo)");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-2">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <a href="#">Retouren</a>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <a href="#">Einstellungen</a>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{title}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
            {subtitle && <p className="text-slate-500 mt-1 text-sm">{subtitle}</p>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {actionsRight}
          <Button onClick={handleSave}>Speichern</Button>
        </div>
      </div>

      <div>{children}</div>
    </div>
  );
}