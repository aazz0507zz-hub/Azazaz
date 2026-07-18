import React from "react";
import {
  Cpu,
  Trash2,
  Signal,
  BatteryCharging,
  Wifi,
  WifiOff,
  MapPin,
  Sparkles,
  Play,
  Heart,
  FileText,
  AlertOctagon
} from "lucide-react";
import { Sensor, MunicipalAsset, SensorType } from "../types";

interface SensorsProps {
  sensors: Sensor[];
  municipalAssets: MunicipalAsset[];
  lang: "ar" | "en";
  onIngestSuccess: () => void;
}

export default function Sensors({ sensors, municipalAssets, lang, onIngestSuccess }: SensorsProps) {
  const isRtl = lang === "ar";

  // State for ingestion form
  const [selectedSensorId, setSelectedSensorId] = React.useState(sensors[0]?.id || "");
  const [tempInput, setTempInput] = React.useState("44.5");
  const [humInput, setHumInput] = React.useState("11");
  const [fillInput, setFillInput] = React.useState("65");
  const [batteryInput, setBatteryInput] = React.useState("90");
  const [signalInput, setSignalInput] = React.useState("85");

  const [ingestionResult, setIngestionResult] = React.useState<any>(null);
  const [loadingIngest, setLoadingIngest] = React.useState(false);

  // Optimizer state
  const [optimizerOutput, setOptimizerOutput] = React.useState<any>(null);
  const [loadingOptimizer, setLoadingOptimizer] = React.useState(false);

  const handleIngest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingIngest(true);
    setIngestionResult(null);

    const payload = {
      sensor_id: selectedSensorId,
      timestamp: new Date().toISOString(),
      temperature: parseFloat(tempInput),
      humidity: parseFloat(humInput),
      fill_level: sensors.find((s) => s.id === selectedSensorId)?.type === SensorType.DUAL_PURPOSE_ENVIRONMENTAL_NODE ? parseFloat(fillInput) : undefined,
      battery: parseFloat(batteryInput),
      signal: parseFloat(signalInput),
    };

    try {
      const res = await fetch("/api/sensors/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      setIngestionResult({ success: res.ok, status: res.status, data });
      if (res.ok) {
        onIngestSuccess(); // notify parent to reload stats/data
      }
    } catch (err) {
      console.error("Ingestion failed:", err);
      setIngestionResult({ success: false, data: { error: "فشل الاتصال بالخادم الذكي للمستشعرات" } });
    } finally {
      setLoadingIngest(false);
    }
  };

  const handleOptimizePlacement = () => {
    setLoadingOptimizer(true);
    setOptimizerOutput(null);

    setTimeout(() => {
      setOptimizerOutput({
        location: "تقاطع طريق الأمير سعود بن عبدالمحسن مع شارع الثلاثين (حي النقرة)",
        asset_id: "asset-bin-2",
        asset_name: "حاوية نفايات ذكية رقم 105",
        confidence_improvement: "من 48% إلى 76%",
        hotspots_affected: ["حي النقرة التجاري ومواقف المجمعات"],
        cost_saving: "7,500 ريال سعودي (عبر ترقية حاوية ذكية قائمة بدلاً من تركيب محطة بيئية مستقلة)",
        population_coverage: "إضافة تغطية لـ 4,200 مستخدم يومي بمحيط التقاطعات الحيوية"
      });
      setLoadingOptimizer(false);
    }, 1200);
  };

  // Stats calculation
  const totalSensors = sensors.length;
  const activeSensors = sensors.filter((s) => s.status === "active").length;
  const offlineSensors = sensors.filter((s) => s.status === "offline").length;

  return (
    <div className={`space-y-2.5 ${isRtl ? "text-right" : "text-left"}`}>
      {/* Header */}
      <div className="bg-white p-3 rounded border border-slate-300 shadow-sm">
        <h1 className="text-lg font-bold text-slate-900 leading-tight">
          {isRtl ? "شبكة العقد والحلول البيئية ثنائية الغرض" : "Sensory Network & Dual-Purpose Environmental Nodes"}
        </h1>
        <p className="text-slate-500 text-xs mt-0.5">
          {isRtl
            ? "ترقية البنية الميدانية (الحاويات الذكية وأعمدة الإنارة) إلى عقد رصد بيئي تمنحنا رصداً دقيقاً بتكلفة شبه معدومة"
            : "Upgrading smart municipal infrastructure into dual-purpose climate sensors (waste bins & light poles) for zero-marginal-cost telemetry"}
        </p>
      </div>

      {/* Network Stats Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        <div className="bg-white p-3 rounded border border-slate-300 shadow-sm flex items-center gap-3">
          <div className="p-2 bg-emerald-50 text-emerald-600 rounded border border-emerald-200">
            <Wifi className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase">{isRtl ? "الحساسات المتصلة بالمنظومة" : "Active & Online Sensors"}</p>
            <h3 className="text-base font-black text-slate-900 font-mono leading-none mt-1">{activeSensors} / {totalSensors}</h3>
            <span className="text-[9px] text-slate-500">{offlineSensors} {isRtl ? "غير متصل بالشبكة" : "offline"}</span>
          </div>
        </div>

        <div className="bg-white p-3 rounded border border-slate-300 shadow-sm flex items-center gap-3">
          <div className="p-2 bg-slate-100 text-slate-800 rounded border border-slate-300">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase">{isRtl ? "العقد ثنائية الغرض المرقاة" : "Dual-Purpose Upgraded Nodes"}</p>
            <h3 className="text-base font-black text-slate-900 font-mono leading-none mt-1">
              {sensors.filter((s) => s.type === SensorType.DUAL_PURPOSE_ENVIRONMENTAL_NODE).length}
            </h3>
            <span className="text-[9px] text-slate-500">{isRtl ? "دمج مؤشرات الامتلاء مع قياس المناخ" : "Fusing fill level + environmental metrics"}</span>
          </div>
        </div>

        <div className="bg-white p-3 rounded border border-slate-300 shadow-sm flex items-center gap-3">
          <div className="p-2 bg-emerald-100 text-emerald-800 rounded border border-emerald-200">
            <Heart className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase">{isRtl ? "مستوى صحة واكتمال البيانات" : "Sensory Network Health"}</p>
            <h3 className="text-base font-black text-slate-900 font-mono leading-none mt-1">96.8%</h3>
            <span className="text-[9px] text-slate-500">{isRtl ? "تحقق تلقائي للرطوبة والحرارة" : "Automated telemetry verification"}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5">
        {/* Left: Sensor List */}
        <div className="lg:col-span-7 bg-white p-3 rounded border border-slate-300 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <h3 className="font-bold text-slate-900 text-xs">{isRtl ? "تشخيصات وحالة العقد الأرضية الميدانية" : "Sensory Telemetry Diagnostics"}</h3>
            <span className="bg-emerald-100 text-emerald-800 text-[8px] font-bold px-1.5 py-0.5 rounded border border-emerald-200 font-mono">VERIFIED DATA</span>
          </div>

          <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
            {sensors.map((s) => (
              <div key={s.id} className="p-2.5 bg-slate-50 border border-slate-300 rounded space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    {s.status === "active" ? (
                      <Wifi className="w-3.5 h-3.5 text-green-600" />
                    ) : (
                      <WifiOff className="w-3.5 h-3.5 text-slate-400" />
                    )}
                    <h4 className="font-bold text-xs text-slate-800">{s.name}</h4>
                  </div>
                  <span
                    className={`text-[8px] font-bold px-1.5 py-0.5 rounded uppercase ${
                      s.status === "active" ? "bg-green-100 text-green-700" : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {s.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[10px] text-slate-600">
                  <div>
                    <span>{isRtl ? "الحرارة:" : "Temp:"} </span>
                    <strong className="text-slate-800 font-mono">{s.lastReading?.temperature ? `${s.lastReading.temperature}°C` : "--"}</strong>
                  </div>
                  <div>
                    <span>{isRtl ? "الرطوبة:" : "Hum:"} </span>
                    <strong className="text-slate-800 font-mono">{s.lastReading?.humidity ? `${s.lastReading.humidity}%` : "--"}</strong>
                  </div>
                  {s.type === SensorType.DUAL_PURPOSE_ENVIRONMENTAL_NODE && (
                    <div>
                      <span>{isRtl ? "سعة الامتلاء:" : "Fill Level:"} </span>
                      <strong className="text-emerald-700 font-bold font-mono">{s.lastReading?.fillLevel ? `${s.lastReading.fillLevel}%` : "0%"}</strong>
                    </div>
                  )}
                  <div className="flex items-center gap-1 font-mono">
                    <Signal className="w-3.5 h-3.5 text-slate-400" />
                    <span>{s.lastReading?.signal ? `${s.lastReading.signal}%` : "--"}</span>
                  </div>
                </div>

                {/* Shaded/Ventilated Architecture reminder */}
                <p className="text-[9px] text-slate-400 leading-relaxed pt-1.5 border-t border-slate-200">
                  {isRtl
                    ? "★ تم التركيب خارجياً بتهوية وتظليل بعيداً عن حرارة عادم المعادن والأسفلت لمنع انحياز القياسات"
                    : "★ External ventilated shaded shield used to prevent structural metal/asphalt thermal measurement bias"}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Ingestion Tester & Placement Optimizer */}
        <div className="lg:col-span-5 space-y-2.5">
          {/* API Ingest Tester */}
          <div className="bg-white p-3 rounded border border-slate-300 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <div>
                <h3 className="font-bold text-slate-900 text-xs">{isRtl ? "بوابة اختبار حقن قراءات الحساسات" : "Sensor Ingestion Gateway"}</h3>
                <p className="text-[9px] text-slate-500 font-mono">POST /api/sensors/ingest</p>
              </div>
              <span className="bg-emerald-100 text-emerald-800 text-[8px] font-bold px-1.5 py-0.5 rounded border border-emerald-200 font-mono">SECURE DEV API</span>
            </div>

            <form onSubmit={handleIngest} className="space-y-2.5 text-xs">
              <div className="flex flex-col gap-1">
                <label className="font-bold text-slate-600">{isRtl ? "اختر الحساس" : "Select Sensor"}</label>
                <select
                  value={selectedSensorId}
                  onChange={(e) => setSelectedSensorId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 p-2 rounded focus:outline-none focus:border-emerald-500"
                >
                  {sensors.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1">
                  <label className="font-bold text-slate-600">{isRtl ? "الحرارة (°C)" : "Temperature"}</label>
                  <input
                    type="number"
                    step="0.1"
                    value={tempInput}
                    onChange={(e) => setTempInput(e.target.value)}
                    className="bg-slate-50 border border-slate-300 p-2 rounded font-mono"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-bold text-slate-600">{isRtl ? "الرطوبة (%)" : "Humidity"}</label>
                  <input
                    type="number"
                    step="1"
                    value={humInput}
                    onChange={(e) => setHumInput(e.target.value)}
                    className="bg-slate-50 border border-slate-300 p-2 rounded font-mono"
                  />
                </div>
              </div>

              {sensors.find((s) => s.id === selectedSensorId)?.type === SensorType.DUAL_PURPOSE_ENVIRONMENTAL_NODE && (
                <div className="flex flex-col gap-1">
                  <label className="font-bold text-slate-600">{isRtl ? "سعة امتلاء الحاوية (%)" : "Waste Container Fill Level (%)"}</label>
                  <input
                    type="number"
                    value={fillInput}
                    onChange={(e) => setFillInput(e.target.value)}
                    className="bg-slate-50 border border-slate-300 p-2 rounded font-mono"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1">
                  <label className="font-bold text-slate-600">{isRtl ? "البطارية (%)" : "Battery"}</label>
                  <input
                    type="number"
                    value={batteryInput}
                    onChange={(e) => setBatteryInput(e.target.value)}
                    className="bg-slate-50 border border-slate-300 p-2 rounded font-mono"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-bold text-slate-600">{isRtl ? "قوة الإشارة (%)" : "Signal"}</label>
                  <input
                    type="number"
                    value={signalInput}
                    onChange={(e) => setSignalInput(e.target.value)}
                    className="bg-slate-50 border border-slate-300 p-2 rounded font-mono"
                  />
                </div>
              </div>

              <button
                id="submit-ingest-btn"
                type="submit"
                disabled={loadingIngest}
                className="w-full flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 rounded transition text-xs"
              >
                <Play className="w-3.5 h-3.5" />
                {loadingIngest ? (isRtl ? "جاري الإرسال والمعالجة..." : "Processing...") : (isRtl ? "حقن قراءة استشعار فورية" : "Ingest Telemetry Reading")}
              </button>
            </form>

            {/* Ingestion Response Display */}
            {ingestionResult && (
              <div
                className={`p-2 rounded text-[10px] leading-relaxed font-mono ${
                  ingestionResult.success ? "bg-green-50 border border-green-200 text-green-800" : "bg-red-50 border border-red-200 text-red-800"
                }`}
              >
                <p><strong>STATUS CODE:</strong> {ingestionResult.status}</p>
                <pre className="mt-1 whitespace-pre-wrap">{JSON.stringify(ingestionResult.data, null, 2)}</pre>
              </div>
            )}
          </div>

          {/* Sensory Placement Optimizer (Reuse Existing Infrastructure) */}
          <div className="bg-white p-3 rounded border border-slate-300 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <div>
                <h3 className="font-bold text-slate-900 text-xs">{isRtl ? "محسن ومخطط مواقع الاستشعار" : "Sensory Placement Optimizer"}</h3>
                <p className="text-[10px] text-slate-500">{isRtl ? "البحث أولاً عن بنى بلدية قائمة لإعادة الاستخدام وترقيتها" : "First prioritizing reuse & upgrade of existing assets over new installs"}</p>
              </div>
              <span className="bg-emerald-100 text-emerald-800 text-[8px] font-bold px-1.5 py-0.5 rounded border border-emerald-200 font-mono">AI SIMULATION</span>
            </div>

            <button
              id="optimize-placement-btn"
              onClick={handleOptimizePlacement}
              disabled={loadingOptimizer}
              className="w-full flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold py-2 rounded text-xs transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              {loadingOptimizer ? (isRtl ? "تحليل البنى التحتية المتوفرة..." : "Analyzing Municipal Assets...") : (isRtl ? "توليد توصيات ترقية الحاويات القائمة" : "Analyze Gaps & Optimize Placement")}
            </button>

            {optimizerOutput && (
              <div className="p-2.5 bg-emerald-50/50 border border-emerald-200 rounded space-y-1.5 text-xs">
                <p className="font-bold text-emerald-900">✓ {isRtl ? "التوصية المعتمدة لترقية البنية التحتية:" : "Recommended Infrastructure Upgrade:"}</p>
                <p><strong>{isRtl ? "الموقع المقترح:" : "Location:"}</strong> {optimizerOutput.location}</p>
                <p><strong>{isRtl ? "البنية البلدية المستغلة:" : "Asset to Reuse:"}</strong> {optimizerOutput.asset_name} ({isRtl ? "ترقية لحاوية ذكية قائمة" : "Smart Bin Upgrade"})</p>
                <p><strong>{isRtl ? "تحسن مستوى ثقة البيانات:" : "Expected Data Confidence:"}</strong> <span className="text-emerald-700 font-bold font-mono">{optimizerOutput.confidence_improvement}</span></p>
                <p><strong>{isRtl ? "البؤر المعالجة:" : "Addressed Hotspots:"}</strong> {optimizerOutput.hotspots_affected.join(", ")}</p>
                <p><strong>{isRtl ? "الوفر المالي التقديري:" : "Estimated Cost Saving:"}</strong> <span className="text-emerald-700 font-extrabold">{optimizerOutput.cost_saving}</span></p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
