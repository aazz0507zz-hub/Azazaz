import React from "react";
import {
  Search,
  Filter,
  MapPin,
  Flame,
  AlertTriangle,
  Layers,
  Sparkles,
  Users,
  ChevronLeft,
  ChevronRight,
  Info,
  Calendar
} from "lucide-react";
import { Hotspot } from "../types";

interface HotspotsProps {
  hotspots: Hotspot[];
  lang: "ar" | "en";
}

export default function Hotspots({ hotspots, lang }: HotspotsProps) {
  const isRtl = lang === "ar";

  const [searchTerm, setSearchTerm] = React.useState("");
  const [selectedStatus, setSelectedStatus] = React.useState<string>("all");
  const [selectedHotspot, setSelectedHotspot] = React.useState<Hotspot | null>(hotspots[0] || null);

  // Gemini Explainable AI explain status
  const [loadingExplanation, setLoadingExplanation] = React.useState(false);
  const [explanationText, setExplanationText] = React.useState<string | null>(null);

  const filteredHotspots = hotspots.filter((h) => {
    const matchesSearch = h.name.toLowerCase().includes(searchTerm.toLowerCase()) || h.district.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === "all" || h.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const handleSelectHotspot = (hotspot: Hotspot) => {
    setSelectedHotspot(hotspot);
    setExplanationText(null); // clear old explanations
  };

  const handleExplainAI = async (hotspot: Hotspot) => {
    setLoadingExplanation(true);
    try {
      const res = await fetch(`/api/hotspots/${hotspot.id}/explain`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      setExplanationText(data.explanation);
    } catch (err) {
      console.error("Failed to explain hotspot:", err);
      setExplanationText(isRtl ? "حدث خطأ أثناء تحميل التفسير." : "Failed to load explanation.");
    } finally {
      setLoadingExplanation(false);
    }
  };

  return (
    <div className={`space-y-2.5 ${isRtl ? "text-right" : "text-left"}`}>
      {/* Header */}
      <div className="bg-white p-3 border border-slate-300 rounded shadow-sm">
        <h1 className="text-lg font-bold text-slate-900 leading-tight">
          {isRtl ? "إدارة وتحليل البؤر الحرارية الحضرية" : "Urban Heat Hotspots Analysis"}
        </h1>
        <p className="text-slate-500 text-xs mt-0.5">
          {isRtl
            ? "رصد درجات الحرارة السطحية والجوية المستشعرة من الأقمار الصناعية والعقد الأرضية ثنائية الغرض"
            : "Monitor land surface temperature, air temperature, and sensory inputs to direct interventions"}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5">
        {/* Left: Hotspot List (4 cols) */}
        <div className="lg:col-span-5 space-y-2">
          <div className="bg-white p-2.5 rounded border border-slate-300 shadow-sm space-y-2">
            {/* Search and filters */}
            <div className="relative">
              <Search className={`absolute top-2 w-4 h-4 text-slate-400 ${isRtl ? "left-2.5" : "right-2.5"}`} />
              <input
                type="text"
                placeholder={isRtl ? "بحث بالبؤرة أو الحي..." : "Search hotspots or districts..."}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full bg-slate-50 border border-slate-300 py-1.5 pl-8 pr-3 text-xs rounded focus:outline-none focus:border-emerald-500 ${
                  isRtl ? "text-right pr-3 pl-8" : "text-left pl-3 pr-8"
                }`}
              />
            </div>

            {/* Status quick select */}
            <div className="flex gap-1.5">
              {["all", "critical", "high", "moderate"].map((status) => (
                <button
                  key={status}
                  onClick={() => setSelectedStatus(status)}
                  className={`px-2 py-1 text-[10px] font-bold rounded transition ${
                    selectedStatus === status
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-300"
                  }`}
                >
                  {status === "all" ? (isRtl ? "الكل" : "All") : isRtl ? (status === "critical" ? "حرجة" : status === "high" ? "مرتفعة" : "متوسطة") : status}
                </button>
              ))}
            </div>
          </div>

          {/* List items */}
          <div className="space-y-2 overflow-y-auto max-h-[480px]">
            {filteredHotspots.map((h) => {
              const active = selectedHotspot?.id === h.id;
              return (
                <div
                  key={h.id}
                  onClick={() => handleSelectHotspot(h)}
                  className={`p-3 rounded border transition duration-150 cursor-pointer ${
                    active ? "bg-slate-900 text-white border-slate-900 shadow" : "bg-white text-slate-800 border-slate-300 hover:border-slate-400 shadow-sm"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${
                        h.status === "critical"
                          ? "bg-rose-100 text-rose-800 border border-rose-200"
                          : h.status === "high"
                          ? "bg-amber-100 text-amber-800 border border-amber-200"
                          : "bg-blue-100 text-blue-800 border border-blue-200"
                      }`}
                    >
                      {isRtl ? (h.status === "critical" ? "حرجة جداً" : h.status === "high" ? "حرارة عالية" : "متوسطة") : h.status}
                    </span>
                    <span className="text-[9px] font-mono opacity-80 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                      {isRtl ? "ثقة الحساس: " : "Confidence: "} {h.confidence}%
                    </span>
                  </div>

                  <h3 className="font-bold text-xs mt-1.5">{h.name}</h3>
                  <p className={`text-[11px] mt-0.5 ${active ? "text-slate-400" : "text-slate-500"}`}>{h.district}</p>

                  <div className="grid grid-cols-2 gap-3 mt-2.5 pt-2 border-t border-slate-100/10">
                    <div>
                      <p className="text-[9px] opacity-65">{isRtl ? "حرارة الجو" : "Air Temp"}</p>
                      <p className="text-xs font-bold mt-0.5">{h.currentTemp}°C</p>
                    </div>
                    <div>
                      <p className="text-[9px] opacity-65">{isRtl ? "درجة السطح" : "Surface LST"}</p>
                      <p className={`text-xs font-bold mt-0.5 ${active ? "text-emerald-400" : "text-emerald-600"}`}>{h.surfaceTemp}°C</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Selected Hotspot Details (7 cols) */}
        <div className="lg:col-span-7">
          {selectedHotspot ? (
            <div className="bg-white rounded border border-slate-300 shadow-sm overflow-hidden space-y-4 p-3">
              {/* Detail Header */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-200">
                <div>
                  <div className="flex items-center gap-1.5">
                    <h2 className="text-base font-bold text-slate-900">{selectedHotspot.name}</h2>
                    <span className="bg-emerald-100 text-emerald-800 text-[8px] font-bold px-1.5 py-0.5 rounded border border-emerald-200 font-mono">HAIL CERTIFIED</span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5">{selectedHotspot.district} | Lat {selectedHotspot.gps.lat}, Lng {selectedHotspot.gps.lng}</p>
                </div>

                {/* Main HPI Badge */}
                <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded border border-slate-300">
                  <div className="text-center shrink-0">
                    <p className="text-[8px] text-slate-400 font-bold uppercase">HPI 2.0</p>
                    <p className="text-lg font-black text-rose-600">{selectedHotspot.hpi}</p>
                  </div>
                  <div className="text-center border-r border-slate-300 pr-2">
                    <p className="text-[8px] text-slate-400 font-bold uppercase">HVI SCORE</p>
                    <p className="text-lg font-black text-orange-500">{selectedHotspot.hvi}</p>
                  </div>
                </div>
              </div>

              {/* Temperatures & Indicators */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                <div className="bg-slate-50 p-2.5 rounded border border-slate-200 text-center">
                  <span className="text-slate-500 text-[9px] font-bold block">{isRtl ? "درجة السطح (أقمار)" : "Surface Temp"}</span>
                  <span className="text-sm font-bold text-slate-900 mt-0.5 block font-mono">{selectedHotspot.surfaceTemp}°C</span>
                </div>
                <div className="bg-slate-50 p-2.5 rounded border border-slate-200 text-center">
                  <span className="text-slate-500 text-[9px] font-bold block">{isRtl ? "درجة الهواء" : "Air Temp"}</span>
                  <span className="text-sm font-bold text-slate-900 mt-0.5 block font-mono">{selectedHotspot.currentTemp}°C</span>
                </div>
                <div className="bg-slate-50 p-2.5 rounded border border-slate-200 text-center">
                  <span className="text-slate-500 text-[9px] font-bold block">{isRtl ? "عجز التظليل الشجري" : "Tree Shade Deficit"}</span>
                  <span className="text-sm font-bold text-rose-600 mt-0.5 block font-mono">{selectedHotspot.metrics.shadeDeficit}%</span>
                </div>
                <div className="bg-slate-50 p-2.5 rounded border border-slate-200 text-center">
                  <span className="text-slate-500 text-[9px] font-bold block">{isRtl ? "عجز الغطاء الأخضر" : "Vegetation Deficit"}</span>
                  <span className="text-sm font-bold text-emerald-600 mt-0.5 block font-mono">{selectedHotspot.metrics.vegetationDeficit}%</span>
                </div>
              </div>

              {/* Population Exposure Details (HVI Factors) */}
              <div className="bg-slate-50 p-3 rounded border border-slate-200 space-y-2">
                <h3 className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-emerald-600" />
                  {isRtl ? "التعرض السكاني المهدد بالإجهاد الحراري (HVI)" : "Vulnerable Exposed Population (HVI)"}
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-[10px]">
                  <div>
                    <span className="text-slate-400 block">{isRtl ? "إجمالي السكان بالبؤرة" : "Total Population"}</span>
                    <strong className="text-slate-800 font-bold mt-0.5 block font-mono">{selectedHotspot.exposure.population.toLocaleString()}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">{isRtl ? "الأطفال (دون 12 عاماً)" : "Children Count"}</span>
                    <strong className="text-slate-800 font-bold mt-0.5 block font-mono">{selectedHotspot.exposure.childrenCount.toLocaleString()}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">{isRtl ? "كبار السن (فوق 65 عاماً)" : "Elderly Count"}</span>
                    <strong className="text-slate-800 font-bold mt-0.5 block font-mono">{selectedHotspot.exposure.elderlyCount.toLocaleString()}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">{isRtl ? "العمالة الميدانية بالخارج" : "Outdoor Workers"}</span>
                    <strong className="text-slate-800 font-bold mt-0.5 block font-mono">{selectedHotspot.exposure.outdoorWorkersCount.toLocaleString()}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">{isRtl ? "المدارس والمساجد" : "Schools & Mosques"}</span>
                    <strong className="text-slate-800 font-bold mt-0.5 block">{selectedHotspot.exposure.schoolsCount} / {selectedHotspot.exposure.mosquesCount}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">{isRtl ? "الحركة اليومية للمشاة" : "Daily Footfall"}</span>
                    <strong className="text-emerald-600 font-bold mt-0.5 block font-mono">{selectedHotspot.exposure.dailyFootfall.toLocaleString()}</strong>
                  </div>
                </div>
              </div>

              {/* Root Cause Analysis & Gemini Explain button */}
              <div className="border border-slate-300 rounded p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-2">
                  <div>
                    <h3 className="font-bold text-xs text-slate-800">{isRtl ? "مسببات الإجهاد الحراري المحللة" : "Climate Root Causes Analysis"}</h3>
                    <p className="text-[10px] text-slate-500">{isRtl ? "تحليل فئة السبب المباشر وتفسير الذكاء الاصطناعي" : "Direct cause category and explainable AI insights"}</p>
                  </div>
                  <span className="bg-amber-100 text-amber-800 text-[8px] px-1.5 py-0.5 rounded font-mono uppercase">AI SIMULATION</span>
                </div>

                <div className="text-[11px] space-y-1">
                  <p><strong>{isRtl ? "السبب الرئيسي المكتشف:" : "Primary Cause:"}</strong> {selectedHotspot.rootCauses.primary}</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedHotspot.rootCauses.secondary.map((sec, i) => (
                      <span key={i} className="bg-slate-100 text-slate-600 px-1.5 py-0.5 border border-slate-200 rounded text-[9px]">
                        • {sec}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Gemini Explainable AI Trigger */}
                <div className="pt-1">
                  <button
                    id="explain-why-btn"
                    onClick={() => handleExplainAI(selectedHotspot)}
                    disabled={loadingExplanation}
                    className="flex items-center gap-1.5 bg-slate-950 hover:bg-slate-800 text-white font-bold py-1 px-2.5 rounded text-[11px] transition disabled:opacity-50"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                    {loadingExplanation ? (isRtl ? "جاري صياغة التفسير العلمي..." : "Synthesizing Science Explanation...") : (isRtl ? "لماذا؟ اطلب تحليل كوبيلوت الذكي" : "Why? Ask Copilot AI Analysis")}
                  </button>

                  {/* Explanation Result */}
                  {(explanationText || selectedHotspot.rootCauses.whyExplanation) && (
                    <div className="mt-2.5 p-2.5 bg-emerald-50/50 border border-emerald-200 rounded text-[11px] leading-relaxed text-slate-700 space-y-1">
                      <p className="font-bold text-emerald-800 flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                        {isRtl ? "تقرير التفسير المناخي المعتمد من كوبيلوت حائل:" : "Hail Copilot Climate Explanation Report:"}
                      </p>
                      <p className="whitespace-pre-line">{explanationText || selectedHotspot.rootCauses.whyExplanation}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-80 border border-slate-300 rounded flex items-center justify-center text-slate-400 text-xs">
              {isRtl ? "اختر بؤرة حرارية لاستعراض تقريرها المناخي التفصيلي" : "Select a hotspot to view detailed climate profile"}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
