import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import {
  LayoutDashboard, Inbox, MessageSquare, BarChart3,
  Bot, RotateCcw, Shield, MessageCircle, Truck,
  Settings, ChevronDown, HelpCircle, Bell,
} from "lucide-react";

// Custom puzzle icon for Integrations (no download arrow)
function PuzzleIcon({ size = 17, color = "#9CA3AF", strokeWidth = 1.8, style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <path d="M20.5 11H19V7a2 2 0 00-2-2h-4V3.5a2.5 2.5 0 00-5 0V5H4a2 2 0 00-2 2v3.8h1.5a2.5 2.5 0 010 5H2V20a2 2 0 002 2h3.8v-1.5a2.5 2.5 0 015 0V22H17a2 2 0 002-2v-4h1.5a2.5 2.5 0 000-5z" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

// ─── Route config ───────────────────────────────────────────────────────────

const GROUPS = {

  retouren: {
    key: "retouren",
    label: "Retouren",
    icon: RotateCcw,
    matchPaths: ["/ReturnsPortalDashboard", "/ReturnsAnalytics", "/ReturnsSettings", "/Returns"],
    children: [
      { label: "Portal",        href: "/ReturnsPortalDashboard" },
      { label: "Analytics",     href: "/ReturnsAnalytics" },
      { label: "Einstellungen", href: "/ReturnsSettings" },
    ],
  },
  disputes: {
    key: "disputes",
    label: "Disputes",
    icon: Shield,
    matchPaths: ["/Disputes"],
    children: [
      { label: "Analytics", href: "/Disputes" },
    ],
  },
};

function groupForPath(pathname) {
  for (const g of Object.values(GROUPS)) {
    if (g.matchPaths.some(p => pathname.startsWith(p))) return g.key;
    if (g.children.some(c => pathname === c.href.split("?")[0])) return g.key;
  }
  return null;
}

// ─── AnimatedChildren — CSS grid technique ──────────────────────────────────

function AnimatedChildren({ isOpen, children }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateRows: isOpen ? "1fr" : "0fr",
        transition: "grid-template-rows 300ms cubic-bezier(0.4, 0, 0.2, 1)",
      }}
    >
      <div style={{ overflow: "hidden", minHeight: 0 }}>
        {children}
      </div>
    </div>
  );
}

// ─── Main Sidebar ───────────────────────────────────────────────────────────

