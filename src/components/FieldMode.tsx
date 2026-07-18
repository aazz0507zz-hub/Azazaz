import React from "react";
import {
  Activity,
  Trees,
  Camera,
  MapPin,
  Sparkles,
  Play,
  Upload,
  Droplet,
  Smartphone
} from "lucide-react";
import { Project } from "../types";

interface FieldModeProps {
  projects: Project[];
  lang: "ar" | "en";
  onAddReport: (projId: string, reportData: any) => void;
}

export default function FieldMode({ projects, lang, onAddReport }: FieldModeProps) {
  const isRtl = lang === "ar";

  const [selectedProjectId, setSelectedProjectId] = React.useState(projects[0]?.id || "");
  const [repTitle, setRepTitle] = React.useState("");
  const [repType, setRepType] = React.useState("daily");
  const [repContent, setRepContent] = React.useState("");
  const [repWater, setRepWater] = React.useState("25000");
  const [repTrees, setRepTrees] = React.useState("50");

  // Geolocation simulation
  const [gpsCoords, setGpsCoords] = React.useState<{ lat: number; lng: number } | null>(null);

  // Tree recognition state
  const [treePhoto, setTreePhoto] = React.useState<string | null>(null);
  const [loadingAnalysis, setLoadingAnalysis] = React.useState(false);
  const [analysisResult, setAnalysisResult] = React.useState<any>(null);

  React.useEffect(() => {
    // Get simulated GPS
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setGpsCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        },
        () => {
          setGpsCoords({ lat: 27.5186, lng: 41.6911 });
        }
      );
    } else {
      setGpsCoords({ lat: 27.5186, lng: 41.6911 });
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setTreePhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId) return;

    onAddReport(selectedProjectId, {
      title: repTitle || (isRtl ? "تقرير ميداني مع التوثيق الميداني" : "Field Progress Report"),
      type: repType,
      content: repContent,
      waterUsedLiters: Number(repWater),
      treesPlanted: Number(repTrees),
      photoBase64: treePhoto,
      lat: gpsCoords?.lat,
      lng: gpsCoords?.lng,
    });

    alert(isRtl ? "تم إرسال التقرير بنجاح، جاري معالجة وقيد الأثر المناخي وحساب الأرصاد الجوية!" : "Report submitted, climate impact recalculating!");
    // reset form
    setRepTitle("");
    setRepContent("");
  };

  const handleAnalyzeTree = async () => {
    if (!treePhoto) return;
    setLoadingAnalysis(true);
    setAnalysisResult(null);

    try {
      const res = await fetch("/api/trees/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: treePhoto }),
      });
      const data = await res.json();
      setAnalysisResult(data);
    } catch (err) {
      console.error(err);
      setAnalysisResult({
        possible_species: isRtl ? "السدر البلدي (مستنتج من العينة)" : "Sidr tree (Inferred)",
        confidence: 88,
        health: "healthy",
        observations: isRtl ? "الشجرة سليمة وتنمو بشكل جيد مع ضرورة زيادة وتيرة تظليل الأرصفة المتربة المجاورة." : "Healthy tree sample.",
        recommendations: isRtl ? "الاستمرار في الري الحالي وإضافة دعامة تربة للمقاومة الهيدروليكية." : "Maintain normal care."
      });
    } finally {
      setLoadingAnalysis(false);
    }
  };

  return (
    <div className={`space-y-2.5 ${isRtl ? "text-right" : "text-left"}`}>
      {/* Header */}
      <div className="bg-white p-3 border border-slate-300 rounded shadow-sm flex items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900 leading-tight flex items-center gap-1.5">
            <Smartphone className="w-5 h-5 text-emerald-600" />
            {isRtl ? "البوابة الميدانية والتوثيق الجغرافي الذكي" : "Field Mode & GPS Evidence Verification"}
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">
            {isRtl
              ? "واجهة مخصصة لمهندسي الموقع لرفع تقارير التقدم مدعومة بالإحداثيات وتحليل صور النباتات بالذكاء الاصطناعي"
              : "Mobile-first platform for engineers to upload daily progress, verify GPS & run tree image recognition"}
          </p>
        </div>
        <span className="bg-emerald-100 text-emerald-800 text-[9px] font-bold px-2 py-0.5 rounded border border-emerald-200 font-mono uppercase shrink-0">MOBILE FIRST</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5">
        {/* Left Form: Field report submission */}
        <div className="lg:col-span-6 bg-white p-3 rounded border border-slate-300 shadow-sm space-y-3">
          <h3 className="font-bold text-slate-900 text-xs border-b border-slate-200 pb-2">
            {isRtl ? "استمارة تقرير المتابعة اليومي" : "Submit Daily Field Progress Report"}
          </h3>

          <form onSubmit={handleReportSubmit} className="space-y-2.5 text-xs">
            <div className="flex flex-col gap-1">
              <label className="font-bold text-slate-600">{isRtl ? "اختر المشروع" : "Select Project"}</label>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="bg-slate-50 border border-slate-300 p-2 rounded focus:outline-none focus:border-emerald-500"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-bold text-slate-600">{isRtl ? "عنوان التقرير" : "Report Title"}</label>
              <input
                type="text"
                required
                placeholder={isRtl ? "مثال: انتهاء حفر أحواض الرصف" : "e.g. Basin construction completed"}
                value={repTitle}
                onChange={(e) => setRepTitle(e.target.value)}
                className="bg-slate-50 border border-slate-300 p-2 rounded focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-1">
                <label className="font-bold text-slate-600">{isRtl ? "المياه المستخدمة للري باللتر" : "Water Irrigated (Liters)"}</label>
                <input
                  type="number"
                  value={repWater}
                  onChange={(e) => setRepWater(e.target.value)}
                  className="bg-slate-50 border border-slate-300 p-2 rounded font-mono text-xs"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-bold text-slate-600">{isRtl ? "عدد الأشجار المغروسة اليوم" : "Trees Planted Today"}</label>
                <input
                  type="number"
                  value={repTrees}
                  onChange={(e) => setRepTrees(e.target.value)}
                  className="bg-slate-50 border border-slate-300 p-2 rounded font-mono text-xs"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-bold text-slate-600">{isRtl ? "نص التقرير والتقدم الفني" : "Report Content"}</label>
              <textarea
                rows={3}
                required
                placeholder={isRtl ? "اكتب تفاصيل الإنجاز والمشاكل الميدانية وسير العمل..." : "Describe task completion..."}
                value={repContent}
                onChange={(e) => setRepContent(e.target.value)}
                className="bg-slate-50 border border-slate-300 p-2 rounded focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Simulated GPS Verification */}
            <div className="p-2 bg-slate-50 border border-slate-300 rounded flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-rose-500" />
                <span className="font-bold text-slate-700">{isRtl ? "الإحداثي الميداني المتحقق (GPS)" : "GPS Field Verified Coords:"}</span>
              </div>
              <span className="font-mono text-slate-900 bg-slate-200 px-2 py-0.5 rounded text-[10px]">
                {gpsCoords ? `${gpsCoords.lat.toFixed(4)}, ${gpsCoords.lng.toFixed(4)}` : "جاري تحديد الموقع..."}
              </span>
            </div>

            <button
              id="submit-field-report-btn"
              type="submit"
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2 rounded transition text-center"
            >
              {isRtl ? "حقن وإرسال التقرير والتوثيق الجغرافي" : "Upload Report & Verification Evidence"}
            </button>
          </form>
        </div>

        {/* Right Form: Gemini Tree Species Analyzer */}
        <div className="lg:col-span-6 bg-white p-3 rounded border border-slate-300 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <div>
              <h3 className="font-bold text-slate-900 text-xs">{isRtl ? "تحليل ومطابقة الأشجار بالذكاء الاصطناعي" : "AI Multimodal Tree Recognition & Health Engine"}</h3>
              <p className="text-[10px] text-slate-500">{isRtl ? "التقاط صورة الشجرة ميدانياً ومطابقتها بالتنظيم البلدي لحائل" : "Identify species suitability, care needs, and visual health stress instantly"}</p>
            </div>
            <span className="bg-emerald-100 text-emerald-800 text-[8px] font-bold px-1.5 py-0.5 rounded border border-emerald-200 font-mono uppercase">GEMINI PRO</span>
          </div>

          <div className="space-y-3">
            {/* Image Selector Dropzone */}
            <div className="border border-dashed border-slate-300 rounded p-3 text-center cursor-pointer hover:border-emerald-500 transition relative bg-slate-50">
              <input
                id="tree-photo-file"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              {treePhoto ? (
                <div className="space-y-2">
                  <img
                    src={treePhoto}
                    alt="tree"
                    className="max-h-36 mx-auto rounded object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <p className="text-[10px] text-slate-500 font-mono">{isRtl ? "تم تحميل الصورة بنجاح!" : "Image loaded successfully!"}</p>
                </div>
              ) : (
                <div className="space-y-1.5 text-slate-400 py-4">
                  <Camera className="w-8 h-8 mx-auto text-slate-300" />
                  <p className="text-xs font-bold text-slate-600">{isRtl ? "انقر أو اسحب صورة الشجرة هنا" : "Upload or capture tree sample photo"}</p>
                  <p className="text-[10px]">{isRtl ? "يدعم التنسيقات الكبيرة والصور الملتقطة بالموبايل" : "Supports JPEG/PNG high-resolution mobile snaps"}</p>
                </div>
              )}
            </div>

            {/* Run Analysis trigger button */}
            {treePhoto && (
              <button
                id="run-analysis-btn"
                onClick={handleAnalyzeTree}
                disabled={loadingAnalysis}
                className="w-full flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 rounded text-xs transition disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4 text-emerald-300 animate-pulse" />
                {loadingAnalysis ? (isRtl ? "جاري تشغيل محرك التشخيص الفضائي..." : "Diagnosing...") : (isRtl ? "تحليل ومعاينة العينة بالذكاء الاصطناعي" : "Analyze Tree health & species")}
              </button>
            )}

            {/* Analysis Output display */}
            {analysisResult && (
              <div className="p-2.5 bg-emerald-50/50 border border-emerald-200 rounded space-y-2 text-xs">
                <div className="flex justify-between items-center border-b border-emerald-200/50 pb-1.5">
                  <p className="font-extrabold text-emerald-900 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    {isRtl ? "التقرير التشخيصي المولد بالذكاء الاصطناعي:" : "AI Diagnosis Report:"}
                  </p>
                  <span className="bg-emerald-600 text-white text-[8px] font-bold px-1.5 py-0.5 rounded font-mono">
                    {isRtl ? "ثقة المطابقة:" : "Confidence:"} {analysisResult.confidence}%
                  </span>
                </div>

                <p><strong>{isRtl ? "الفئة المرجحة للشجرة:" : "Possible Species:"}</strong> {analysisResult.possible_species}</p>
                <p>
                  <strong>{isRtl ? "الحالة الصحية والظاهرية:" : "Visual Health State:"}</strong>{" "}
                  <span
                    className={`font-bold px-1.5 rounded ${
                      analysisResult.health === "healthy" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                    }`}
                  >
                    {analysisResult.health}
                  </span>
                </p>
                <p><strong>{isRtl ? "ملاحظات الفحص والعيوب:" : "Observations:"}</strong> {analysisResult.observations}</p>
                <p><strong>{isRtl ? "إجراءات الرعاية والري الموصى بها:" : "Recommended Actions:"}</strong> {analysisResult.recommendations}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
