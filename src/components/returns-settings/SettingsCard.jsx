import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function SettingsCard({ icon: Icon, title, description, tags = [], href, onClick }) {
  const CardInner = (
      <Card className="h-full bg-white border border-slate-200 hover:border-violet-300/60 transition-colors shadow-sm hover:shadow-md focus-visible:ring-2 focus-visible:ring-violet-500/20">
        <CardHeader className="flex flex-row items-start justify-between pb-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100">
              {Icon && <Icon className="h-5 w-5" />}
            </div>
            <CardTitle className="text-base font-semibold text-slate-900">{title}</CardTitle>
          </div>
          <ChevronRight className="h-5 w-5 text-slate-300 group-hover:text-violet-500 transition-colors" />
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-sm text-slate-600 leading-relaxed">
            {description}
          </p>
          {tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {tags.map((t) => (
                <Badge key={t} variant="secondary" className="bg-slate-100 text-slate-700 border border-slate-200">
                  {t}
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className="group block focus:outline-none w-full text-left">
        {CardInner}
      </button>
    );
  }

  return (
    <Link to={href} className="group block focus:outline-none">
      {CardInner}
    </Link>
  );
}