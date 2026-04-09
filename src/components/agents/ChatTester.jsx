import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ChatTester({ onSendMessage, model, temperature, systemPrompt }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || pending) return;
    const userMsg = { role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setPending(true);
    try {
      const res = await onSendMessage({
        messages: [...messages, userMsg],
        model,
        temperature,
        systemPrompt,
      });
      if (res?.message) {
        setMessages((prev) => [...prev, { role: "assistant", content: res.message }]);
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="w-full h-full flex flex-col">
      <div className="p-4 border-b border-slate-200">
        <h3 className="text-sm font-semibold text-slate-900">Antworten testen</h3>
        <p className="text-xs text-slate-500">Teste hier, wie dein Agent mit den aktuellen Einstellungen antworten würde.</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 bg-[#fafafa] space-y-3">
        {messages.length === 0 && !pending && (
          <div className="flex flex-col items-center justify-center h-full text-center text-slate-400 p-8">
            <Send className="w-8 h-8 mb-3 opacity-20" />
            <p className="text-[13px]">
              Sende eine Nachricht, um die Agent-Antwort zu sehen.
            </p>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={cn("flex w-full", m.role === "user" ? "justify-end" : "justify-start")}> 
            <div className={cn(
              "max-w-[85%] px-3 py-2.5 rounded-xl text-[13px] leading-relaxed shadow-sm",
              m.role === "user" ? "bg-[#007aff] text-white" : "bg-white text-slate-900 border border-slate-200"
            )}>
              {m.content}
            </div>
          </div>
        ))}
        {pending && (
          <div className="flex justify-start w-full">
            <div className="px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-[13px] shadow-sm">
              <span className="animate-pulse">●●●</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-slate-200 bg-white">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Nachricht eingeben..."
            className="flex-1 h-9 text-[13px] bg-slate-50 border-slate-200"
          />
          <Button onClick={handleSend} disabled={pending} className="h-9 w-9 p-0 bg-[#007aff] hover:bg-[#0069d9]">
            <Send className="w-4 h-4 text-white" />
          </Button>
        </div>
      </div>
    </div>
  );
}