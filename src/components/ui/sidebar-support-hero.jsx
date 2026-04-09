import { useEffect, useRef, useState } from "react";
import {
  Home, Inbox, Bot, RotateCcw, Scale, BarChart3,
  Link2, Settings, HelpCircle, Bell, LogOut,
  ChevronDown, MoreHorizontal,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";

const Menu = ({ children, items }) => {
  const [isOpened, setIsOpened] = useState(false);
  return (
    <div>
      <button
        className="w-full flex items-center justify-between text-[#425466] p-2 rounded-md hover:bg-[#F6F8FA] active:bg-[#F0F0EE] duration-150"
        onClick={() => setIsOpened((v) => !v)}
        aria-expanded={isOpened}
      >
        <div className="flex items-center gap-x-2">{children}</div>
        <ChevronDown className={`w-4 h-4 text-[#8898AA] duration-150 ${isOpened ? "rotate-180" : ""}`} />
      </button>
      {isOpened && (
        <ul className="mx-4 px-2 border-l border-[#E3E3E0] text-sm font-medium">
          {items.map((item, idx) => (
            <li key={idx}>
              <Link
                to={item.href}
                className="flex items-center gap-x-2 text-[#425466] p-2 rounded-md hover:bg-[#F6F8FA] active:bg-[#F0F0EE] duration-150"
              >
                {item.icon ? <div className="text-[#697386]">{item.icon}</div> : null}
                {item.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const Sidebar = ({ user }) => {
  const location = useLocation();

  const navigation = [
    { href: createPageUrl("Dashboard"),   name: "Dashboard",    icon: <Home className="w-5 h-5" strokeWidth={1.5} />,     page: "Dashboard" },
    { href: createPageUrl("Inbox"),       name: "Posteingang",  icon: <Inbox className="w-5 h-5" strokeWidth={1.5} />,    page: "Inbox" },
    { href: createPageUrl("AIAgentPage"), name: "KI-Autopilot", icon: <Bot className="w-5 h-5" strokeWidth={1.5} />,      page: "AIAgentPage" },
    { href: createPageUrl("Returns"),     name: "Retouren",     icon: <RotateCcw className="w-5 h-5" strokeWidth={1.5} />, page: "Returns" },
    { href: createPageUrl("Disputes"),    name: "Disputes",     icon: <Scale className="w-5 h-5" strokeWidth={1.5} />,    page: "Disputes" },
  ];

  const settingsSubmenu = [
    { name: "Organisation",  href: createPageUrl("Settings") },
    { name: "Team & Rollen", href: createPageUrl("Team") },
    { name: "Integrationen", href: createPageUrl("Integrations") },
    { name: "Billing",       href: createPageUrl("Billing") },
  ];

  const channelsSubmenu = [
    { name: "Gmail",       href: createPageUrl("GmailSetup") },
    { name: "Outlook",     href: createPageUrl("OutlookSetup") },
    { name: "Custom SMTP", href: createPageUrl("IMAPSetup") },
  ];

  const profileRef = useRef(null);
  const [isProfileActive, setIsProfileActive] = useState(false);

  useEffect(() => {
    const handleProfile = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setIsProfileActive(false);
      }
    };
    document.addEventListener("click", handleProfile);
    return () => document.removeEventListener("click", handleProfile);
  }, []);

  const isActive = (page) => location.pathname === `/${page}` || (page === "Dashboard" && location.pathname === "/");

  const initials = user?.full_name
    ? user.full_name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
    : "U";

  return (
    <nav className="fixed top-0 left-0 w-64 h-full border-r border-[#E3E3E0] bg-white flex flex-col z-50">
      {/* Logo */}
      <div className="h-16 flex items-center justify-center border-b border-[#E3E3E0] px-4 flex-shrink-0">
        <div className="flex items-center gap-x-3">
          <div className="w-8 h-8 rounded-lg bg-[#635BFF] flex items-center justify-center">
            <span className="text-white text-sm font-bold">S</span>
          </div>
          <div>
            <span className="block text-[#0A2540] text-sm font-semibold">Support-Hero</span>
            <span className="block text-[#8898AA] text-[11px]">Pro Plan</span>
          </div>
        </div>
      </div>

      {/* Nav */}
      <div className="flex-1 overflow-auto px-3 pt-4">
        <ul className="text-sm font-medium space-y-0.5">
          {navigation.map((item, idx) => {
            const active = isActive(item.page);
            return (
              <li key={idx}>
                <Link
                  to={item.href}
                  className={`flex items-center gap-x-2 p-2 rounded-md duration-150 ${
                    active ? "bg-[#F0EEFF] text-[#635BFF] font-semibold" : "text-[#425466] hover:bg-[#F6F8FA] active:bg-[#F0F0EE]"
                  }`}
                >
                  <div className={active ? "text-[#635BFF]" : "text-[#697386]"}>{item.icon}</div>
                  {item.name}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 mb-2 px-2">
          <span className="text-[11px] font-semibold text-[#8898AA] uppercase tracking-wider">Verwaltung</span>
        </div>

        <ul className="text-sm font-medium space-y-0.5">
          <li>
            <Link
              to={createPageUrl("Analytics")}
              className={`flex items-center gap-x-2 p-2 rounded-md duration-150 ${
                isActive("Analytics") ? "bg-[#F0EEFF] text-[#635BFF] font-semibold" : "text-[#425466] hover:bg-[#F6F8FA]"
              }`}
            >
              <BarChart3 className="w-5 h-5 text-[#697386]" strokeWidth={1.5} />
              Analytics
            </Link>
          </li>
          <li>
            <Menu items={channelsSubmenu}>
              <Link2 className="w-5 h-5 text-[#697386]" strokeWidth={1.5} />
              <span className="text-[#425466]">Kanäle</span>
            </Menu>
          </li>
          <li>
            <Menu items={settingsSubmenu}>
              <Settings className="w-5 h-5 text-[#697386]" strokeWidth={1.5} />
              <span className="text-[#425466]">Einstellungen</span>
            </Menu>
          </li>
          <li>
            <a href="#" className="flex items-center justify-between text-[#425466] p-2 rounded-md hover:bg-[#F6F8FA] duration-150">
              <div className="flex items-center gap-x-2">
                <MoreHorizontal className="w-5 h-5 text-[#697386]" strokeWidth={1.5} />
                Mehr
              </div>
              <ChevronDown className="w-4 h-4 text-[#8898AA]" />
            </a>
          </li>
        </ul>
      </div>

      {/* Footer */}
      <div className="border-t border-[#E3E3E0] px-3 pt-2 pb-3 flex-shrink-0">
        <ul className="text-sm font-medium space-y-0.5">
          <li>
            <a href="#" className="flex items-center gap-x-2 text-[#425466] p-2 rounded-md hover:bg-[#F6F8FA] duration-150">
              <Bell className="w-5 h-5 text-[#697386]" strokeWidth={1.5} />
              Benachrichtigungen
            </a>
          </li>
          <li>
            <a href="#" className="flex items-center gap-x-2 text-[#425466] p-2 rounded-md hover:bg-[#F6F8FA] duration-150">
              <HelpCircle className="w-5 h-5 text-[#697386]" strokeWidth={1.5} />
              Hilfe
            </a>
          </li>
        </ul>

        <div className="mt-2 pt-2 border-t border-[#EDEDEB]">
          <div className="flex items-center gap-x-3 px-2">
            <div className="w-8 h-8 rounded-full bg-[#F0F0EE] flex items-center justify-center flex-shrink-0">
              <span className="text-[#425466] text-xs font-semibold">{initials}</span>
            </div>
            <div className="flex-1 min-w-0">
              <span className="block text-[#0A2540] text-sm font-medium truncate">{user?.full_name || "Benutzer"}</span>
              <span className="block text-[#8898AA] text-[11px] truncate">{user?.email || ""}</span>
            </div>
            <div className="relative flex-shrink-0">
              <button
                ref={profileRef}
                className="p-1.5 rounded-md text-[#8898AA] hover:bg-[#F6F8FA]"
                onClick={() => setIsProfileActive((v) => !v)}
              >
                <ChevronDown className="w-4 h-4" />
              </button>
              {isProfileActive && (
                <div className="absolute z-10 bottom-12 right-0 w-56 rounded-lg bg-white shadow-md border border-[#E3E3E0] text-sm text-[#425466]">
                  <div className="p-2">
                    <span className="block text-[#8898AA] p-2 text-xs truncate">{user?.email}</span>
                    <Link to={createPageUrl("Profile")} className="block w-full p-2 text-left rounded-md hover:bg-[#F6F8FA] duration-150">
                      Profil bearbeiten
                    </Link>
                    <Link to={createPageUrl("Billing")} className="block w-full p-2 text-left rounded-md hover:bg-[#F6F8FA] duration-150">
                      Billing & Plan
                    </Link>
                    <button
                      onClick={() => import('@/api/base44Client').then(m => m.base44.auth.logout())}
                      className="flex items-center gap-2 w-full p-2 text-left rounded-md text-[#DF1B41] hover:bg-[#FDF0F2] duration-150"
                    >
                      <LogOut className="w-4 h-4" />
                      Abmelden
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Sidebar;