import React from "react";
import {
  Shield,
  Activity,
  Award,
  BookOpen,
  Calendar,
  Layers,
  LayoutDashboard,
  Cpu,
  MapPin,
  Trees,
  Droplet,
  CloudSun,
  Bot,
  Users,
  Building,
  CheckSquare,
  Settings,
  LogOut,
  Menu,
  X,
  FileText
} from "lucide-react";
import { User } from "../types";

interface NavigationProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  lang: "ar" | "en";
  setLang: (lang: "ar" | "en") => void;
  currentUser: User | null;
  onLogout: () => void;
}

export default function Navigation({
  currentTab,
  setCurrentTab,
  lang,
  setLang,
  currentUser,
  onLogout
}: NavigationProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  if (!currentUser) return null;

  const isRtl = lang === "ar";

  const menuItems = [
    { id: "dashboard", icon: LayoutDashboard, labelAr: "مركز القيادة", labelEn: "Command Center", roles: ["all"] },
    { id: "hotspots", icon: MapPin, labelAr: "البؤر الحرارية", labelEn: "Heat Hotspots", roles: ["all"] },
    { id: "vulnerability", icon: Layers, labelAr: "الهشاشة الحرارية", labelEn: "Thermal Vulnerability", roles: ["all"] },
    { id: "sensors", icon: Cpu, labelAr: "الحساسات والبلدية", labelEn: "Sensors & Assets", roles: ["all"] },
    { id: "simulator", icon: Award, labelAr: "المحاكي والاستثمار", labelEn: "Simulator & ROI", roles: ["platform_operator", "government_admin", "budget_reviewer", "technical_reviewer", "executive_viewer"] },
    { id: "projects", icon: FileText, labelAr: "المشاريع والعمليات", labelEn: "Projects & Kanban", roles: ["all"] },
    { id: "field", icon: Activity, labelAr: "الوضع الميداني", labelEn: "Field Mode & AI", roles: ["all"] },
    { id: "canopy", icon: Trees, labelAr: "الغطاء والظل", labelEn: "Canopy & Shade", roles: ["all"] },
    { id: "irrigation", icon: Droplet, labelAr: "الري الذكي", labelEn: "Smart Irrigation", roles: ["all"] },
    { id: "strategy", icon: CloudSun, labelAr: "التنبؤ والاستراتيجية", labelEn: "Strategy & Forecast", roles: ["all"] },
    { id: "chatbot", icon: Bot, labelAr: "مساعد كـوبيلوت", labelEn: "AI Climate Copilot", roles: ["all"] },
    { id: "admin", icon: Shield, labelAr: "لوحة الإدارة والأمن", labelEn: "Admin & Security", roles: ["platform_operator", "government_admin", "security_admin", "system_admin"] },
    { id: "settings", icon: Settings, labelAr: "الإعدادات", labelEn: "Settings", roles: ["all"] }
  ];

  const filteredMenuItems = menuItems.filter(
    (item) => item.roles.includes("all") || item.roles.includes(currentUser.role)
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        id="desktop-navigation"
        className={`hidden md:flex flex-col w-64 bg-slate-900 text-white h-screen fixed top-0 ${
          isRtl ? "right-0 border-l border-slate-800" : "left-0 border-r border-slate-800"
        } z-20 transition-all duration-300`}
      >
        <div className="p-5 border-b border-slate-800 flex items-center justify-between gap-3 bg-slate-950">
          <div className={`flex flex-col ${isRtl ? "text-right" : "text-left"}`}>
            <span className="text-teal-400 font-bold text-lg tracking-tight">مساعد حائل المناخي</span>
            <span className="text-slate-400 text-xs font-mono">HAIL CLIMATE COPILOT</span>
          </div>
          <button
            id="lang-toggle-desktop"
            onClick={() => setLang(lang === "ar" ? "en" : "ar")}
            className="px-2 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-teal-300 rounded border border-slate-700 transition"
          >
            {lang === "ar" ? "English" : "العربية"}
          </button>
        </div>

        {/* User Badge */}
        <div className="p-4 bg-slate-800/40 border-b border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-teal-500/20 border border-teal-500 flex items-center justify-center text-teal-400 font-bold">
            {currentUser.fullName.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-semibold truncate text-slate-100">{currentUser.fullName}</h4>
            <p className="text-xs text-slate-400 truncate font-mono uppercase">{currentUser.role.replace("_", " ")}</p>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          {filteredMenuItems.map((item) => {
            const Icon = item.icon;
            const active = currentTab === item.id;
            return (
              <button
                id={`nav-${item.id}`}
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition duration-200 ${
                  active
                    ? "bg-teal-600 text-white shadow-lg shadow-teal-600/10"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                } ${isRtl ? "text-right flex-row-reverse" : "text-left"}`}
              >
                <Icon className={`w-5 h-5 ${active ? "text-white" : "text-slate-400 group-hover:text-white"}`} />
                <span className="flex-1 truncate">{isRtl ? item.labelAr : item.labelEn}</span>
              </button>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-slate-800">
          <button
            id="logout-btn"
            onClick={onLogout}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-rose-400 hover:bg-rose-500/10 transition duration-200 ${
              isRtl ? "text-right flex-row-reverse" : "text-left"
            }`}
          >
            <LogOut className="w-5 h-5" />
            <span className="flex-1">{isRtl ? "تسجيل الخروج" : "Logout"}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="md:hidden bg-slate-900 text-white h-16 fixed top-0 left-0 right-0 z-30 flex items-center justify-between px-4 border-b border-slate-800">
        <button
          id="menu-toggle-btn"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 text-slate-300 hover:text-white bg-slate-800 rounded-md focus:outline-none"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>

        <div className="flex flex-col items-center">
          <span className="text-teal-400 font-bold text-sm">مساعد حائل المناخي</span>
          <span className="text-slate-400 text-[10px] font-mono">HAIL CLIMATE COPILOT</span>
        </div>

        <button
          id="lang-toggle-mobile"
          onClick={() => setLang(lang === "ar" ? "en" : "ar")}
          className="px-2 py-1 text-xs bg-slate-800 text-teal-300 rounded border border-slate-700"
        >
          {lang === "ar" ? "EN" : "عربي"}
        </button>
      </header>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <div
          id="mobile-drawer"
          className="md:hidden fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-20"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className={`absolute top-16 bottom-0 w-64 bg-slate-900 text-white flex flex-col p-4 shadow-2xl transition-transform duration-300 ${
              isRtl ? "right-0" : "left-0"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex-1 overflow-y-auto space-y-1">
              {filteredMenuItems.map((item) => {
                const Icon = item.icon;
                const active = currentTab === item.id;
                return (
                  <button
                    id={`mobile-nav-${item.id}`}
                    key={item.id}
                    onClick={() => {
                      setCurrentTab(item.id);
                      setMobileOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition duration-200 ${
                      active
                        ? "bg-teal-600 text-white"
                        : "text-slate-300 hover:bg-slate-800 hover:text-white"
                    } ${isRtl ? "text-right flex-row-reverse" : "text-left"}`}
                  >
                    <Icon className="w-5 h-5 text-slate-400" />
                    <span className="flex-1">{isRtl ? item.labelAr : item.labelEn}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-800">
              <button
                id="mobile-logout-btn"
                onClick={onLogout}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-rose-400 hover:bg-rose-500/10 transition duration-200 ${
                  isRtl ? "text-right flex-row-reverse" : "text-left"
                }`}
              >
                <LogOut className="w-5 h-5" />
                <span>{isRtl ? "تسجيل الخروج" : "Logout"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
