import React from "react";
import {
  Sliders,
  DollarSign,
  TrendingUp,
  Droplet,
  Users,
  Compass,
  CheckCircle,
  PlusCircle,
  Sparkles,
  Award
} from "lucide-react";

interface SimulatorProps {
  lang: "ar" | "en";
  onAddProject: (proj: any) => void;
}

export default function Simulator({ lang, onAddProject }: SimulatorProps) {
  const isRtl = lang === "ar";

  // Simulator state variables
  const [budgetSlider, setBudgetSlider] = React.useState(2500000);
  const [treesInput, setTreesInput] = React.useState(500);
  const [shadeInput, setShadeInput] = React.useState(1200);
  const [coolPavementInput, setCoolPavementInput] = React.useState(3500);
  const [irrigationToggle, setIrrigationToggle] = React.useState(true);

  // Investment optimizer state
  const [optBudget, setOptBudget] = React.useState("5000000");
  const [optWater, setOptWater] = React.useState("4000000");
  const [optPriority, setOptPriority] = React.useState("balanced");
  const [loadingOpt, setLoadingOpt] = React.useState(false);
  const [optOutput, setOptOutput] = React.useState<any[] | null>(null);

  // Calculate single simulation metrics based on slider states
  const calcCooling = (treesInput * 0.005 + shadeInput * 0.001 + coolPavementInput * 0.0002).toFixed(1);
  const calcWater = (treesInput * 120 * (irrigationToggle ? 0.7 : 1.0)).toFixed(0);
  const calcBeneficiaries = (treesInput * 15 + shadeInput * 8).toFixed(0);
  const climateROI = ((parseFloat(calcCooling) * Number(calcBeneficiaries)) / (budgetSlider / 100000)).toFixed(1);

  const handleRunOptimizer = (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingOpt(true);
    setOptOutput(null);

    setTimeout(() => {
      // Create high-fidelity optimized allocations
      const budgetNum = Number(optBudget);
      const waterNum = Number(optWater);

      let allocations = [];
      if (optPriority === "balanced" || optPriority === "cooling") {
        allocations = [
          {
            name: "تظليل وتشجير حي برزان التاريخي",
            budget: budgetNum * 0.5,
            water: waterNum * 0.6,
            cooling: "4.2°C",
            beneficiaries: 18000,
            roi: "85.4",
            shadeSqm: 2500,
            intervention: "السدر البلدي والطلح النجدي مع ري ذكي وأرصفة باردة"
          },
          {
            name: "ممرات تظليل المشاة لمحيط الجامعة والمجمع الطبي",
            budget: budgetNum * 0.3,
            water: waterNum * 0.25,
            cooling: "3.5°C",
            beneficiaries: 12000,
            roi: "76.1",
            shadeSqm: 1800,
            intervention: "أشجار النيم والطلح مع هياكل تظليل قماشية مدمجة"
          },
          {
            name: "مشايات وواحات تبريد حي النقرة التجاري",
            budget: budgetNum * 0.2,
            water: waterNum * 0.15,
            cooling: "2.8°C",
            beneficiaries: 9500,
            roi: "69.8",
            shadeSqm: 1100,
            intervention: "مسطحات غطاء شجري مصغر وحصاد أمطار تجميلي"
          }
        ];
      } else {
        allocations = [
          {
            name: "مشروع ري ذكي وترشيد بؤرة برزان",
            budget: budgetNum * 0.4,
            water: waterNum * 0.3,
            cooling: "3.2°C",
            beneficiaries: 15000,
            roi: "91.2",
            shadeSqm: 1500,
            intervention: "السدر والطلح مع مجسات رطوبة تحت التربة"
          },
          {
            name: "تشجير واجهة وادي حائل البري",
            budget: budgetNum * 0.6,
            water: waterNum * 0.7,
            cooling: "4.8°C",
            beneficiaries: 22000,
            roi: "88.5",
            shadeSqm: 4000,
            intervention: "زراعة مكثفة للغاف الرمادي والطلح بمياه صرف معالجة"
          }
        ];
      }
      setOptOutput(allocations);
      setLoadingOpt(false);
    }, 1500);
  };

  const handleConvertProject = (opt: any) => {
    onAddProject({
      name: opt.name,
      code: `PRJ-AI-${Math.floor(1000 + Math.random() * 9000)}`,
      description: `مشروع مولد تلقائياً بواسطة محسن الاستثمار لتخفيض درجة الحرارة بمعدل ${opt.cooling} باستخدام ${opt.intervention}.`,
      district: opt.name.includes("برزان") ? "حي برزان" : opt.name.includes("النقرة") ? "حي النقرة" : "حي المطار والجامعة",
      budget: opt.budget,
      waterAllocation: opt.water,
      interventionType: opt.intervention,
    });
    alert(isRtl ? "تم اعتماد التوصية وتحويلها إلى مشروع قيد التخطيط والمراجعة!" : "Recommendation converted into planning project successfully!");
  };

  return (
    <div className={`space-y-2.5 ${isRtl ? "text-right" : "text-left"}`}>
      {/* Header */}
      <div className="bg-white p-3 rounded border border-slate-300 shadow-sm">
        <h1 className="text-lg font-bold text-slate-900 leading-tight">
          {isRtl ? "محاكي التدخلات ومحسن الاستثمار المناخي" : "Intervention Simulator & Climate ROI Optimizer"}
        </h1>
        <p className="text-slate-500 text-xs mt-0.5">
          {isRtl
            ? "محاكاة خيارات التظليل والتشجير وموازنتها مائياً ومالياً لتحقيق أعلى أثر مبرد لكل ريال مستثمر"
            : "Simulate tree canopies, shading structures and cool pavement to maximize thermal comfort and cooling ROI per SAR"}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5">
        {/* Left: Input Sliders */}
        <div className="lg:col-span-4 bg-white p-3 rounded border border-slate-300 shadow-sm space-y-3.5">
          <h3 className="font-bold text-slate-900 text-xs flex items-center gap-1.5 border-b border-slate-200 pb-2">
            <Sliders className="w-4 h-4 text-emerald-600" />
            {isRtl ? "مدخلات سيناريو المحاكاة" : "Simulation Scenario Inputs"}
          </h3>

          {/* Budget */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <label className="font-bold text-slate-600">{isRtl ? "الميزانية المخصصة (ريال)" : "Budget (SAR)"}</label>
              <span className="font-mono text-emerald-700 font-bold">{budgetSlider.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min="500000"
              max="10000000"
              step="100000"
              value={budgetSlider}
              onChange={(e) => setBudgetSlider(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
          </div>

          {/* Trees */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <label className="font-bold text-slate-600">{isRtl ? "عدد الأشجار المستهدفة" : "Target Trees Count"}</label>
              <span className="font-mono text-emerald-700 font-bold">{treesInput}</span>
            </div>
            <input
              type="range"
              min="50"
              max="2000"
              step="50"
              value={treesInput}
              onChange={(e) => setTreesInput(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
          </div>

          {/* Shade */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <label className="font-bold text-slate-600">{isRtl ? "مساحة هياكل التظليل (م²)" : "Shading Structures (m²)"}</label>
              <span className="font-mono text-emerald-700 font-bold">{shadeInput}</span>
            </div>
            <input
              type="range"
              min="0"
              max="5000"
              step="100"
              value={shadeInput}
              onChange={(e) => setShadeInput(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
          </div>

          {/* Cool pavement */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <label className="font-bold text-slate-600">{isRtl ? "طلاء الأسفلت البارد العاكس (م²)" : "Cool Pavement (m²)"}</label>
              <span className="font-mono text-emerald-700 font-bold">{coolPavementInput}</span>
            </div>
            <input
              type="range"
              min="0"
              max="10000"
              step="500"
              value={coolPavementInput}
              onChange={(e) => setCoolPavementInput(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
          </div>

          {/* Smart Irrigation Toggle */}
          <div className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-300 rounded text-xs">
            <span className="font-bold text-slate-700">{isRtl ? "استخدام أنظمة الري الذكي الموفرة" : "Use water-efficient smart irrigation"}</span>
            <input
              type="checkbox"
              checked={irrigationToggle}
              onChange={(e) => setIrrigationToggle(e.target.checked)}
              className="w-4 h-4 accent-emerald-600 cursor-pointer"
            />
          </div>
        </div>

        {/* Right: Dynamic Simulations Output SCENARIOS */}
        <div className="lg:col-span-8 bg-slate-900 text-white p-3.5 rounded flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
              <h3 className="text-sm font-bold text-emerald-400 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                {isRtl ? "محاكاة سيناريوهات الأثر والموازنة المائية" : "Impact & Water Balance Simulation Scenarios"}
              </h3>
              <span className="bg-emerald-950 text-emerald-400 text-[8px] font-extrabold px-1.5 py-0.5 rounded border border-emerald-900 font-mono uppercase">AI MODEL OUTPUT</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {/* Scenario A: Nature First */}
              <div className="p-3 bg-slate-800 border border-slate-700 rounded relative overflow-hidden">
                <span className="absolute right-2 top-0 text-emerald-950/40 text-4xl font-black">A</span>
                <h4 className="font-extrabold text-emerald-400 text-xs">{isRtl ? "طبيعي بالكامل (Nature First)" : "Nature First"}</h4>
                <div className="mt-3 space-y-1 text-[11px] text-slate-300">
                  <p><strong>{isRtl ? "التبريد المتوقع:" : "Expected Cooling:"}</strong> {calcCooling}°C</p>
                  <p><strong>{isRtl ? "المياه السنوية:" : "Annual Water:"}</strong> {calcWater} L</p>
                  <p><strong>{isRtl ? "المستفيدين:" : "Beneficiaries:"}</strong> {calcBeneficiaries}</p>
                  <p><strong>{isRtl ? "عائد الأثر المناخي:" : "Climate ROI:"}</strong> <span className="text-emerald-400 font-bold">{climateROI}</span></p>
                </div>
              </div>

              {/* Scenario B: Fast Cooling */}
              <div className="p-3 bg-slate-800 border border-slate-700 rounded relative overflow-hidden">
                <span className="absolute right-2 top-0 text-sky-950/40 text-4xl font-black">B</span>
                <h4 className="font-extrabold text-emerald-400 text-xs">{isRtl ? "تبريد سريع عاجل (Fast Cooling)" : "Fast Cooling"}</h4>
                <div className="mt-3 space-y-1 text-[11px] text-slate-300">
                  <p><strong>{isRtl ? "التبريد المتوقع:" : "Expected Cooling:"}</strong> {(parseFloat(calcCooling) * 0.9).toFixed(1)}°C</p>
                  <p><strong>{isRtl ? "المياه السنوية:" : "Annual Water:"}</strong> 0 L</p>
                  <p><strong>{isRtl ? "المستفيدين:" : "Beneficiaries:"}</strong> {(Number(calcBeneficiaries) * 1.2).toFixed(0)}</p>
                  <p><strong>{isRtl ? "عائد الأثر المناخي:" : "Climate ROI:"}</strong> <span className="text-emerald-400 font-bold">{(Number(climateROI) * 1.1).toFixed(1)}</span></p>
                </div>
              </div>

              {/* Scenario C: Balanced */}
              <div className="p-3 bg-slate-800 border border-slate-700 rounded relative overflow-hidden ring-1 ring-emerald-500">
                <span className="absolute right-2 top-0 text-emerald-950/40 text-4xl font-black">C</span>
                <h4 className="font-extrabold text-emerald-400 text-xs">{isRtl ? "متوازن ومستدام (Balanced)" : "Balanced & Sustainable"}</h4>
                <div className="mt-3 space-y-1 text-[11px] text-slate-300">
                  <p><strong>{isRtl ? "التبريد المتوقع:" : "Expected Cooling:"}</strong> {(parseFloat(calcCooling) * 1.1).toFixed(1)}°C</p>
                  <p><strong>{isRtl ? "المياه السنوية:" : "Annual Water:"}</strong> {(Number(calcWater) * 0.85).toFixed(0)} L</p>
                  <p><strong>{isRtl ? "المستفيدين:" : "Beneficiaries:"}</strong> {calcBeneficiaries}</p>
                  <p><strong>{isRtl ? "عائد الأثر المناخي:" : "Climate ROI:"}</strong> <span className="text-emerald-400 font-extrabold">{(Number(climateROI) * 1.3).toFixed(1)}</span></p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-950 p-2.5 rounded border border-slate-800 text-[9px] text-slate-400 mt-3 leading-relaxed font-mono">
            {isRtl
              ? "★ تنويه هام: مخرجات محاكاة سيناريوهات التبريد والميزانية المائية تهدف لمساندة القرار والتحليل الفني ولا تغني عن المراجعة والاعتماد الهندسي."
              : "★ Notice: Simulation cooling metrics and water calculations serve to support decision planning and do not substitute human engineer verification."}
          </div>
        </div>
      </div>

      {/* Climate Investment Optimizer Form (GovTech/FinTech AI decision block) */}
      <div className="bg-white p-3 rounded border border-slate-300 shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <div>
            <h3 className="font-bold text-slate-900 text-xs">{isRtl ? "محسن الاستثمار والموازنات الخضراء" : "FinTech Climate Investment Optimizer"}</h3>
            <p className="text-[10px] text-slate-500 mt-0.5">{isRtl ? "توليد وتوزيع الميزانية والمياه على البؤر الحرارية الأعلى خطورة" : "Optimally allocate budget and water across high priority thermal hotspots"}</p>
          </div>
          <span className="bg-emerald-100 text-emerald-800 text-[8px] font-bold px-1.5 py-0.5 rounded border border-emerald-200 font-mono">AI SIMULATION</span>
        </div>

        <form onSubmit={handleRunOptimizer} className="grid grid-cols-1 md:grid-cols-4 gap-2.5 items-end text-xs">
          <div className="flex flex-col gap-1">
            <label className="font-bold text-slate-600">{isRtl ? "الميزانية المتوفرة بالريال" : "Available Budget (SAR)"}</label>
            <input
              type="number"
              value={optBudget}
              onChange={(e) => setOptBudget(e.target.value)}
              className="bg-slate-50 border border-slate-300 p-2 rounded font-mono focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-bold text-slate-600">{isRtl ? "المياه السنوية المتاحة (لتر)" : "Available Water (Liters)"}</label>
            <input
              type="number"
              value={optWater}
              onChange={(e) => setOptWater(e.target.value)}
              className="bg-slate-50 border border-slate-300 p-2 rounded font-mono focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-bold text-slate-600">{isRtl ? "أولوية الأثر المطلوبة" : "Desired Priority Focus"}</label>
            <select
              value={optPriority}
              onChange={(e) => setOptPriority(e.target.value)}
              className="bg-slate-50 border border-slate-300 p-2 rounded focus:outline-none focus:border-emerald-500"
            >
              <option value="balanced">{isRtl ? "متوازن ومستدام" : "Balanced Impact"}</option>
              <option value="cooling">{isRtl ? "أعلى تخفيض حرارة" : "Maximize Cooling"}</option>
              <option value="water">{isRtl ? "أعلى كفاءة ري مائي" : "Water Conservation"}</option>
            </select>
          </div>

          <button
            id="run-optimizer-btn"
            type="submit"
            disabled={loadingOpt}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 px-4 rounded transition text-center flex items-center justify-center gap-1.5 text-xs cursor-pointer h-[34px]"
          >
            <Sparkles className="w-4 h-4 text-emerald-300 animate-pulse" />
            {loadingOpt ? (isRtl ? "جاري تحسين المحفظة..." : "Optimizing...") : (isRtl ? "توليد خطة التوزيع المثلى" : "Optimize Allocations")}
          </button>
        </form>

        {/* Optimizer Output Result table and conversion to project */}
        {optOutput && (
          <div className="pt-3 border-t border-slate-200 space-y-3">
            <h4 className="font-extrabold text-xs text-slate-800">{isRtl ? "خطة التوزيع المثلى الموصى بها بالذكاء الاصطناعي:" : "AI Recommended Optimal Allocation Plan:"}</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400">
                    <th className="py-1.5">{isRtl ? "الموقع المستهدف" : "Target Location"}</th>
                    <th className="py-1.5">{isRtl ? "الميزانية الموزعة" : "Allocated Budget"}</th>
                    <th className="py-1.5">{isRtl ? "مخزون ري مخصص" : "Allocated Water"}</th>
                    <th className="py-1.5">{isRtl ? "التبريد المتوقع" : "Expected Cooling"}</th>
                    <th className="py-1.5">{isRtl ? "المستفيدين" : "Beneficiaries"}</th>
                    <th className="py-1.5">{isRtl ? "عائد الأثر المناخي" : "Climate ROI"}</th>
                    <th className="py-1.5 text-center">{isRtl ? "الإجراء" : "Action"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700 font-medium">
                  {optOutput.map((opt, i) => (
                    <tr key={i} className="hover:bg-slate-50">
                      <td className="py-2.5 font-bold text-slate-800">{opt.name}</td>
                      <td className="py-2.5 font-mono">SAR {opt.budget.toLocaleString()}</td>
                      <td className="py-2.5 font-mono">{opt.water.toLocaleString()} L</td>
                      <td className="py-2.5 font-extrabold text-emerald-700">{opt.cooling}</td>
                      <td className="py-2.5">{opt.beneficiaries.toLocaleString()}</td>
                      <td className="py-2.5 text-emerald-600 font-bold">{opt.roi}</td>
                      <td className="py-2.5 text-center">
                        <button
                          id={`convert-opt-btn-${i}`}
                          onClick={() => handleConvertProject(opt)}
                          className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded border border-emerald-200 text-[10px] font-bold transition flex items-center gap-1 mx-auto cursor-pointer"
                        >
                          <PlusCircle className="w-3.5 h-3.5" />
                          {isRtl ? "اعتماد كالمشروع" : "Convert to Project"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
