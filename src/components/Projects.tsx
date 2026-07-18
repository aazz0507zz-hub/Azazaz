import React from "react";
import {
  FileText,
  Clock,
  Briefcase,
  Users,
  CheckCircle,
  PlusCircle,
  ChevronRight,
  AlertTriangle,
  MapPin,
  Kanban,
  FileCheck,
  Send
} from "lucide-react";
import { Project, ProjectStatus, User } from "../types";

interface ProjectsProps {
  projects: Project[];
  lang: "ar" | "en";
  currentUser: User | null;
  onAddProject: (proj: any) => void;
  onUpdateProject: (id: string, updates: any) => void;
}

export default function Projects({
  projects,
  lang,
  currentUser,
  onAddProject,
  onUpdateProject
}: ProjectsProps) {
  const isRtl = lang === "ar";

  // Filter projects if contractor admin
  const isContractor = currentUser?.role === "contractor_admin";
  const displayedProjects = isContractor
    ? projects.filter((p) => p.contractorId === currentUser.organizationId)
    : projects;

  // Active view states: "list" | "detail" | "kanban" | "create"
  const [viewMode, setViewMode] = React.useState<"list" | "detail" | "kanban" | "create">("list");
  const [selectedProjectId, setSelectedProjectId] = React.useState<string | null>(projects[0]?.id || null);
  const [activeDetailTab, setActiveDetailTab] = React.useState<"overview" | "tasks" | "finances" | "reports" | "requests">("overview");

  // Create Project form state
  const [newProjName, setNewProjName] = React.useState("");
  const [newProjCode, setNewProjCode] = React.useState("PRJ-" + Math.floor(1000 + Math.random() * 9000));
  const [newProjDesc, setNewProjDesc] = React.useState("");
  const [newProjDistrict, setNewProjDistrict] = React.useState("حي برزان");
  const [newProjBudget, setNewProjBudget] = React.useState("1200000");
  const [newProjWater, setNewProjWater] = React.useState("1500000");
  const [newProjIntervention, setNewProjIntervention] = React.useState("أرصفة باردة وتشجير السدر مع أنظمة ري بمياه معالجة ثلاثية");

  // Contractor submit actions
  const [quoteAmount, setQuoteAmount] = React.useState("");
  const [quoteDetails, setQuoteDetails] = React.useState("");

  const selectedProject = projects.find((p) => p.id === selectedProjectId);

  const handleCreateProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjName) return;

    onAddProject({
      name: newProjName,
      code: newProjCode,
      description: newProjDesc,
      district: newProjDistrict,
      budget: Number(newProjBudget),
      waterAllocation: Number(newProjWater),
      interventionType: newProjIntervention,
    });

    setViewMode("list");
    // clear form
    setNewProjName("");
    setNewProjDesc("");
  };

  const handleUpdateStatus = (projId: string, newStatus: ProjectStatus) => {
    onUpdateProject(projId, { status: newStatus });
  };

  const handleAddTask = (projId: string) => {
    if (!selectedProject) return;
    const taskTitle = prompt(isRtl ? "اكتب اسم المهمة الجديدة:" : "Enter task name:");
    if (taskTitle) {
      const updatedTasks = [
        ...selectedProject.tasks,
        { id: `task-${Date.now()}`, title: taskTitle, status: "todo" as const }
      ];
      onUpdateProject(projId, { tasks: updatedTasks });
    }
  };

  const handleToggleTaskStatus = (projId: string, taskId: string) => {
    if (!selectedProject) return;
    const updatedTasks = selectedProject.tasks.map((t) => {
      if (t.id === taskId) {
        const nextStatus = t.status === "todo" ? "in_progress" : t.status === "in_progress" ? "done" : "todo";
        return { ...t, status: nextStatus as any };
      }
      return t;
    });
    onUpdateProject(projId, { tasks: updatedTasks });
  };

  const handleSubmitQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !quoteAmount) return;

    try {
      const res = await fetch(`/api/projects/${selectedProject.id}/quotes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: quoteAmount, details: quoteDetails }),
      });
      if (res.ok) {
        alert(isRtl ? "تم إرسال المقترح وعرض السعر بنجاح!" : "Proposal quote sent successfully!");
        setQuoteAmount("");
        setQuoteDetails("");
        onUpdateProject(selectedProject.id, {}); // reload
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className={`space-y-2.5 ${isRtl ? "text-right" : "text-left"}`}>
      {/* Header */}
      <div className="bg-white p-3 rounded border border-slate-300 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900 leading-tight">
            {isRtl ? "إدارة المشاريع والتنفيذ الميداني" : "Projects & Operations Management"}
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">
            {isRtl
              ? "متابعة تدرج المشاريع التشغيلية بدءاً من التحديد الأولي وصولاً للتحقق الميداني وقياس الأثر"
              : "Monitor project status transitions, assignments, contractor task execution & verification"}
          </p>
        </div>

        {/* View Mode Selectors */}
        <div className="flex gap-1.5 flex-wrap">
          <button
            onClick={() => setViewMode("list")}
            className={`px-3 py-1.5 text-xs font-bold rounded border transition ${
              viewMode === "list" || viewMode === "detail"
                ? "bg-emerald-600 text-white border-emerald-700"
                : "bg-slate-100 text-slate-600 border-slate-300 hover:bg-slate-200"
            }`}
          >
            {isRtl ? "قائمة المشاريع" : "Project List"}
          </button>
          <button
            onClick={() => setViewMode("kanban")}
            className={`px-3 py-1.5 text-xs font-bold rounded border transition ${
              viewMode === "kanban" ? "bg-emerald-600 text-white border-emerald-700" : "bg-slate-100 text-slate-600 border-slate-300 hover:bg-slate-200"
            }`}
          >
            {isRtl ? "سير العمليات (Kanban)" : "Operations Kanban"}
          </button>
          {!isContractor && (
            <button
              onClick={() => setViewMode("create")}
              className="px-3 py-1.5 text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 rounded border border-slate-950 transition flex items-center gap-1"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              {isRtl ? "إسناد مشروع جديد" : "Create Project"}
            </button>
          )}
        </div>
      </div>

      {/* Contractor isolation notice */}
      {isContractor && (
        <div className="bg-amber-50 border border-amber-300 text-amber-800 p-2.5 rounded text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            {isRtl
              ? "★ تنبيه أمن الحساب: تظهر لك فقط المشاريع المسندة لشركتك بشكل آمن (شركة الشمال للمقاولات)."
              : "★ Security Notice: You can strictly view only projects assigned to your organization (Al-Shamal Contractors)."}
          </span>
        </div>
      )}

      {/* VIEW: CREATE PROJECT */}
      {viewMode === "create" && (
        <div className="bg-white p-3 rounded border border-slate-300 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2">{isRtl ? "استمارة إسناد وتخطيط مشروع مناخي" : "Plan & Assign New Climate Project"}</h3>
          <form onSubmit={handleCreateProjectSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
            <div className="flex flex-col gap-1">
              <label className="font-bold text-slate-600">{isRtl ? "اسم المشروع" : "Project Name"}</label>
              <input
                type="text"
                required
                placeholder={isRtl ? "مثال: مشروع تظليل مواقف جامعة حائل" : "e.g. University parking shading project"}
                value={newProjName}
                onChange={(e) => setNewProjName(e.target.value)}
                className="bg-slate-50 border border-slate-300 p-2 rounded focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-bold text-slate-600">{isRtl ? "رمز المشروع (كود)" : "Project Code"}</label>
              <input
                type="text"
                required
                value={newProjCode}
                onChange={(e) => setNewProjCode(e.target.value)}
                className="bg-slate-50 border border-slate-300 p-2 rounded font-mono focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-bold text-slate-600">{isRtl ? "الحي / المنطقة" : "District"}</label>
              <select
                value={newProjDistrict}
                onChange={(e) => setNewProjDistrict(e.target.value)}
                className="bg-slate-50 border border-slate-300 p-2 rounded focus:outline-none focus:border-emerald-500"
              >
                <option value="حي برزان">{isRtl ? "حي برزان" : "Barzan"}</option>
                <option value="حي النقرة">{isRtl ? "حي النقرة" : "Al-Noqra"}</option>
                <option value="حي المطار والجامعة">{isRtl ? "حي المطار والجامعة" : "Airport & University"}</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-bold text-slate-600">{isRtl ? "الميزانية المخصصة (ريال)" : "Allocated Budget"}</label>
              <input
                type="number"
                value={newProjBudget}
                onChange={(e) => setNewProjBudget(e.target.value)}
                className="bg-slate-50 border border-slate-300 p-2 rounded font-mono"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-bold text-slate-600">{isRtl ? "الحصة المائية السنوية ري (لتر)" : "Water Allocation (L)"}</label>
              <input
                type="number"
                value={newProjWater}
                onChange={(e) => setNewProjWater(e.target.value)}
                className="bg-slate-50 border border-slate-300 p-2 rounded font-mono"
              />
            </div>

            <div className="flex flex-col gap-1 md:col-span-2">
              <label className="font-bold text-slate-600">{isRtl ? "التدخل المقترح وحلول التبريد" : "Proposed Intervention"}</label>
              <input
                type="text"
                value={newProjIntervention}
                onChange={(e) => setNewProjIntervention(e.target.value)}
                className="bg-slate-50 border border-slate-300 p-2 rounded"
              />
            </div>

            <div className="flex flex-col gap-1 md:col-span-2">
              <label className="font-bold text-slate-600">{isRtl ? "وصف المشروع وخلفيته الفنية" : "Project Description"}</label>
              <textarea
                rows={3}
                placeholder={isRtl ? "أهداف المشروع والنتائج والحلول المتكاملة للتظليل والري..." : "Project target outcomes..."}
                value={newProjDesc}
                onChange={(e) => setNewProjDesc(e.target.value)}
                className="bg-slate-50 border border-slate-300 p-2 rounded"
              />
            </div>

            <button
              id="submit-project-btn"
              type="submit"
              className="w-full md:col-span-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 rounded transition mt-1 text-center"
            >
              {isRtl ? "إسناد واعتماد إطلاق المشروع" : "Assign & Approve Project Launch"}
            </button>
          </form>
        </div>
      )}

      {/* VIEW: PROJECT LIST */}
      {viewMode === "list" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {displayedProjects.map((p) => (
            <div
              key={p.id}
              onClick={() => {
                setSelectedProjectId(p.id);
                setViewMode("detail");
              }}
              className="bg-white rounded border border-slate-300 shadow-sm p-3 space-y-3 cursor-pointer hover:border-emerald-600 transition group"
            >
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-mono text-slate-400 font-semibold">{p.code}</span>
                <span className="bg-emerald-50 text-emerald-800 text-[9px] font-bold px-1.5 py-0.5 rounded border border-emerald-200 font-mono uppercase">
                  {p.status}
                </span>
              </div>

              <div>
                <h3 className="font-bold text-sm text-slate-800 group-hover:text-emerald-600 transition leading-tight">
                  {p.name}
                </h3>
                <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {p.district}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 text-[11px] text-slate-600">
                <div>
                  <span className="block text-slate-400 text-[10px]">{isRtl ? "الميزانية:" : "Budget:"}</span>
                  <strong className="font-bold text-slate-800 font-mono text-[10px]">SAR {p.budget.toLocaleString()}</strong>
                </div>
                <div>
                  <span className="block text-slate-400 text-[10px]">{isRtl ? "التقدم:" : "Tasks Done:"}</span>
                  <strong className="font-bold text-slate-800 text-[10px]">
                    {p.tasks.filter((t) => t.status === "done").length} / {p.tasks.length}
                  </strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* VIEW: KANBAN WORKFLOW */}
      {viewMode === "kanban" && (
        <div className="overflow-x-auto pb-2">
          <div className="flex gap-2.5 min-w-[1200px]">
            {Object.values(ProjectStatus).map((status) => {
              const columnProjects = displayedProjects.filter((p) => p.status === status);
              return (
                <div key={status} className="bg-slate-50 border border-slate-300 p-2.5 rounded w-72 shrink-0 space-y-2.5">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
                    <h4 className="font-bold text-xs text-slate-800">{isRtl ? status : status}</h4>
                    <span className="bg-slate-200 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono">
                      {columnProjects.length}
                    </span>
                  </div>

                  <div className="space-y-2 max-h-[450px] overflow-y-auto pr-1">
                    {columnProjects.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => {
                          setSelectedProjectId(p.id);
                          setViewMode("detail");
                        }}
                        className="p-2.5 bg-white border border-slate-300 rounded shadow-sm hover:border-emerald-600 cursor-pointer transition text-xs space-y-1.5"
                      >
                        <span className="text-[9px] font-mono text-slate-400 block">{p.code}</span>
                        <h5 className="font-bold text-slate-800 leading-snug">{p.name}</h5>
                        <p className="text-[10px] text-slate-500">{p.district}</p>

                        <div className="pt-2 border-t border-slate-200 flex justify-between items-center">
                          <span className="text-[10px] font-mono font-bold text-slate-800">SAR {p.budget.toLocaleString()}</span>
                          {currentUser && (currentUser.role === "platform_operator" || currentUser.role === "government_admin") && (
                            <select
                              onClick={(e) => e.stopPropagation()}
                              value={p.status}
                              onChange={(e) => handleUpdateStatus(p.id, e.target.value as ProjectStatus)}
                              className="text-[9px] bg-slate-50 border border-slate-300 p-0.5 rounded font-bold"
                            >
                              {Object.values(ProjectStatus).map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW: PROJECT DETAILS */}
      {viewMode === "detail" && selectedProject && (
        <div className="bg-white rounded border border-slate-300 shadow-sm p-3.5 space-y-3.5">
          {/* Header of details */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-200">
            <div>
              <button
                onClick={() => setViewMode("list")}
                className="text-xs font-bold text-emerald-600 hover:underline mb-1 block"
              >
                &larr; {isRtl ? "العودة لقائمة المشاريع" : "Back to Projects"}
              </button>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-bold text-slate-900 leading-tight">{selectedProject.name}</h2>
                <span className="bg-emerald-50 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-200 font-mono">
                  {selectedProject.status}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">{selectedProject.district} | Code: {selectedProject.code}</p>
            </div>

            {/* Quick Status transition picker */}
            {!isContractor && (
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-xs font-bold text-slate-500">{isRtl ? "نقل مرحلة العمل:" : "Transition status:"}</span>
                <select
                  value={selectedProject.status}
                  onChange={(e) => handleUpdateStatus(selectedProject.id, e.target.value as ProjectStatus)}
                  className="bg-slate-50 border border-slate-300 p-1.5 rounded text-xs font-bold focus:outline-none focus:border-emerald-500"
                >
                  {Object.values(ProjectStatus).map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Subtabs selectors */}
          <div className="flex border-b border-slate-200 pb-1.5 overflow-x-auto gap-4">
            {[
              { id: "overview", labelAr: "نظرة عامة", labelEn: "Overview" },
              { id: "tasks", labelAr: "قائمة المهام", labelEn: "Tasks" },
              { id: "finances", labelAr: "المالية والعروض", labelEn: "Quotes & Finances" },
              { id: "reports", labelAr: "التقارير الميدانية", labelEn: "Field Reports" }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveDetailTab(tab.id as any)}
                className={`text-xs font-bold pb-1.5 border-b-2 transition shrink-0 ${
                  activeDetailTab === tab.id ? "border-emerald-600 text-emerald-600" : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                {isRtl ? tab.labelAr : tab.labelEn}
              </button>
            ))}
          </div>

          {/* TAB: OVERVIEW */}
          {activeDetailTab === "overview" && (
            <div className="space-y-3.5 text-xs text-slate-700">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="space-y-2">
                  <p><strong>{isRtl ? "الوصف والمبررات الفنية:" : "Technical Rationale:"}</strong></p>
                  <p className="leading-relaxed bg-slate-50 p-2.5 rounded border border-slate-300">{selectedProject.description}</p>
                  <p><strong>{isRtl ? "حلول التدخل المعتمدة:" : "Approved Intervention:"}</strong> {selectedProject.interventionType}</p>
                </div>

                <div className="bg-slate-50 p-2.5 rounded border border-slate-300 space-y-2">
                  <h4 className="font-bold text-slate-950">{isRtl ? "موازنات وقيم الموارد والتحكم" : "Resource Allocation & Controls"}</h4>
                  <p><strong>{isRtl ? "الميزانية الكلية المعتمدة:" : "Approved Budget:"}</strong> SAR {selectedProject.budget.toLocaleString()}</p>
                  <p><strong>{isRtl ? "المخزون المائي السنوي للري:" : "Water Allocation:"}</strong> {selectedProject.waterAllocation.toLocaleString()} لتر مياه ثلاثية معالجة</p>
                  <p><strong>{isRtl ? "المنطقة المرجعية المقارنة (Control Zone):" : "Control Zone Reference:"}</strong> {selectedProject.controlZoneDistrict || "غير محدد"}</p>
                </div>
              </div>

              {/* Weather-Normalized Impact display */}
              {selectedProject.impact && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 rounded space-y-2">
                  <h4 className="font-bold text-emerald-900 flex items-center gap-1 text-xs">
                    <FileCheck className="w-4 h-4 text-emerald-600" />
                    {isRtl ? "تقرير قياس الأثر المناخي المعتمد ومصحح الطقس" : "Weather-Normalized Verified Cooling Impact Report"}
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    <div>
                      <span className="text-slate-500 block text-[10px]">{isRtl ? "التغير الخام المسجل:" : "Raw Temp Change:"}</span>
                      <strong className="text-slate-950 block mt-0.5 font-mono">{selectedProject.impact.rawChangeDegrees}°C</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">{isRtl ? "تأثير الطقس العام:" : "General Weather Effect:"}</span>
                      <strong className="text-slate-900 block mt-0.5 font-mono">-{selectedProject.impact.weatherEffectDegrees}°C</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">{isRtl ? "الأثر الحقيقي للتدخل:" : "Intervention Real Impact:"}</span>
                      <strong className="text-emerald-700 font-extrabold block mt-0.5 font-mono">-{selectedProject.impact.estimatedInterventionEffectDegrees}°C</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">{isRtl ? "نسبة ثقة الأثر:" : "Impact Confidence:"}</span>
                      <strong className="text-slate-900 block mt-0.5 font-mono">{selectedProject.impact.confidence}%</strong>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB: TASKS */}
          {activeDetailTab === "tasks" && (
            <div className="space-y-2.5">
              <div className="flex justify-between items-center border-b border-slate-200 pb-1.5">
                <h3 className="font-bold text-slate-900 text-xs">{isRtl ? "قائمة المهام الإنشائية الميدانية" : "Field Construction Tasks"}</h3>
                <button
                  id="add-task-btn"
                  onClick={() => handleAddTask(selectedProject.id)}
                  className="px-2.5 py-1 bg-slate-900 text-white font-bold rounded text-[10px] hover:bg-slate-800 transition"
                >
                  {isRtl ? "إضافة مهمة جديدة" : "Add Task"}
                </button>
              </div>

              <div className="space-y-1.5">
                {selectedProject.tasks.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => handleToggleTaskStatus(selectedProject.id, task.id)}
                    className="p-2 bg-slate-50 border border-slate-300 rounded flex items-center justify-between text-xs cursor-pointer hover:border-emerald-600 transition"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-4 h-4 rounded-full border flex items-center justify-center font-bold text-[8px] ${
                          task.status === "done" ? "bg-emerald-600 border-emerald-600 text-white" : "border-slate-300 text-transparent"
                        }`}
                      >
                        ✓
                      </span>
                      <span className={task.status === "done" ? "line-through text-slate-400" : "text-slate-800 font-medium text-[11px]"}>
                        {task.title}
                      </span>
                    </div>

                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded capitalize ${
                        task.status === "done"
                          ? "bg-green-100 text-green-700"
                          : task.status === "in_progress"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {task.status.replace("_", " ")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: FINANCES */}
          {activeDetailTab === "finances" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {/* Quotes List */}
              <div className="space-y-2.5">
                <h3 className="font-bold text-slate-900 text-xs border-b border-slate-200 pb-1.5">{isRtl ? "عروض المقاولين المعتمدة والمقترحة" : "Submitted Quotes"}</h3>
                <div className="space-y-1.5">
                  {selectedProject.quotes.map((quote) => (
                    <div key={quote.id} className="p-2 bg-slate-50 border border-slate-300 rounded text-xs flex justify-between items-center">
                      <div>
                        <p className="font-bold text-slate-800 font-mono">SAR {quote.amount.toLocaleString()}</p>
                        <p className="text-slate-500 text-[10px] mt-0.5">{quote.details}</p>
                      </div>
                      <span className="bg-green-100 text-green-700 font-bold px-2 py-0.5 rounded text-[9px] capitalize">
                        {quote.status}
                      </span>
                    </div>
                  ))}
                  {selectedProject.quotes.length === 0 && (
                    <p className="text-xs text-slate-400">{isRtl ? "لا توجد عروض أسعار مسجلة" : "No quotes submitted."}</p>
                  )}
                </div>
              </div>

              {/* Contractor Quote submission form */}
              {isContractor && (
                <div className="bg-slate-50 p-3 rounded border border-slate-300 space-y-2.5">
                  <h4 className="font-bold text-xs text-slate-900">{isRtl ? "تقديم مقترح تسعير وعرض فني جديد" : "Submit New Financial Quote"}</h4>
                  <form onSubmit={handleSubmitQuote} className="space-y-2 text-xs">
                    <div className="flex flex-col gap-1">
                      <label className="font-bold text-slate-600">{isRtl ? "القيمة المالية المطلوبة بالريال" : "Amount (SAR)"}</label>
                      <input
                        type="number"
                        required
                        value={quoteAmount}
                        onChange={(e) => setQuoteAmount(e.target.value)}
                        className="bg-white border border-slate-300 p-2 rounded font-mono"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="font-bold text-slate-600">{isRtl ? "تفاصيل التنفيذ الفني والمواصفات" : "Implementation Details"}</label>
                      <textarea
                        rows={3}
                        value={quoteDetails}
                        onChange={(e) => setQuoteDetails(e.target.value)}
                        className="bg-white border border-slate-300 p-2 rounded"
                      />
                    </div>
                    <button
                      id="submit-quote-btn"
                      type="submit"
                      className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-1.5 rounded transition text-center"
                    >
                      {isRtl ? "إرسال المقترح للامانة" : "Send Quote Proposal"}
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* TAB: REPORTS */}
          {activeDetailTab === "reports" && (
            <div className="space-y-3">
              <h3 className="font-bold text-slate-900 text-xs border-b border-slate-200 pb-1.5">{isRtl ? "تقارير التنفيذ والتقدم المعتمدة" : "Submitted Field Progress Reports"}</h3>
              <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                {selectedProject.reports.map((rep) => (
                  <div key={rep.id} className="p-3 bg-slate-50 border border-slate-300 rounded space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <h4 className="font-bold text-slate-800">{rep.title}</h4>
                      <span className="text-[10px] text-slate-400 font-mono">{rep.createdAt.split("T")[0]}</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{rep.content}</p>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[10px] text-slate-500 pt-1.5 border-t border-slate-200 font-mono">
                      <p>{isRtl ? "المياه المستخدمة:" : "Water Irrigated:"} <strong className="text-slate-800">{rep.waterUsedLiters.toLocaleString()} L</strong></p>
                      <p>{isRtl ? "الأشجار المغروسة:" : "Trees Planted:"} <strong className="text-slate-800">{rep.treesPlanted || 0}</strong></p>
                      {rep.gps ? (
                        <p className="col-span-2">{isRtl ? "الإثبات الجغرافي:" : "GPS Proof:"} <strong className="text-slate-800">{rep.gps.lat.toFixed(4)}, {rep.gps.lng.toFixed(4)}</strong></p>
                      ) : null}
                    </div>

                    {rep.photos && rep.photos.length > 0 && (
                      <div className="flex gap-1.5 mt-2">
                        {rep.photos.map((photo, pIdx) => (
                          <img
                            key={pIdx}
                            src={photo}
                            alt="field"
                            className="w-16 h-16 object-cover rounded border border-slate-300"
                            referrerPolicy="no-referrer"
                          />
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                {selectedProject.reports.length === 0 && (
                  <p className="text-xs text-slate-400">{isRtl ? "لا توجد تقارير تقدم ميدانية مسجلة حتى الآن." : "No reports uploaded yet."}</p>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
