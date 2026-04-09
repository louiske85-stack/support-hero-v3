import React from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import StatusDot from "./StatusDot";

type IconType = React.ComponentType<{ className?: string }>;

export default function IntegrationCard({
  title,
  subtitle,
  description,
  status,
  tags = [],
  icon: Icon,
  primaryActionLabel,
  onPrimaryAction,
  secondaryActionLabel,
  onSecondaryAction,
  dangerActionLabel,
  onDangerAction,
}: {
  title: string;
  subtitle?: string;
  description?: string;
  status: string;
  tags?: string[];
  icon?: IconType;
  primaryActionLabel: string;
  onPrimaryAction: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  dangerActionLabel?: string;
  onDangerAction?: () => void;
}) {
  return (
    <Card className="rounded-xl border bg-white shadow-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-slate-50 border flex items-center justify-center">
              {Icon ? <Icon className="h-6 w-6 text-slate-600" /> : <div className="h-6 w-6" />}
            </div>
            <div>
              <CardTitle className="text-base">{title}</CardTitle>
              {subtitle && <div className="text-xs text-slate-500 mt-0.5">{subtitle}</div>}
            </div>
          </div>
          <StatusDot status={status} />
        </div>
      </CardHeader>
      <CardContent>
        {description && (
          <p className="text-sm text-slate-600">{description}</p>
        )}
        {tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {tags.map((t, i) => (
              <Badge key={i} variant="secondary" className="text-[11px]">{t}</Badge>
            ))}
          </div>
        )}
      </CardContent>
      <CardFooter className="pt-0 flex items-center justify-between">
        <div>
          {dangerActionLabel && onDangerAction && (
            <Button variant="destructive" size="sm" onClick={onDangerAction}>{dangerActionLabel}</Button>
          )}
        </div>
        <div className="flex gap-2">
          {secondaryActionLabel && onSecondaryAction && (
            <Button variant="ghost" size="sm" onClick={onSecondaryAction}>{secondaryActionLabel}</Button>
          )}
          <Button size="sm" onClick={onPrimaryAction}>{primaryActionLabel}</Button>
        </div>
      </CardFooter>
    </Card>
  );
}