export default function Sidebar({ currentPage, user }) {
  const location  = useLocation();
  const pathname  = location.pathname;
  const search    = location.search;
  const fullPath  = pathname + search;

  const [expanded, setExpanded] = useState(false);
  const [openKey,  setOpenKey]  = useState(() => groupForPath(pathname));
  const scrollRef = useRef(null);

  function toggle(key, buttonEl) {
    const prevTop = buttonEl ? buttonEl.getBoundingClientRect().top : 0;
    setOpenKey(prev => (prev === key ? null : key));
    if (buttonEl) {
      requestAnimationFrame(() => {
        const newTop = buttonEl.getBoundingClientRect().top;
        const diff = newTop - prevTop;
        if (diff !== 0 && scrollRef.current) {
          scrollRef.current.scrollTop += diff;
        }
      });
    }
  }

  // ── Active detection ─────────────────────────────────────────────────────

  function isPageActive(page) {
    return pathname === `/${page}` || pathname === createPageUrl(page);
  }

  function isHrefActive(href) {
    const [hPath, hQuery] = href.split("?");
    if (!hQuery) return pathname === hPath;
    return pathname === hPath && search.includes(hQuery);
  }

  // ── Styles ───────────────────────────────────────────────────────────────

  const S = {
    item: (active) => ({
      display: "flex",
      alignItems: "center",
      gap: 10,
      padding: "7px 10px",
      borderRadius: 8,
      fontSize: 13.5,
      fontWeight: active ? 500 : 400,
      color: active ? "#6366F1" : "#374151",
      background: active ? "#F0F0FF" : "transparent",
      textDecoration: "none",
      cursor: "pointer",
      border: "none",
      width: "100%",
      textAlign: "left",
      justifyContent: expanded ? "flex-start" : "center",
      whiteSpace: "nowrap",
      overflow: "hidden",
      transition: "background 0.12s, color 0.12s",
      boxSizing: "border-box",
    }),
    iconColor: (active) => active ? "#6366F1" : "#9CA3AF",
  };

  // ── Sub-components ───────────────────────────────────────────────────────

  function NavLink({ page, icon: Icon, label, badge }) {
    const active = isPageActive(page);
    const [hov, setHov] = useState(false);
    return (
      <Link
        to={createPageUrl(page)}
        style={{
          ...S.item(active),
          background: active ? "#F0F0FF" : hov ? "#F9FAFB" : "transparent",
          color: active ? "#6366F1" : hov ? "#374151" : "#374151",
        }}
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
      >
        <Icon size={17} color={S.iconColor(active)} strokeWidth={1.8} style={{ flexShrink: 0 }} />
        {expanded && <span style={{ flex: 1 }}>{label}</span>}
        {expanded && badge > 0 && (
          <span style={{
            fontSize: 10, fontWeight: 600, color: '#FFFFFF', background: '#6366F1',
            borderRadius: 99, padding: '1px 7px', lineHeight: '16px', flexShrink: 0,
          }}>{badge}</span>
        )}
      </Link>
    );
  }

  function GroupItem({ groupKey }) {
    const g = GROUPS[groupKey];
    const Icon = g.icon;
    const isOpen = openKey === groupKey;
    const hasActiveChild = g.children.some(c => isHrefActive(c.href));
    const [hov, setHov] = useState(false);
    const btnRef = useRef(null);

    return (
      <div>
        <button
          ref={btnRef}
          onClick={() => toggle(groupKey, btnRef.current)}
          onMouseEnter={() => setHov(true)}
          onMouseLeave={() => setHov(false)}
          style={{
            ...S.item(false),
            background: hov ? "#F9FAFB" : "transparent",
            color: hasActiveChild ? "#6366F1" : hov ? "#374151" : "#374151",
          }}
        >
          <Icon
            size={17}
            color={hasActiveChild ? "#6366F1" : "#9CA3AF"}
            strokeWidth={1.8}
            style={{ flexShrink: 0 }}
          />
          {expanded && (
            <>
              <span style={{ flex: 1, color: hasActiveChild ? "#6366F1" : undefined, fontWeight: hasActiveChild ? 500 : undefined }}>
                {g.label}
              </span>
              <ChevronDown
                size={14}
                color="#9CA3AF"
                style={{
                  flexShrink: 0,
                  transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                  transition: "transform 300ms cubic-bezier(0.4, 0, 0.2, 1)",
                }}
              />
            </>
          )}
        </button>

        {expanded && (
          <AnimatedChildren isOpen={isOpen}>
            {g.children.map((child, i) => {
              const active = isHrefActive(child.href);
              return <ChildLink key={i} href={child.href} label={child.label} active={active} />;
            })}
          </AnimatedChildren>
        )}
      </div>
    );
  }

  function ChildLink({ href, label, active }) {
    const [hov, setHov] = useState(false);
    return (
      <Link
        to={href}
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        style={{
          display: "block",
          padding: "6px 12px 6px 36px",
          borderRadius: 6,
          fontSize: 14,
          fontWeight: active ? 500 : 400,
          color: active ? "#6366F1" : hov ? "#1A1F36" : "#6B7280",
          background: hov ? "#F9FAFB" : "transparent",
          textDecoration: "none",
          transition: "background 0.1s, color 0.1s",
        }}
      >
        {label}
      </Link>
    );
  }

  function SectionLabel({ text }) {
    if (!expanded) return <div style={{ height: 14 }} />;
    return (
      <div style={{
        fontSize: 11, fontWeight: 600, textTransform: "uppercase",
        letterSpacing: "0.05em", color: "#9CA3AF",
        padding: "16px 10px 4px", userSelect: "none",
      }}>
        {text}
      </div>
    );
  }

  // ── Render ───────────────────────────────────────────────────────────────

  return (
      <nav
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
        style={{
          width: expanded ? 240 : 64,
          minWidth: expanded ? 240 : 64,
          height: "100vh",
          position: "sticky",
          top: 0,
          transition: "width 0.2s ease-out, min-width 0.2s ease-out",
          overflowX: "hidden",
          background: "#fff",
          borderRight: "1px solid #E5E7EB",
          display: "flex",
          flexDirection: "column",
          flexShrink: 0,
        }}
      >
        {/* Logo */}
        <div style={{ height: 58, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, padding: "0 10px" }}>
          <img
            src="https://media.base44.com/images/public/69b7d671fa508b29e944fdb4/0c5c38bef_DesignohneTitel6.png"
            style={{ width: 32, height: 32, borderRadius: 8, flexShrink: 0 }}
            alt="Logo"
          />
        </div>

        {/* Nav */}
        <div ref={scrollRef} style={{ flex: 1, overflowY: "auto", overflowX: "hidden", padding: "0 10px", display: "flex", flexDirection: "column", gap: 1 }}>
          <NavLink page="Dashboard"    icon={LayoutDashboard} label="Dashboard" />
          <NavLink page="Posteingang"  icon={Inbox}           label="Posteingang" badge={3} />
          <NavLink page="Comments"   icon={MessageSquare}   label="Kommentare" />
          <NavLink page="Analytics"  icon={BarChart3}       label="Analytics" />

          <SectionLabel text="Automatisierung" />
          <NavLink page="AIAgentPage" icon={Bot} label="KI-Autopilot" />
          <GroupItem groupKey="retouren" />
          <GroupItem groupKey="disputes" />
          <NavLink page="LiveChat"     icon={MessageCircle} label="Live-Chat" />

          <SectionLabel text="Verbindungen" />
          <NavLink page="Integrations" icon={PuzzleIcon}    label="Integrationen" />
          <NavLink page="Supplier"     icon={Truck}         label="Supplier" />
        </div>

        {/* Fixed bottom nav */}
        <div style={{ padding: "4px 10px 0", borderTop: "1px solid #F3F4F6", flexShrink: 0 }}>
          <NavLink page="Settings"      icon={Settings}    label="Einstellungen" />
          <NavLink page="Help"          icon={HelpCircle}  label="Hilfe" />
          <NavLink page="Notifications" icon={Bell}        label="Benachrichtigungen" />
        </div>

        {/* Account */}
        <AccountCard user={user} expanded={expanded} />
      </nav>
  );
}

