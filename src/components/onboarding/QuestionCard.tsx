import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ExampleTextarea from "./ExampleTextarea";

type Props = {
  title: string;
  helper?: string;
  example: string;
  value: string;
  onChange: (v: string) => void;
};

export default function QuestionCard({ title, helper, example, value, onChange }: Props) {
  return (
    <Card className="bg-white">
      <CardHeader>
        <CardTitle className="text-slate-900 text-base">{title}</CardTitle>
        {helper && <p className="text-xs text-slate-500 mt-1">{helper}</p>}
      </CardHeader>
      <CardContent>
        <ExampleTextarea value={value} onChange={onChange} example={example} />
      </CardContent>
    </Card>
  );
}