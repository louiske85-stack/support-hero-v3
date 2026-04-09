import React from "react";
import {
  Copy,
  Flag,
  MoreHorizontal,
  MoreVertical,
  Reply,
  Trash2,
  UserMinus2,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

const STATUS_COLORS = {
  online: "bg-green-500",
  dnd: "bg-red-500",
  offline: "bg-gray-400",
};

function StatusBadge({ status }) {
  return (
    <span
      aria-label={status}
      className={cn(
        "inline-block size-3 rounded-full border-2 border-background",
        STATUS_COLORS[status] || STATUS_COLORS.offline
      )}
      title={status ? status.charAt(0).toUpperCase() + status.slice(1) : ""}
    />
  );
}

function UserActionsMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          aria-label="User actions"
          className="border-muted-foreground/30"
          size="icon"
          type="button"
          variant="outline"
        >
          <MoreVertical aria-hidden="true" className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="min-w-36 rounded-lg bg-popover p-1 shadow-xl">
        <div className="flex flex-col gap-1">
          <Button className="w-full justify-start gap-2 rounded bg-transparent text-rose-600 hover:bg-accent" size="sm" variant="ghost">
            <UserMinus2 aria-hidden="true" className="size-4" />
            <span className="font-medium text-xs">Nutzer blockieren</span>
          </Button>
          <Button className="w-full justify-start gap-2 rounded bg-transparent text-destructive hover:bg-accent" size="sm" variant="ghost">
            <Trash2 aria-hidden="true" className="size-4" />
            <span className="font-medium text-xs">Konversation löschen</span>
          </Button>
          <Button className="w-full justify-start gap-2 rounded bg-transparent text-yellow-600 hover:bg-accent" size="sm" variant="ghost">
            <Flag aria-hidden="true" className="size-4" />
            <span className="font-medium text-xs">Nutzer melden</span>
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function MessageActions({ isMe }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          aria-label="Message actions"
          className="size-7 rounded bg-background hover:bg-accent"
          size="icon"
          variant="ghost"
        >
          <MoreHorizontal aria-hidden="true" className="size-3.5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="center" className="w-40 rounded-lg bg-popover p-1 shadow-xl">
        <div className="flex flex-col gap-1">
          <Button className="w-full justify-start gap-2 rounded px-2 py-1 text-xs" size="sm" variant="ghost">
            <Reply aria-hidden="true" className="size-3" />
            <span>Antworten</span>
          </Button>
          <Button className="w-full justify-start gap-2 rounded px-2 py-1 text-xs" size="sm" variant="ghost">
            <Copy aria-hidden="true" className="size-3" />
            <span>Kopieren</span>
          </Button>
          {isMe && (
            <Button className="w-full justify-start gap-2 rounded px-2 py-1 text-destructive text-xs" size="sm" variant="ghost">
              <Trash2 aria-hidden="true" className="size-3" />
              <span>Löschen</span>
            </Button>
          )}
          <Button className="w-full justify-start gap-2 rounded px-2 py-1 text-xs text-yellow-600" size="sm" variant="ghost">
            <Flag aria-hidden="true" className="size-3" />
            <span>Melden</span>
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * MessageConversation — premium chat-style message list.
 *
 * Props:
 *  - messages: array of { id, text, sender, senderName, time, type, isAI }
 *  - customerName: string
 *  - customerEmail: string
 *  - customerStatus: "online" | "dnd" | "offline"
 *  - showHeader: boolean (default false — toolbar is handled externally)
 *  - className: string
 */
export default function MessageConversation({
  messages = [],
  customerName = "Kunde",
  customerEmail,
  customerStatus = "offline",
  showHeader = false,
  className,
}) {
  const customerUser = {
    id: "customer",
    name: customerName,
    avatar: `https://api.dicebear.com/9.x/glass/svg?seed=${encodeURIComponent(customerName)}`,
    status: customerStatus,
  };

  const agentUser = {
    id: "agent",
    name: "SupportHero",
    avatar: `https://api.dicebear.com/9.x/glass/svg?seed=supporthero`,
  };

  function formatTime(time) {
    if (!time) return "";
    if (time instanceof Date) {
      return time.toLocaleString("de-DE", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" });
    }
    return String(time);
  }

  // Normalize messages to the internal format
  const normalized = messages
    .filter((m) => m.type !== "event" && m.type !== "system")
    .map((msg, i) => {
      const isCustomer = msg.sender === "customer";
      const isAI = msg.sender === "ai" || msg.isAI;
      const sender = isCustomer ? customerUser : agentUser;
      return {
        id: msg.id || i,
        text: msg.text || msg.label || "",
        sender,
        isMe: !isCustomer,
        isAI,
        time: formatTime(msg.time),
      };
    });

  // System/timeline events rendered inline
  const systemEvents = messages.filter((m) => m.type === "event" || m.type === "system");

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col overflow-hidden", className)}>
      {showHeader && (
        <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b bg-background px-4 py-2">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage alt={customerUser.name} src={customerUser.avatar} />
              <AvatarFallback>{customerUser.name[0]}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <div className="text-base font-semibold">{customerUser.name}</div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <StatusBadge status={customerStatus} /> {customerStatus}
              </div>
            </div>
          </div>
          <UserActionsMenu />
        </div>
      )}

      <ScrollArea aria-label="Konversation" className="flex-1 p-4" role="log">
        {messages.map((msg, i) => {
          // Render system events as centered timeline entries
          if (msg.type === "event" || msg.type === "system") {
            return (
              <div key={`sys-${i}`} className="my-4 flex items-center justify-center gap-1.5">
                {msg.senderName && (
                  <Avatar className="size-5">
                    <AvatarFallback className="text-[9px]">{msg.senderName.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                )}
                <span className="text-[11px] text-slate-400">{msg.text || msg.label || ""}</span>
                {msg.time && <span className="text-[11px] text-slate-400">· {formatTime(msg.time)}</span>}
              </div>
            );
          }

          const isCustomer = msg.sender === "customer";
          const isAI = msg.sender === "ai" || msg.isAI;
          const isMe = !isCustomer;
          const sender = isCustomer ? customerUser : agentUser;
          const displayName = isCustomer ? customerName : (isAI ? "SupportHero" : (msg.senderName || "Agent"));
          const badge = isAI ? "KI" : (isCustomer ? null : "Agent");

          return (
            <div
              className={cn("group my-3 flex gap-2", isMe ? "justify-end" : "justify-start")}
              key={msg.id || i}
            >
              <div className={cn("flex max-w-[80%] items-start gap-2", isMe ? "flex-row-reverse" : undefined)}>
                <Avatar className="size-8 flex-shrink-0">
                  <AvatarImage alt={sender.name} src={sender.avatar} />
                  <AvatarFallback className="text-xs">{sender.name[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <div className={cn("flex items-center gap-1.5 mb-1", isMe ? "justify-end" : "justify-start")}>
                    <span className="text-[13px] font-semibold text-slate-900">{displayName}</span>
                    {badge && <span className="text-[10px] text-slate-400">{badge}</span>}
                  </div>
                  <div
                    className={cn(
                      "rounded-lg px-3.5 py-2.5 text-[13px] leading-relaxed",
                      isMe
                        ? "bg-slate-100 text-slate-800 rounded-tr-none"
                        : "bg-white border border-slate-200 text-slate-700 rounded-tl-none"
                    )}
                  >
                    {msg.text}
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <time className="text-[11px] text-slate-400" dateTime={String(msg.time)}>
                      {formatTime(msg.time)}
                    </time>
                    <div className="opacity-0 transition-all group-hover:opacity-100">
                      <MessageActions isMe={isMe} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </ScrollArea>
    </div>
  );
}