// ─── AccountCard ────────────────────────────────────────────────────────────

function AccountCard({ user, expanded }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} style={{ borderTop: "1px solid #E5E7EB", padding: "10px", position: "relative", flexShrink: 0 }}>
      {open && expanded && (
        <div style={{
          position: "absolute", bottom: "calc(100% + 4px)", left: 10, right: 10,
          background: "#fff", border: "1px solid #E5E7EB", borderRadius: 10,
          boxShadow: "0 4px 20px rgba(0,0,0,0.08)", padding: 8, zIndex: 50,
        }}>
          <div style={{ fontSize: 11, color: "#9CA3AF", padding: "4px 8px 6px" }}>{user?.email || ""}</div>
          {[
            { label: "Profil bearbeiten", page: "Settings" },
            { label: "Billing & Plan",    page: "Billing" },
          ].map(({ label, page }) => (
            <Link key={page} to={createPageUrl(page)}
              style={menuItemStyle}
              onMouseEnter={e => e.currentTarget.style.background = "#F9FAFB"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            >{label}</Link>
          ))}
          <div style={{ borderTop: "1px solid #E5E7EB", margin: "4px 0" }} />
          <button
            onClick={() => base44.auth.logout()}
            style={{ ...menuItemStyle, color: "#EF4444", cursor: "pointer" }}
            onMouseEnter={e => e.currentTarget.style.background = "#FEF2F2"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
          >Abmelden</button>
        </div>
      )}

      <button
        onClick={() => setOpen(v => !v)}
        style={{
          display: "flex", alignItems: "center", gap: 10,
          justifyContent: expanded ? "flex-start" : "center",
          width: "100%", background: "none", border: "none", cursor: "pointer",
          padding: "4px 2px", borderRadius: 7,
        }}
      >
        <img
          src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop&crop=face"
          style={{ width: 30, height: 30, borderRadius: "50%", flexShrink: 0, border: "2px solid #E5E7EB" }}
          alt="Avatar"
        />
        {expanded && (
          <div style={{ flex: 1, minWidth: 0, textAlign: "left" }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#111827", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {user?.full_name || "Support-Hero"}
            </div>
            <div style={{ fontSize: 11, color: "#9CA3AF" }}>Pro Plan</div>
          </div>
        )}
      </button>
    </div>
  );
}

const menuItemStyle = {
  display: "block",
  width: "100%",
  textAlign: "left",
  padding: "7px 8px",
  borderRadius: 6,
  fontSize: 13,
  color: "#374151",
  textDecoration: "none",
  background: "transparent",
  border: "none",
  transition: "background 0.1s",
};