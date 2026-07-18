import React from "react";
import {
  AlertTriangle,
  Users,
  Flame,
  Award,
  TrendingDown,
  Compass,
  Cpu,
  Layers,
  CheckCircle2,
  Trees,
  Droplet,
  Gauge
} from "lucide-react";
import { Hotspot, Sensor, Project } from "../types";

interface DashboardProps {
  hotspots: Hotspot[];
  sensors: Sensor[];
  projects: Project[];
  lang: "ar" | "en";
  setCurrentTab: (tab: string) => void;
}

export default function Dashboard({ hotspots, sensors, projects, lang, setCurrentTab }: DashboardProps) {
  const isRtl = lang === "ar";

  // Calculate stats
  const activeHotspots = hotspots.filter((h) => h.status === "critical" || h.status === "high").length;
  const criticalHotspots = hotspots.filter((h) => h.status === "critical").length;
  const totalExposure = hotspots.reduce((acc, h) => acc + h.exposure.population, 0);
  const activeSensors = sensors.filter((s) => s.status === "active").length;
  const totalSensors = sensors.length;
  const dataQuality = 92; // overall score %
  const activeProjects = projects.filter((p) => p.status !== "Completed" && p.status !== "Impact Validated").length;
  const completedProjects = projects.filter((p) => p.status === "Completed" || p.status === "Impact Validated").length;
  const totalWaterUsed = projects.reduce((acc, p) => acc + p.reports.reduce((rAcc, r) => rAcc + r.waterUsedLiters, 0), 0);
  const totalShadeAdded = projects.reduce((acc, p) => acc + (p.impact?.afterShadeArea || 0), 0);
  const avgTemp = (hotspots.reduce((acc, h) => acc + h.currentTemp, 0) / hotspots.length || 41.5).toFixed(1);
  const maxTemp = Math.max(...hotspots.map((h) => h.surfaceTemp), 55.1).toFixed(1);

  // Map layer state
  const [mapLayer, setMapLayer] = React.useState<"heat" | "sensors" | "projects" | "canopy">("heat");

  // Flow steps
  const steps = [
    { labelAr: "اكتشاف", labelEn: "Detect", descAr: "رصد البؤر الفضائية وعقد الاستشعار", descEn: "Monitor satellite thermal hotspots & sensors" },
    { labelAr: "فهم", labelEn: "Understand", descAr: "تحليل مؤشر الأولوية HPI والهشاشة HVI", descEn: "Analyze HPI factor contribution & vulnerability Matrix" },
    { labelAr: "قرار", labelEn: "Decide", descAr: "محاكاة التدخلات وتحسين ميزانية مياه الري", descEn: "Simulate scenario water usage & investment optimization" },
    { labelAr: "تنفيذ", labelEn: "Act", descAr: "إسناد المقاولين وتوثيق الإثبات الجغرافي ميدانياً", descEn: "Assign contractors & upload GPS execution proofs" },
    { labelAr: "قياس", labelEn: "Measure", descAr: "حساب الأثر المناخي بعد تصحيح الطقس", descEn: "Calculate weather-normalized cooling impact" },
    { labelAr: "تعلم", labelEn: "Learn", descAr: "تغذية الذاكرة المناخية بالدروس المحلية لقرارات أذكى", descEn: "Update local climate memory for smarter next decisions" }
  ];

  return (
    <div className={`space-y-2.5 ${isRtl ? "text-right" : "text-left"}`}>
      {/* Executive Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-3 border border-slate-300 rounded shadow-sm">
        <div>
          <h1 className="text-lg font-bold text-slate-900 leading-tight">
            {isRtl ? "مركز القيادة المناخي لمنطقة حائل" : "Hail Climate Command Center"}
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">
            {isRtl
              ? "منصة ذكاء القرار المناخي والتنمية الخضراء المستدامة"
              : "Climate Decision Intelligence & Sustainable Green Development Platform"}
          </p>
        </div>

        {/* Climate Situation badge */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-500 font-medium">{isRtl ? "حالة الطقس الحالية:" : "Current Status:"}</span>
          <div className="flex items-center gap-2 px-2.5 py-1 bg-amber-50 border border-amber-300 text-amber-800 rounded">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
            <span className="text-xs font-bold">{isRtl ? "مراقبة وإجهاد حراري مرتفع" : "Heat Stress Monitor"}</span>
          </div>
        </div>
      </div>

      {/* Decision Intelligence Flow Cycle */}
      <div className="bg-slate-900 text-white p-3 border border-slate-800 rounded shadow-sm">
        <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2 flex items-center gap-1.5">
          <Compass className="w-4 h-4 text-emerald-400" />
          {isRtl ? "دورة ذكاء القرار المعتمدة بالمنصة" : "Platform Decision Intelligence Cycle"}
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-1.5">
          {steps.map((step, idx) => (
            <div key={idx} className="bg-slate-800 p-2.5 rounded border border-slate-700 relative overflow-hidden group">
              <span className="absolute right-1.5 top-0 text-slate-700 font-bold text-3xl opacity-20 select-none group-hover:scale-110 transition duration-300">
                0{idx + 1}
              </span>
              <h4 className="text-emerald-400 font-bold text-xs mb-0.5 relative z-10">
                {isRtl ? step.labelAr : step.labelEn}
              </h4>
              <p className="text-[10px] text-slate-300 leading-normal relative z-10">
                {isRtl ? step.descAr : step.descEn}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Main KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {/* KPI 1 */}
        <div className="bg-white p-2.5 rounded border border-slate-300 shadow-sm flex items-center gap-3">
          <div className="p-2 rounded bg-orange-50 text-orange-600 shrink-0">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-medium">{isRtl ? "أقصى درجة سطحية" : "Max Surface Temp"}</p>
            <h3 className="text-base font-black text-slate-900 leading-tight font-mono">{maxTemp}°C</h3>
            <span className="text-[9px] bg-red-100 text-red-700 px-1 rounded font-mono">بؤرة برزان</span>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-white p-2.5 rounded border border-slate-300 shadow-sm flex items-center gap-3">
          <div className="p-2 rounded bg-red-50 text-red-600 shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-medium">{isRtl ? "البؤر الحرارية النشطة" : "Active Hotspots"}</p>
            <h3 className="text-base font-black text-slate-900 leading-tight font-mono">{activeHotspots} / {hotspots.length}</h3>
            <span className="text-[9px] bg-red-100 text-red-700 px-1 rounded font-mono">{criticalHotspots} حرجة جداً</span>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-white p-2.5 rounded border border-slate-300 shadow-sm flex items-center gap-3">
          <div className="p-2 rounded bg-emerald-50 text-emerald-600 shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-medium">{isRtl ? "السكان في خطر مرتفع" : "Population At Risk"}</p>
            <h3 className="text-base font-black text-slate-900 leading-tight font-mono">{totalExposure.toLocaleString()}</h3>
            <span className="text-[9px] text-slate-400">{isRtl ? "أطفال وكبار سن" : "Children & Elderly"}</span>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="bg-white p-2.5 rounded border border-slate-300 shadow-sm flex items-center gap-3">
          <div className="p-2 rounded bg-blue-50 text-blue-600 shrink-0">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-medium">{isRtl ? "الحساسات المتصلة" : "Connected Sensors"}</p>
            <h3 className="text-base font-black text-slate-900 leading-tight font-mono">{activeSensors} / {totalSensors}</h3>
            <span className="text-[9px] bg-green-100 text-green-700 px-1 rounded font-mono">جودة {dataQuality}%</span>
          </div>
        </div>

        {/* KPI 5 */}
        <div className="bg-white p-2.5 rounded border border-slate-300 shadow-sm flex items-center gap-3">
          <div className="p-2 rounded bg-green-50 text-green-600 shrink-0">
            <Trees className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-medium">{isRtl ? "المشاريع قيد التنفيذ" : "Active Projects"}</p>
            <h3 className="text-base font-black text-slate-900 leading-tight font-mono">{activeProjects}</h3>
            <span className="text-[9px] text-slate-400">{completedProjects} منجزة ومقاسة</span>
          </div>
        </div>

        {/* KPI 6 */}
        <div className="bg-white p-2.5 rounded border border-slate-300 shadow-sm flex items-center gap-3">
          <div className="p-2 rounded bg-sky-50 text-sky-600 shrink-0">
            <Droplet className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-medium">{isRtl ? "المياه المستخدمة للري" : "Irrigation Water Used"}</p>
            <h3 className="text-base font-black text-slate-900 leading-tight font-mono">{(totalWaterUsed / 1000).toFixed(1)}K L</h3>
            <span className="text-[9px] bg-sky-100 text-sky-700 px-1 rounded font-mono">مياه معالجة ثلاثية</span>
          </div>
        </div>

        {/* KPI 7 */}
        <div className="bg-white p-2.5 rounded border border-slate-300 shadow-sm flex items-center gap-3">
          <div className="p-2 rounded bg-emerald-50 text-emerald-600 shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-medium">{isRtl ? "الظل الإضافي المنجز" : "New Shade Area"}</p>
            <h3 className="text-base font-black text-slate-900 leading-tight font-mono">{totalShadeAdded.toLocaleString()} م²</h3>
            <span className="text-[9px] text-slate-400">{isRtl ? "أشجار وهياكل" : "Trees & Canopies"}</span>
          </div>
        </div>

        {/* KPI 8 */}
        <div className="bg-white p-2.5 rounded border border-slate-300 shadow-sm flex items-center gap-3">
          <div className="p-2 rounded bg-teal-50 text-teal-600 shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-medium">{isRtl ? "الأثر المبرد المتحقق" : "Verified Cooling Impact"}</p>
            <h3 className="text-base font-black text-slate-900 leading-tight font-mono">2.0°C - 4.2°C</h3>
            <span className="text-[9px] bg-teal-100 text-teal-700 px-1 rounded font-mono">مصحح للطقس</span>
          </div>
        </div>
      </div>

      {/* Interactive Command Map & Layer Toggles */}
      <div className="bg-white p-3 rounded border border-slate-300 shadow-sm space-y-2.5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">{isRtl ? "خريطة الموقف والتحكم المناخي التفاعلية" : "Interactive Situation & Climate Control Map"}</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">{isRtl ? "تحويل بيانات الاستشعار الفضائي ومجسات الحاويات الذكية ثنائية الغرض لحقائق ميدانية" : "Fusing satellite thermal data and dual-purpose smart bin sensors into ground reality"}</p>
          </div>

          {/* Layer toggles */}
          <div className="flex bg-slate-100 p-1 rounded border border-slate-300">
            <button
              onClick={() => setMapLayer("heat")}
              className={`px-2.5 py-1 text-[11px] font-bold rounded transition ${
                mapLayer === "heat" ? "bg-slate-900 text-white shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {isRtl ? "الجزيرة الحرارية" : "Thermal Island"}
            </button>
            <button
              onClick={() => setMapLayer("sensors")}
              className={`px-2.5 py-1 text-[11px] font-bold rounded transition ${
                mapLayer === "sensors" ? "bg-slate-900 text-white shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {isRtl ? "شبكة الحساسات" : "Sensory Network"}
            </button>
            <button
              onClick={() => setMapLayer("projects")}
              className={`px-2.5 py-1 text-[11px] font-bold rounded transition ${
                mapLayer === "projects" ? "bg-slate-900 text-white shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {isRtl ? "المشاريع النشطة" : "Active Projects"}
            </button>
            <button
              onClick={() => setMapLayer("canopy")}
              className={`px-2.5 py-1 text-[11px] font-bold rounded transition ${
                mapLayer === "canopy" ? "bg-slate-900 text-white shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {isRtl ? "الظل الشجري" : "Tree Canopy"}
            </button>
          </div>
        </div>

        {/* Mock Graphic Map */}
        <div className="relative h-80 bg-slate-100 rounded border border-slate-300 overflow-hidden flex items-center justify-center">
          {/* Base Map Graphic */}
          <div className="absolute inset-0 bg-slate-200 opacity-60 flex flex-col justify-between p-3">
            <span className="text-[9px] text-slate-400 font-mono tracking-wider">MAP VIEWPORT: HAIL REGION (CENTRAL DISTRICTS)</span>
            <span className="text-[9px] text-slate-400 font-mono text-left tracking-wider">LAT 27.522 - LNG 41.69</span>
          </div>

          {/* Interactive Layer Render */}
          {mapLayer === "heat" && (
            <div className="absolute inset-0 flex items-center justify-center">
              {/* Hotspots Heat overlay */}
              <div className="absolute top-1/4 left-1/3 w-40 h-40 bg-red-500/30 rounded-full filter blur-xl animate-pulse"></div>
              <div className="absolute top-1/2 left-2/3 w-32 h-32 bg-orange-500/30 rounded-full filter blur-xl"></div>
              <div className="absolute top-2/3 left-1/4 w-28 h-28 bg-yellow-500/20 rounded-full filter blur-xl"></div>

              {/* Pin Labels */}
              <div className="absolute top-[32%] left-[38%] bg-slate-900 text-white border border-red-500 px-2 py-0.5 rounded shadow-lg text-[9px] font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping"></span>
                {isRtl ? "بؤرة حي برزان (52.3°C)" : "Barzan Hotspot (52.3°C)"}
              </div>
              <div className="absolute top-[52%] left-[64%] bg-slate-900 text-white border border-orange-500 px-2 py-0.5 rounded shadow-lg text-[9px] font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-50"></span>
                {isRtl ? "المنطقة الصناعية (55.1°C)" : "Industrial Zone (55.1°C)"}
              </div>
            </div>
          )}

          {mapLayer === "sensors" && (
            <div className="absolute inset-0">
              {/* Display smart bin environmental nodes */}
              <div className="absolute top-[34%] left-[39%] bg-slate-900 text-white border border-emerald-500 p-2 rounded shadow-lg text-[9px] text-right">
                <p className="font-bold text-emerald-400">عقدة حاوية برزان 104</p>
                <p className="text-slate-300 font-mono text-[8px]">Temp: 44.8°C | Hum: 12% | Bin: 62%</p>
                <span className="inline-block mt-0.5 bg-emerald-500 text-slate-950 px-1 rounded font-bold text-[8px]">ثنائية الغرض</span>
              </div>
              <div className="absolute top-[50%] left-[58%] bg-slate-900 text-white border border-emerald-500 p-2 rounded shadow-lg text-[9px] text-right">
                <p className="font-bold text-emerald-400">عقدة العمود الذكي 305</p>
                <p className="text-slate-300 font-mono text-[8px]">Temp: 43.5°C | Hum: 10%</p>
                <span className="inline-block mt-0.5 bg-sky-500 text-slate-950 px-1 rounded font-bold text-[8px]">مرقاة ومظللة</span>
              </div>
            </div>
          )}

          {mapLayer === "projects" && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="absolute top-[35%] left-[30%] bg-slate-900 text-white border border-emerald-500 p-2.5 rounded shadow-xl text-[10px] max-w-xs text-right">
                <span className="bg-emerald-500 text-slate-950 text-[8px] px-1.5 py-0.5 rounded font-extrabold uppercase">مشروع قيد التنفيذ</span>
                <h4 className="font-bold mt-1 text-slate-100">إعادة تأهيل وتظليل حي برزان التجاري</h4>
                <p className="text-[9px] text-slate-300 mt-0.5">التقدم الميداني: 45% من أعمال الغرس والتظليل</p>
              </div>
            </div>
          )}

          {mapLayer === "canopy" && (
            <div className="absolute inset-0">
              <div className="absolute top-[28%] left-[28%] w-24 h-24 bg-emerald-500/20 rounded-full filter blur-md"></div>
              <div className="absolute top-[32%] left-[32%] bg-slate-900 text-emerald-300 border border-emerald-500 px-2.5 py-1 rounded text-[9px] text-right">
                <p className="font-bold">مساحة التظليل الشجري المستهدفة</p>
                <p className="font-mono text-emerald-400">1200 م² من السدر البلدي والطلح</p>
              </div>
            </div>
          )}

          {/* District Outline Graphics */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20" xmlns="http://www.w3.org/2000/svg">
            <path d="M 150,100 L 350,80 L 450,220 L 250,300 Z" fill="none" stroke="black" strokeWidth="2" />
            <path d="M 350,80 L 580,120 L 600,280 L 450,220 Z" fill="none" stroke="black" strokeWidth="2" strokeDasharray="4" />
          </svg>
        </div>
      </div>

      {/* Dynamic Graphing & Impact Trend Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {/* Trend Graph */}
        <div className="bg-white p-3 rounded border border-slate-300 shadow-sm space-y-2.5">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">{isRtl ? "مقارنة حرارة الأسطح بالهواء خلال اليوم" : "Surface vs Air Temp Trend During Day"}</h3>
          <p className="text-[11px] text-slate-500">{isRtl ? "الفجوة الحرارية تظهر أهمية حلول طلاء الإسفلت العاكس (حي برزان)" : "Thermal gap shows the impact potential of cool pavement interventions (Barzan)"}</p>

          <div className="h-56 flex items-end gap-3 px-3 pb-5 pt-2 border-b border-l border-slate-200 relative font-mono text-[9px]">
            {/* Guide Lines */}
            <div className="absolute left-0 bottom-1/4 right-0 border-t border-slate-100"></div>
            <div className="absolute left-0 bottom-2/4 right-0 border-t border-slate-100"></div>
            <div className="absolute left-0 bottom-3/4 right-0 border-t border-slate-100"></div>

            {/* Y axis labels */}
            <span className="absolute left-1 bottom-[23%] text-slate-400">20°C</span>
            <span className="absolute left-1 bottom-[48%] text-slate-400">35°C</span>
            <span className="absolute left-1 bottom-[73%] text-slate-400">50°C</span>

            {/* Bar 1: 06:00 */}
            <div className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
              <div className="w-full flex gap-1 justify-center items-end h-[60%]">
                <div className="w-3.5 bg-orange-500 h-[62%] rounded-t" title="Surface: 31°C"></div>
                <div className="w-3.5 bg-blue-500 h-[58%] rounded-t" title="Air: 29°C"></div>
              </div>
              <span className="text-slate-500">06:00</span>
            </div>

            {/* Bar 2: 09:00 */}
            <div className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
              <div className="w-full flex gap-1 justify-center items-end h-[60%]">
                <div className="w-3.5 bg-orange-500 h-[75%] rounded-t" title="Surface: 37°C"></div>
                <div className="w-3.5 bg-blue-500 h-[68%] rounded-t" title="Air: 34°C"></div>
              </div>
              <span className="text-slate-500">09:00</span>
            </div>

            {/* Bar 3: 12:00 */}
            <div className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
              <div className="w-full flex gap-1 justify-center items-end h-[60%]">
                <div className="w-3.5 bg-orange-500 h-[86%] rounded-t" title="Surface: 43°C"></div>
                <div className="w-3.5 bg-blue-500 h-[81%] rounded-t" title="Air: 40°C"></div>
              </div>
              <span className="text-slate-500">12:00</span>
            </div>

            {/* Bar 4: 15:00 */}
            <div className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
              <div className="w-full flex gap-1 justify-center items-end h-[60%]">
                <div className="w-3.5 bg-orange-500 h-[98%] rounded-t animate-pulse" title="Surface: 52°C"></div>
                <div className="w-3.5 bg-blue-500 h-[89%] rounded-t" title="Air: 44.8°C"></div>
              </div>
              <span className="text-slate-500">15:00</span>
            </div>

            {/* Bar 5: 18:00 */}
            <div className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
              <div className="w-full flex gap-1 justify-center items-end h-[60%]">
                <div className="w-3.5 bg-orange-500 h-[82%] rounded-t" title="Surface: 41°C"></div>
                <div className="w-3.5 bg-blue-500 h-[78%] rounded-t" title="Air: 39°C"></div>
              </div>
              <span className="text-slate-500">18:00</span>
            </div>
          </div>

          <div className="flex justify-center gap-5 text-[9px]">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-orange-500 rounded-sm"></span>
              <span className="text-slate-600 font-semibold">{isRtl ? "حرارة الأسطح" : "Surface Temp"}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-blue-500 rounded-sm"></span>
              <span className="text-slate-600 font-semibold">{isRtl ? "حرارة الهواء" : "Street Air Temp"}</span>
            </div>
          </div>
        </div>

        {/* Action Center Widget */}
        <div className="bg-white p-3 rounded border border-slate-300 shadow-sm space-y-2.5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">{isRtl ? "التدخلات العاجلة المقترحة" : "Recommended Interventions"}</h3>
              <span className="bg-rose-100 text-rose-800 text-[8px] px-1.5 py-0.5 rounded font-extrabold uppercase">أولوية عليا</span>
            </div>
            <p className="text-[11px] text-slate-500 mb-2">{isRtl ? "بناء على مؤشرات الهشاشة HVI والبيانات الفضائية الحالية" : "Synthesized from hotspot vulnerability matrix and satellite inputs"}</p>

            <div className="space-y-2">
              <div className="p-2 bg-slate-50 rounded border border-slate-200 flex items-start gap-2.5">
                <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-800 font-bold text-xs shrink-0">1</div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">{isRtl ? "طلاء عاكس بمحيط سوق برزان" : "Cool pavement overlay around Barzan marketplace"}</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">{isRtl ? "سينقذ نحو 15,000 مستفيد يومي من إشعاعات الأسفلت" : "Shields 15,000+ daily shoppers from high surface radiation"}</p>
                </div>
              </div>

              <div className="p-2 bg-slate-50 rounded border border-slate-200 flex items-start gap-2.5">
                <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-800 font-bold text-xs shrink-0">2</div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">{isRtl ? "توسيع الغرس الشجري بمحيط جامعة حائل" : "Expand broad canopy Sidr trees near university parking"}</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">{isRtl ? "يوفر ظلاً طبيعياً يخفض درجة الحرارة السطحية بمقدار 8 درجات" : "Delivers micro-climate cooling to outdoor areas"}</p>
                </div>
              </div>
            </div>
          </div>

          <button
            id="go-to-simulator"
            onClick={() => setCurrentTab("simulator")}
            className="w-full mt-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-1.5 px-3 rounded text-[11px] shadow transition text-center"
          >
            {isRtl ? "الانتقال إلى محاكي التدخلات واستكشاف الحلول" : "Go to Scenario Simulator & Optimize Investments"}
          </button>
        </div>
      </div>
    </div>
  );
}
