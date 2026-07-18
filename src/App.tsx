import React from "react";
import {
  Sparkles,
  Layers,
  Flame,
  AlertTriangle,
  Cpu,
  Sliders,
  Briefcase,
  Smartphone,
  Bot,
  UserCheck,
  Languages,
  Globe,
  Loader2,
  Cloud
} from "lucide-react";

import Dashboard from "./components/Dashboard";
import Hotspots from "./components/Hotspots";
import Vulnerability from "./components/Vulnerability";
import Sensors from "./components/Sensors";
import Simulator from "./components/Simulator";
import Projects from "./components/Projects";
import FieldMode from "./components/FieldMode";
import AIChat from "./components/AIChat";
import CloudWorkspace from "./components/CloudWorkspace.tsx";

import { Hotspot, Sensor, Project, MunicipalAsset, User, UserStatus } from "./types";

export default function App() {
  // Global States
  const [lang, setLang] = React.useState<"ar" | "en">("ar");
  const [activeTab, setActiveTab] = React.useState<string>("dashboard");

  // Authentication roles switcher
  const [currentUser, setCurrentUser] = React.useState<User>({
    id: "usr-gov",
    fullName: "م. فهد التميمي",
    email: "government@hail.gov.sa",
    role: "government_admin",
    organizationId: "amanah_hail",
    organizationName: "أمانة منطقة حائل",
    status: UserStatus.ACTIVE,
    createdAt: new Date().toISOString(),
  });

  // Database States
  const [hotspots, setHotspots] = React.useState<Hotspot[]>([]);
  const [sensors, setSensors] = React.useState<Sensor[]>([]);
  const [projects, setProjects] = React.useState<Project[]>([]);
  const [municipalAssets, setMunicipalAssets] = React.useState<MunicipalAsset[]>([]);

  const [loading, setLoading] = React.useState(true);

  // Fetch all data from Express API
  const fetchAllData = async () => {
    try {
      const [hRes, sRes, pRes, aRes] = await Promise.all([
        fetch("/api/hotspots"),
        fetch("/api/sensors"),
        fetch("/api/projects"),
        fetch("/api/municipal-assets"),
      ]);

      const hData = await hRes.json();
      const sData = await sRes.json();
      const pData = await pRes.json();
      const aData = await aRes.json();

      setHotspots(hData);
      setSensors(sData);
      setProjects(pData);
      setMunicipalAssets(aData);
    } catch (err) {
      console.error("Failed to fetch state from backend:", err);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchAllData();
  }, []);

  // Update specific project in state and server
  const handleUpdateProject = async (projId: string, updates: any) => {
    try {
      const res = await fetch(`/api/projects/${projId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        fetchAllData(); // Refresh everything
      }
    } catch (err) {
      console.error("Failed to update project on server:", err);
    }
  };

  // Create new project on server
  const handleAddProject = async (projData: any) => {
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(projData),
      });
      if (res.ok) {
        fetchAllData(); // Refresh everything
      }
    } catch (err) {
      console.error("Failed to create project on server:", err);
    }
  };

  // Add field report on server
  const handleAddReport = async (projId: string, reportData: any) => {
    try {
      const res = await fetch(`/api/projects/${projId}/reports`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reportData),
      });
      if (res.ok) {
        fetchAllData(); // Refresh everything
      }
    } catch (err) {
      console.error("Failed to submit field report:", err);
    }
  };

  // Handle user switcher change
  const handleUserChange = (role: string) => {
    if (role === "government_admin") {
      setCurrentUser({
        id: "usr-gov",
        fullName: "م. فهد التميمي",
        email: "government@hail.gov.sa",
        role: "government_admin",
        organizationId: "amanah_hail",
        organizationName: "أمانة منطقة حائل",
        status: UserStatus.ACTIVE,
        createdAt: new Date().toISOString(),
      });
    } else if (role === "platform_operator") {
      setCurrentUser({
        id: "usr-op",
        fullName: "م. سارة الحربي",
        email: "operator@hail.gov.sa",
        role: "platform_operator",
        organizationId: "amanah_hail",
        organizationName: "أمانة منطقة حائل",
        status: UserStatus.ACTIVE,
        createdAt: new Date().toISOString(),
      });
    } else {
      setCurrentUser({
        id: "usr-con",
        fullName: "شركة الشمال للمقاولات",
        email: "contractor@hail.gov.sa",
        role: "contractor_admin",
        organizationId: "contractor-1",
        organizationName: "مجموعة الشمال للمقاولات والتشجير والمقاولات العامة",
        status: UserStatus.ACTIVE,
        createdAt: new Date().toISOString(),
      });
    }
  };

  const isRtl = lang === "ar";

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-12 h-12 text-teal-600 animate-spin" />
        <p className="text-sm font-bold text-slate-700">
          {isRtl ? "جاري تهيئة منصة ذكاء القرار المناخي لحائل..." : "Initializing Hail Climate Copilot..."}
        </p>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-slate-200 text-slate-950 flex flex-col ${isRtl ? "font-sans text-right" : "font-sans text-left"}`} style={{ direction: isRtl ? "rtl" : "ltr" }}>
      {/* Top Bar Navigation */}
      <header className="bg-slate-900 text-white sticky top-0 z-50 border-b border-slate-700 shadow-sm">
        <div className="max-w-7xl mx-auto px-3 py-2 flex flex-col md:flex-row items-center justify-between gap-3">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-emerald-500 rounded flex items-center justify-center font-black text-lg text-white shadow-sm shrink-0">
              {isRtl ? "ح" : "H"}
            </div>
            <div>
              <h1 className="text-sm font-bold leading-tight flex items-center gap-2">
                {isRtl ? "حائل المناخ كوبيلوت" : "Hail Climate Command Center"}
                <span className="bg-slate-800 text-emerald-400 text-[8px] font-mono font-extrabold px-1.5 py-0.5 rounded border border-slate-700">
                  DECISION-ENGINE
                </span>
              </h1>
              <p className="text-[10px] text-slate-400">
                {isRtl ? "مساعد ذكاء القرار المناخي لمنطقة حائل" : "Climate Decision Intelligence Platform for Hail"}
              </p>
            </div>
          </div>

          {/* Quick Controls, System Status, Role & Language */}
          <div className="flex items-center gap-2.5 flex-wrap">
            {/* System Status Badge */}
            <div className="flex items-center gap-2 bg-slate-800 px-2.5 py-1 rounded text-xs border border-slate-700">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
              <span className="text-[11px] text-slate-300">
                {isRtl ? "حالة النظام: مثالية" : "System Status: Optimal"}
              </span>
            </div>

            {/* User Selector Dropdown */}
            <div className="flex items-center gap-1.5 bg-slate-800 px-2.5 py-1 rounded border border-slate-700 text-xs">
              <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
              <select
                value={currentUser.role}
                onChange={(e) => handleUserChange(e.target.value)}
                className="bg-transparent text-white font-bold focus:outline-none cursor-pointer text-xs"
              >
                <option value="government_admin" className="text-slate-900">{isRtl ? "أمانة حائل" : "Amanah Gov"}</option>
                <option value="platform_operator" className="text-slate-900">{isRtl ? "مشغل التحكم" : "Operator"}</option>
                <option value="contractor_admin" className="text-slate-900">{isRtl ? "المقاول الفيدرالي" : "Contractor"}</option>
              </select>
            </div>

            {/* Language Switcher */}
            <button
              onClick={() => setLang(lang === "ar" ? "en" : "ar")}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold px-2 py-1 rounded text-xs flex items-center gap-1 border border-slate-700 transition"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === "ar" ? "EN" : "عربي"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Primary Tab Navigation Grid */}
      <div className="bg-white border-b border-slate-300 shadow-sm shrink-0">
        <div className="max-w-7xl mx-auto px-2.5 flex overflow-x-auto gap-2">
          {[
            { id: "dashboard", icon: Layers, labelAr: "غرفة التحكم", labelEn: "Command Center" },
            { id: "hotspots", icon: Flame, labelAr: "البؤر الحرارية", labelEn: "Thermal Hotspots" },
            { id: "vulnerability", icon: AlertTriangle, labelAr: "الهشاشة (HVI)", labelEn: "Vulnerability Matrix" },
            { id: "sensors", icon: Cpu, labelAr: "المستشعرات", labelEn: "Sensors & Assets" },
            { id: "simulator", icon: Sliders, labelAr: "محاكي الاستثمار", labelEn: "Investment Simulator" },
            { id: "projects", icon: Briefcase, labelAr: "المشاريع والعمليات", labelEn: "Projects & Kanban" },
            { id: "fieldmode", icon: Smartphone, labelAr: "البوابة الميدانية", labelEn: "Field Mobile Portal" },
            { id: "workspace", icon: Cloud, labelAr: "التكامل السحابي", labelEn: "Workspace Integration" },
            { id: "aichat", icon: Bot, labelAr: "كوبيلوت الذكاء", labelEn: "AI Climate Copilot" }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2.5 px-3 flex items-center gap-1.5 border-b-2 font-bold text-xs transition whitespace-nowrap shrink-0 ${
                  active ? "border-emerald-600 text-emerald-600 bg-slate-50" : "border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50/50"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? "text-emerald-600" : "text-slate-400"}`} />
                <span>{isRtl ? tab.labelAr : tab.labelEn}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-2 md:p-3 pb-16">
        {activeTab === "dashboard" && (
          <Dashboard
            hotspots={hotspots}
            sensors={sensors}
            projects={projects}
            lang={lang}
            setCurrentTab={setActiveTab}
          />
        )}

        {activeTab === "hotspots" && (
          <Hotspots
            hotspots={hotspots}
            lang={lang}
          />
        )}

        {activeTab === "vulnerability" && (
          <Vulnerability
            hotspots={hotspots}
            lang={lang}
          />
        )}

        {activeTab === "sensors" && (
          <Sensors
            sensors={sensors}
            municipalAssets={municipalAssets}
            lang={lang}
            onIngestSuccess={fetchAllData}
          />
        )}

        {activeTab === "simulator" && (
          <Simulator
            lang={lang}
            onAddProject={handleAddProject}
          />
        )}

        {activeTab === "projects" && (
          <Projects
            projects={projects}
            lang={lang}
            currentUser={currentUser}
            onAddProject={handleAddProject}
            onUpdateProject={handleUpdateProject}
          />
        )}

        {activeTab === "fieldmode" && (
          <FieldMode
            projects={projects}
            lang={lang}
            onAddReport={handleAddReport}
          />
        )}

        {activeTab === "workspace" && (
          <CloudWorkspace
            projects={projects}
            hotspots={hotspots}
            lang={lang}
          />
        )}

        {activeTab === "aichat" && (
          <AIChat
            lang={lang}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-6 border-t border-slate-800 text-center text-xs shrink-0 mt-auto">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <p>{isRtl ? "© ٢٠٢٦ أمانة منطقة حائل. جميع الحقوق محفوظة." : "© 2026 Hail Municipality. All rights reserved."}</p>
          <div className="flex gap-4">
            <span>{isRtl ? "بوابة الأثر البيئي" : "Climate Impact Portal"}</span>
            <span>•</span>
            <span>{isRtl ? "نظام مساندة القرار الفيدرالي" : "Decision Support System"}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
