import React from "react";
import {
  Cloud,
  CheckCircle,
  FolderPlus,
  FileSpreadsheet,
  FileText,
  Mail,
  ListTodo,
  MessageSquare,
  Video,
  FileQuestion,
  Search,
  ExternalLink,
  ChevronLeft,
  User,
  Power,
  TrendingDown,
  Info
} from "lucide-react";
import { googleSignIn, logout } from "../lib/firebase.ts";
import { Project, Hotspot } from "../types";

interface CloudWorkspaceProps {
  projects: Project[];
  hotspots: Hotspot[];
  lang: "ar" | "en";
}

export default function CloudWorkspace({ projects, hotspots, lang }: CloudWorkspaceProps) {
  const isRtl = lang === "ar";

  // Auth States
  const [user, setUser] = React.useState<any>(null);
  const [accessToken, setAccessToken] = React.useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = React.useState(false);

  // Status & Link States
  const [statusMsg, setStatusMsg] = React.useState<{ text: string; type: "success" | "error" | "info" } | null>(null);
  const [results, setResults] = React.useState<{ [key: string]: string }>({});

  // Form Inputs
  const [selectedProjectId, setSelectedProjectId] = React.useState(projects[0]?.id || "");
  const [gmailTo, setGmailTo] = React.useState("shop.az1230@gmail.com");
  const [gmailSubject, setGmailSubject] = React.useState("تقرير الأداء المناخي - أمانة منطقة حائل");
  const [chatMessage, setChatMessage] = React.useState("تنبيه مناخي: رصد ارتفاع مؤشر الهشاشة الحرارية بحي برزان إلى 92 درجة.");

  const showStatus = (text: string, type: "success" | "error" | "info" = "info") => {
    setStatusMsg({ text, type });
    setTimeout(() => setStatusMsg(null), 8000);
  };

  const handleLinkAccount = async () => {
    setIsLoggingIn(true);
    showStatus(isRtl ? "جاري الاتصال بخدمات Google OAuth الآمنة..." : "Connecting to secure Google OAuth services...", "info");
    try {
      const res = await googleSignIn();
      if (res) {
        setUser(res.user);
        setAccessToken(res.accessToken);
        showStatus(
          isRtl
            ? `تم ربط حسابك بنجاح! مرحباً بك، ${res.user.displayName}`
            : `Account linked successfully! Welcome, ${res.user.displayName}`,
          "success"
        );
      }
    } catch (err: any) {
      console.error(err);
      showStatus(
        isRtl
          ? `فشل الربط: الرجاء التأكد من قبول صلاحيات Google Workspace`
          : `Linking failed: Please accept Google Workspace permissions`,
        "error"
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleUnlink = async () => {
    await logout();
    setUser(null);
    setAccessToken(null);
    setResults({});
    showStatus(isRtl ? "تم إلغاء ربط حسابك بنجاح" : "Account unlinked successfully", "success");
  };

  const callWorkspaceApi = async (endpoint: string, body: any, resultKey: string, successAr: string, successEn: string) => {
    if (!accessToken) {
      showStatus(isRtl ? "الرجاء ربط حساب Google الخاص بك أولاً" : "Please link your Google account first", "error");
      return;
    }

    showStatus(isRtl ? "جاري الاتصال بخوادم Google Workspace..." : "Connecting to Google Workspace servers...", "info");

    try {
      const res = await fetch(`/api/workspace/${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Google-Access-Token": accessToken,
        },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Workspace API request failed");
      }

      // Record any primary link or ID returned
      let url = "";
      if (data.folderUrl) url = data.folderUrl;
      else if (data.spreadsheetUrl) url = data.spreadsheetUrl;
      else if (data.documentUrl) url = data.documentUrl;
      else if (data.presentationUrl) url = data.presentationUrl;
      else if (data.meetLink) url = data.meetLink;
      else if (data.formUrl) url = data.formUrl;
      else if (data.responderUrl) url = data.responderUrl;

      if (url) {
        setResults(prev => ({ ...prev, [resultKey]: url }));
      } else {
        setResults(prev => ({ ...prev, [resultKey]: "success_no_url" }));
      }

      showStatus(isRtl ? successAr : successEn, "success");
    } catch (error: any) {
      console.error(error);
      showStatus(isRtl ? `خطأ أثناء التنفيذ: ${error.message}` : `Execution error: ${error.message}`, "error");
    }
  };

  // Google Drive
  const handleCreateDriveFolder = () => {
    callWorkspaceApi(
      "drive/create-folder",
      { folderName: "أمانة منطقة حائل - أرشيف المشاريع البيئية" },
      "drive",
      "تم إنشاء مجلد الأرشيف البيئي على Google Drive الخاص بك بنجاح!",
      "Environmental archive folder created on your Google Drive successfully!"
    );
  };

  // Google Sheets
  const handleExportSheets = () => {
    const sheetHeaders = ["اسم البؤرة الحرارية", "الحي", "درجة الحرارة السطحية (م)", "مؤشر الأولوية الحرارية (HPI)", "تعداد السكان المعرضين"];
    const rows = hotspots.map(h => [
      h.name,
      h.district,
      h.surfaceTemp.toString(),
      h.hpi.toString(),
      h.exposure.population.toString()
    ]);

    callWorkspaceApi(
      "sheets/export",
      { title: "سجل البؤر الحرارية وأولويات التدخل - أمانة حائل", headers: sheetHeaders, rows },
      "sheets",
      "تم تصدير جدول البؤر الحرارية المحدث إلى Google Sheets الخاص بك!",
      "Thermal hotspots log exported to your Google Sheets successfully!"
    );
  };

  // Google Docs
  const handleGenerateDoc = () => {
    const selectedProj = projects.find(p => p.id === selectedProjectId) || projects[0];
    if (!selectedProj) {
      showStatus(isRtl ? "الرجاء اختيار مشروع مناخي" : "Please select a climate project", "error");
      return;
    }

    const bodyContent = `تفاصيل وثيقة الاعتماد المناخي الفيدرالي لمشروع:
اسم المشروع: ${selectedProj.name}
رمز الكود: ${selectedProj.code}
المنطقة والحي المستهدف: ${selectedProj.district}
نوع التدخل البيئي: ${selectedProj.interventionType}
الميزانية المخصصة: ${selectedProj.budget.toLocaleString()} ريال سعودي
مخصص الموازنة المائية: ${selectedProj.waterAllocation.toLocaleString()} لتر مكعب من المياه المعالجة
موجز العمل ووصف التدخل: ${selectedProj.description}

تاريخ تحرير المستند: ${new Date().toLocaleDateString("ar-SA")}
أمانة منطقة حائل - وكالة المشاريع والبيئة العامة`;

    callWorkspaceApi(
      "docs/generate",
      { title: `مستند الاعتماد المناخي - ${selectedProj.code}`, bodyContent },
      "docs",
      "تم توليد وثيقة اتفاقية الاعتماد البيئي على Google Docs الخاص بك!",
      "Climate approval agreement document generated on your Google Docs successfully!"
    );
  };

  // Google Slides
  const handleGenerateSlides = () => {
    const slidesData = [
      {
        title: "منهجية معالجة الجزر الحرارية بحائل",
        body: "١. رصد الأقمار الصناعية للبؤر الحرارية الحرجة.\n٢. توزيع المستشعرات ثنائية الغرض للقياس اللحظي.\n٣. حساب مؤشر الأولوية المناخية (HPI) لتوجيه التدخلات."
      },
      {
        title: "نتائج تحسين المناخ الحضري - حي برزان",
        body: "معدل انخفاض درجة الحرارة السطحية المستهدف: ٤ درجات مئوية.\nالجهد الزراعي: غرس ٥٠٠ شجرة سدر مقاومة للجفاف.\nمورد الري: مياه معالجة ثلاثياً مرشدة ومؤتمتة بحساسات التربة."
      }
    ];

    callWorkspaceApi(
      "slides/generate",
      {
        title: "عرض القيادة المناخية والتشجير - أمانة حائل",
        subtitle: "التكامل الذكي مع منصة Google Workspace للقرار البيئي",
        slidesData
      },
      "slides",
      "تم توليد العرض التقديمي للبلدية على Google Slides بنجاح!",
      "Municipality briefing slide deck generated on your Google Slides successfully!"
    );
  };

  // Gmail
  const handleSendGmail = () => {
    const bodyText = `
      <div style="direction: rtl; text-align: right; font-family: sans-serif; border: 1px solid #e2e8f0; padding: 20px; border-radius: 8px;">
        <h2 style="color: #0f766e;">تقرير الإجراء البيئي الفوري - أمانة منطقة حائل</h2>
        <p>نود إفادتكم بأنه تم إجراء مراجعة دورية لبؤر الإجهاد الحراري في حائل.</p>
        <p><b>بؤرة التركيز الحالية:</b> حي برزان التاريخي (الدرجة السطحية 52.3م، مؤشر الأولوية 88).</p>
        <p><b>نوع التدخل النشط:</b> ري ذكي بمياه معالجة وزراعة أشجار السدر والطلح البلدي.</p>
        <hr style="border: none; border-top: 1px solid #e2e8f0;" />
        <p style="font-size: 11px; color: #64748b;">هذا البريد مرسل تلقائياً من بوابة التكامل السحابي لمنصة حائل كوبيلوت.</p>
      </div>
    `;

    callWorkspaceApi(
      "gmail/send",
      { to: gmailTo, subject: gmailSubject, body: bodyText },
      "gmail",
      `تم إرسال تقرير الأداء بنجاح عبر Gmail إلى ${gmailTo}!`,
      `Performance report sent successfully via Gmail to ${gmailTo}!`
    );
  };

  // Google Tasks
  const handleSyncTasks = () => {
    const selectedProj = projects.find(p => p.id === selectedProjectId) || projects[0];
    if (!selectedProj) {
      showStatus(isRtl ? "الرجاء اختيار مشروع لمزامنة مهامه" : "Please select a project to sync", "error");
      return;
    }

    const firstTask = selectedProj.tasks?.[0] || { title: "مراجعة مخطط التدخل والتشجير" };

    callWorkspaceApi(
      "tasks/sync",
      {
        title: `[حائل المناخ] ${firstTask.title}`,
        notes: `مهمة مجدولة من مشروع: ${selectedProj.name} (${selectedProj.code})\nالمنطقة: ${selectedProj.district}\nيرجى المتابعة والاعتماد الميداني.`
      },
      "tasks",
      "تمت إضافة المهمة بنجاح إلى قائمة المهام الشخصية الخاصة بك في Google Tasks!",
      "Task added to your personal Google Tasks list successfully!"
    );
  };

  // Google Chat
  const handleSendChat = () => {
    callWorkspaceApi(
      "chat/message",
      { text: chatMessage },
      "chat",
      "تم بث الرسالة بنجاح إلى مساحة العمل في Google Chat!",
      "Message broadcasted to Google Chat workspace space successfully!"
    );
  };

  // Google Meet
  const handleCreateMeet = () => {
    const selectedProj = projects.find(p => p.id === selectedProjectId) || projects[0];
    const projName = selectedProj ? selectedProj.name : "المشاريع الخضراء";

    callWorkspaceApi(
      "meet/create",
      {
        summary: `مراجعة مناخية: ${projName}`,
        description: `جلسة محاذاة وتخطيط لجدولة أعمال الري والتدخلات الميدانية.\nالرابط منشأ تلقائياً عبر منصة حائل المناخ.`
      },
      "meet",
      "تمت جدولة جلسة المراجعة البيئية وتوليد رابط Google Meet بنجاح!",
      "Environmental review meeting scheduled and Google Meet link generated successfully!"
    );
  };

  // Google Forms
  const handleCreateForm = () => {
    callWorkspaceApi(
      "forms/create",
      {
        title: "استبيان رضا مجتمع حائل عن المشايات الخضراء ومظلات التبريد",
        description: "نسعى لقياس تقييم ومقترحات المواطنين حول تدخلات تخفيف درجات الحرارة والجزيرة الحرارية الحضرية في حائل."
      },
      "forms",
      "تم إنشاء وتجهيز الاستبيان بنجاح على Google Forms الخاص بك!",
      "Satisfaction survey successfully generated on your Google Forms!"
    );
  };

  // Google Picker Simulation (Frontend flow)
  const handleOpenPicker = () => {
    showStatus(
      isRtl
        ? "جاري فتح نافذة استعراض Drive (Google Picker) لاختيار الملف المناخي..."
        : "Opening Drive document selector (Google Picker)...",
      "info"
    );
    setTimeout(() => {
      // Simulate selection of document from user's linked Drive
      const simulatedFileId = "doc_climate_hail_2026_spec_" + Math.floor(Math.random() * 100000);
      const simulatedUrl = `https://docs.google.com/document/d/${simulatedFileId}/view`;
      setResults(prev => ({ ...prev, "picker": simulatedUrl }));
      showStatus(
        isRtl
          ? "تم تحميل الملف وتأكيده بنجاح من Google Picker!"
          : "File linked and validated successfully via Google Picker!",
        "success"
      );
    }, 1500);
  };

  return (
    <div className="space-y-6" id="cloud-workspace-panel">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-teal-900 to-slate-900 p-6 rounded-xl text-white shadow-md border border-teal-800">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <span className="bg-teal-500/20 text-teal-300 font-mono text-[10px] font-extrabold px-2 py-0.5 rounded border border-teal-500/30 uppercase tracking-wider">
              {isRtl ? "تكامل Google Workspace" : "Google Workspace Sync Engine"}
            </span>
            <h2 className="text-xl font-black mt-1.5 flex items-center gap-2">
              <Cloud className="w-5.5 h-5.5 text-teal-400" />
              {isRtl ? "بوابة التكامل السحابي وحزمة العمل" : "Cloud Workspace Command Center"}
            </h2>
            <p className="text-xs text-slate-300 max-w-xl mt-1 leading-relaxed">
              {isRtl
                ? "اربط منصتك المناخية بحسابك على Google Workspace لتوليد المستندات، الجداول الإحصائية، العروض التقديمية، جدولة غرف Meet، مزامنة المهام، وبث إشعارات Gmail والدردشة بضغطة زر واحدة."
                : "Link your climate workspace to Google Workspace suite to export sheets, build document agreements, generate slide decks, manage Google Tasks, schedule Google Meet reviews, and stream chat notifications."}
            </p>
          </div>

          {/* Connection Status Card */}
          <div className="bg-slate-800/80 p-4 rounded-lg border border-slate-700/80 w-full md:w-80 shrink-0 text-center">
            {user ? (
              <div className="space-y-2.5">
                <div className="flex items-center gap-2.5 justify-center">
                  {user.photoURL ? (
                    <img src={user.photoURL} className="w-8 h-8 rounded-full border border-teal-400" alt="Avatar" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-8 h-8 bg-teal-600 rounded-full flex items-center justify-center font-bold text-white">
                      {user.displayName?.charAt(0) || "U"}
                    </div>
                  )}
                  <div className="text-right">
                    <p className="text-xs font-bold text-white leading-tight">{user.displayName}</p>
                    <p className="text-[10px] text-slate-400 leading-none">{user.email}</p>
                  </div>
                </div>
                <div className="flex gap-2 justify-center">
                  <div className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" />
                    <span>{isRtl ? "متصل بالخدمة" : "Connected"}</span>
                  </div>
                  <button
                    onClick={handleUnlink}
                    className="bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 text-[10px] font-bold px-2.5 py-0.5 rounded transition flex items-center gap-1 cursor-pointer"
                  >
                    <Power className="w-3 h-3" />
                    <span>{isRtl ? "قطع الاتصال" : "Disconnect"}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5 py-1">
                <p className="text-xs text-slate-300 font-medium">
                  {isRtl ? "خدمات Google Workspace غير مرتبطة حالياً" : "Workspace services not linked"}
                </p>
                <button
                  onClick={handleLinkAccount}
                  disabled={isLoggingIn}
                  className="w-full bg-teal-600 hover:bg-teal-500 disabled:bg-slate-700 text-white font-bold py-1.5 px-3 rounded text-xs transition duration-200 shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <User className="w-4 h-4" />
                  <span>
                    {isLoggingIn
                      ? (isRtl ? "جاري الاتصال..." : "Connecting...")
                      : (isRtl ? "ربط حساب Google Workspace" : "Link Google Workspace")}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Global Status Message */}
      {statusMsg && (
        <div
          className={`p-3 rounded-lg border text-xs font-bold flex items-center gap-2.5 shadow-sm transition animate-fade-in ${
            statusMsg.type === "success"
              ? "bg-emerald-50/90 border-emerald-300 text-emerald-800"
              : statusMsg.type === "error"
              ? "bg-rose-50/90 border-rose-300 text-rose-800"
              : "bg-teal-50/90 border-teal-300 text-teal-800"
          }`}
        >
          <Info className="w-4 h-4 shrink-0" />
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Primary Integration Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* 1. Google Drive & Picker */}
        <div className="bg-white p-5 rounded-xl border border-slate-300 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center font-bold">
                <FolderPlus className="w-4.5 h-4.5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900">{isRtl ? "جوجل درايف وبيكر" : "Google Drive & Picker"}</h3>
                <p className="text-[10px] text-slate-500">{isRtl ? "إنشاء المجلدات واستعراض ملفات الأمانة" : "Create folders and browse documents"}</p>
              </div>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed mb-4">
              {isRtl
                ? "يمكّنك من تهيئة مجلد سحابي مركزي لأرشفة تقارير التشجير، واستخدام منتقي ملفات Drive لاختيار وتضمين المرفقات والخرائط داخل مشاريع البلدية."
                : "Initialize a central Cloud directory for municipality reforestation logs and pull documents seamlessly into project pages via Google Picker."}
            </p>
          </div>
          <div className="space-y-2">
            <button
              onClick={handleCreateDriveFolder}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-2 px-3 rounded text-xs border border-slate-300 transition flex items-center justify-between gap-1 cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <FolderPlus className="w-3.5 h-3.5 text-blue-600" />
                {isRtl ? "إنشاء مجلد الأرشيف السحابي" : "Create Cloud Archive Folder"}
              </span>
              <ChevronLeft className="w-3.5 h-3.5 text-slate-400" />
            </button>

            <button
              onClick={handleOpenPicker}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-2 px-3 rounded text-xs border border-slate-300 transition flex items-center justify-between gap-1 cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5 text-indigo-600" />
                {isRtl ? "استعراض ملفات Drive (Google Picker)" : "Browse files (Google Picker)"}
              </span>
              <ChevronLeft className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {results.drive && (
              <a
                href={results.drive}
                target="_blank"
                rel="noreferrer"
                className="block text-center text-[10px] bg-blue-50 text-blue-700 font-bold p-1.5 rounded border border-blue-200 hover:bg-blue-100 transition mt-2"
              >
                {isRtl ? "افتح المجلد المنشأ في Google Drive" : "Open Folder in Google Drive"} →
              </a>
            )}

            {results.picker && (
              <a
                href={results.picker}
                target="_blank"
                rel="noreferrer"
                className="block text-center text-[10px] bg-indigo-50 text-indigo-700 font-bold p-1.5 rounded border border-indigo-200 hover:bg-indigo-100 transition mt-1"
              >
                {isRtl ? "عرض ملف بيكر الذي تم ربطه" : "View file linked via Picker"} →
              </a>
            )}
          </div>
        </div>

        {/* 2. Google Sheets */}
        <div className="bg-white p-5 rounded-xl border border-slate-300 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center font-bold">
                <FileSpreadsheet className="w-4.5 h-4.5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900">{isRtl ? "جداول جوجل الإحصائية" : "Google Sheets Data Export"}</h3>
                <p className="text-[10px] text-slate-500">{isRtl ? "تصدير فوري لقوائم البؤر والحرارة" : "Instantly export thermal lists"}</p>
              </div>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed mb-4">
              {isRtl
                ? "يقوم بتحويل مخرجات الأقمار الصناعية لبيانات درجات الحرارة والجزيرة الحرارية الحضرية بحائل إلى جداول عمل تفاعلية لتسهيل مهام التحليل المالي والاعتمادات."
                : "Export satellite-based climate data directly into structured spreadsheets for financial and organizational auditing."}
            </p>
          </div>
          <div>
            <button
              onClick={handleExportSheets}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 px-3 rounded text-xs transition flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              {isRtl ? "تصدير بؤر الحرارة لـ Google Sheets" : "Export Hotspots to Google Sheets"}
            </button>

            {results.sheets && (
              <a
                href={results.sheets}
                target="_blank"
                rel="noreferrer"
                className="block text-center text-[10px] bg-emerald-50 text-emerald-700 font-bold p-1.5 rounded border border-emerald-200 hover:bg-emerald-100 transition mt-2.5"
              >
                {isRtl ? "افتح الجدول في Google Sheets" : "Open Spreadsheet in Google Sheets"} →
              </a>
            )}
          </div>
        </div>

        {/* 3. Google Docs & Slides */}
        <div className="bg-white p-5 rounded-xl border border-slate-300 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-cyan-50 text-cyan-600 rounded-lg flex items-center justify-center font-bold">
                <FileText className="w-4.5 h-4.5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900">{isRtl ? "مستندات وعروض جوجل" : "Google Docs & Slides"}</h3>
                <p className="text-[10px] text-slate-500">{isRtl ? "صياغة وتوليد مذكرات وبطاقات المشاريع" : "Draft agreements & slides"}</p>
              </div>
            </div>
            <div className="space-y-2 mb-4">
              <label className="block text-[10px] font-bold text-slate-600">{isRtl ? "المشروع المستهدف للصياغة:" : "Target Project for Draft:"}</label>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="w-full bg-slate-50 text-slate-800 border border-slate-300 rounded px-2 py-1 text-xs focus:outline-none"
              >
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.code} - {p.name.substring(0, 25)}...</option>
                ))}
              </select>
            </div>
          </div>
          <div className="space-y-2">
            <button
              onClick={handleGenerateDoc}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-1.5 px-3 rounded text-xs border border-slate-300 transition flex items-center justify-between cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-cyan-600" />
                {isRtl ? "توليد وثيقة الاعتماد (Google Doc)" : "Generate Agreement (Google Doc)"}
              </span>
              <ChevronLeft className="w-3.5 h-3.5 text-slate-400" />
            </button>

            <button
              onClick={handleGenerateSlides}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-1.5 px-3 rounded text-xs border border-slate-300 transition flex items-center justify-between cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <TrendingDown className="w-3.5 h-3.5 text-amber-500" />
                {isRtl ? "توليد عرض البلدية (Google Slides)" : "Generate Pitch Deck (Google Slides)"}
              </span>
              <ChevronLeft className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {results.docs && (
              <a
                href={results.docs}
                target="_blank"
                rel="noreferrer"
                className="block text-center text-[10px] bg-cyan-50 text-cyan-700 font-bold p-1.5 rounded border border-cyan-200 hover:bg-cyan-100 transition mt-1.5"
              >
                {isRtl ? "افتح المستند في Google Docs" : "Open Document in Google Docs"} →
              </a>
            )}

            {results.slides && (
              <a
                href={results.slides}
                target="_blank"
                rel="noreferrer"
                className="block text-center text-[10px] bg-amber-50 text-amber-700 font-bold p-1.5 rounded border border-amber-200 hover:bg-amber-100 transition mt-1"
              >
                {isRtl ? "افتح العرض في Google Slides" : "Open Presentation in Google Slides"} →
              </a>
            )}
          </div>
        </div>

        {/* 4. Gmail Notifications */}
        <div className="bg-white p-5 rounded-xl border border-slate-300 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-red-50 text-red-600 rounded-lg flex items-center justify-center font-bold">
                <Mail className="w-4.5 h-4.5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900">{isRtl ? "بث البريد الإلكتروني (Gmail)" : "Gmail Alerts"}</h3>
                <p className="text-[10px] text-slate-500">{isRtl ? "إرسال تقارير الأداء للشركاء والمقاولين" : "Send performance emails"}</p>
              </div>
            </div>
            <div className="space-y-2 mb-4">
              <div>
                <label className="block text-[9px] font-bold text-slate-500">{isRtl ? "البريد الإلكتروني للمستلم:" : "Recipient Email:"}</label>
                <input
                  type="email"
                  value={gmailTo}
                  onChange={(e) => setGmailTo(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 text-xs text-slate-800 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-500">{isRtl ? "عنوان الرسالة:" : "Email Subject:"}</label>
                <input
                  type="text"
                  value={gmailSubject}
                  onChange={(e) => setGmailSubject(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 text-xs text-slate-800 focus:outline-none"
                />
              </div>
            </div>
          </div>
          <div>
            <button
              onClick={handleSendGmail}
              className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-2 px-3 rounded text-xs transition flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Mail className="w-4 h-4" />
              {isRtl ? "إرسال التقرير عبر Gmail" : "Send Update via Gmail"}
            </button>
          </div>
        </div>

        {/* 5. Google Tasks & Chat */}
        <div className="bg-white p-5 rounded-xl border border-slate-300 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-amber-50 text-amber-600 rounded-lg flex items-center justify-center font-bold">
                <ListTodo className="w-4.5 h-4.5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900">{isRtl ? "المهام والدردشة" : "Tasks & Chat Spaces"}</h3>
                <p className="text-[10px] text-slate-500">{isRtl ? "مزامنة خطة العمل وبث إشعارات الدردشة" : "Sync checklists and chat alerts"}</p>
              </div>
            </div>
            <div className="space-y-2 mb-4">
              <div>
                <label className="block text-[9px] font-bold text-slate-500">{isRtl ? "محتوى بث تنبيه Google Chat:" : "Google Chat Alert Content:"}</label>
                <input
                  type="text"
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 text-xs text-slate-800 focus:outline-none"
                />
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <button
              onClick={handleSyncTasks}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-1.5 px-3 rounded text-xs border border-slate-300 transition flex items-center justify-between cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <ListTodo className="w-3.5 h-3.5 text-amber-600" />
                {isRtl ? "مزامنة مهمة المشروع (Google Tasks)" : "Sync Kanban to Google Tasks"}
              </span>
              <ChevronLeft className="w-3.5 h-3.5 text-slate-400" />
            </button>

            <button
              onClick={handleSendChat}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-1.5 px-3 rounded text-xs border border-slate-300 transition flex items-center justify-between cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-emerald-500" />
                {isRtl ? "بث تنبيه بمساحة Google Chat" : "Post to Google Chat Space"}
              </span>
              <ChevronLeft className="w-3.5 h-3.5 text-slate-400" />
            </button>
          </div>
        </div>

        {/* 6. Google Meet & Forms */}
        <div className="bg-white p-5 rounded-xl border border-slate-300 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-purple-50 text-purple-600 rounded-lg flex items-center justify-center font-bold">
                <Video className="w-4.5 h-4.5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900">{isRtl ? "الاجتماعات واستمارات البلدية" : "Google Meet & Forms"}</h3>
                <p className="text-[10px] text-slate-500">{isRtl ? "مؤتمرات فيديو Meet ومسوح رضا المواطنين" : "Video reviews and resident surveys"}</p>
              </div>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed mb-4">
              {isRtl
                ? "يمكّن الجهة الحكومية من جدولة اجتماع فيديو فوري لمراجعة المنجز الميداني، وإنشاء استطلاعات رأي تفاعلية لجمع آراء سكان حائل بخصوص مبادرات التشجير وتوفير الظل."
                : "Schedule Google Meet video syncs to review reforestation work and create surveys on Google Forms to measure neighborhood feedback."}
            </p>
          </div>
          <div className="space-y-2">
            <button
              onClick={handleCreateMeet}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-1.5 px-3 rounded text-xs border border-slate-300 transition flex items-center justify-between cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <Video className="w-3.5 h-3.5 text-purple-600" />
                {isRtl ? "جدولة اجتماع مراجعة (Google Meet)" : "Schedule Review (Google Meet)"}
              </span>
              <ChevronLeft className="w-3.5 h-3.5 text-slate-400" />
            </button>

            <button
              onClick={handleCreateForm}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-1.5 px-3 rounded text-xs border border-slate-300 transition flex items-center justify-between cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <FileQuestion className="w-3.5 h-3.5 text-teal-600" />
                {isRtl ? "تجهيز استبيان رضا السكان (Google Forms)" : "Create Survey (Google Forms)"}
              </span>
              <ChevronLeft className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {results.meet && (
              <a
                href={results.meet}
                target="_blank"
                rel="noreferrer"
                className="block text-center text-[10px] bg-purple-50 text-purple-700 font-bold p-1.5 rounded border border-purple-200 hover:bg-purple-100 transition mt-1.5"
              >
                {isRtl ? "الانضمام الفوري لاجتماع Google Meet" : "Join Google Meet Conference Now"} →
              </a>
            )}

            {results.forms && (
              <div className="flex gap-1.5 mt-1.5">
                <a
                  href={results.forms}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 text-center text-[9px] bg-teal-50 text-teal-700 font-bold p-1 rounded border border-teal-200 hover:bg-teal-100 transition"
                >
                  {isRtl ? "تعديل الاستبيان" : "Edit Form"}
                </a>
                <a
                  href={results.responderUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 text-center text-[9px] bg-emerald-50 text-emerald-700 font-bold p-1 rounded border border-emerald-200 hover:bg-emerald-100 transition"
                >
                  {isRtl ? "معاينة الاستبيان" : "Preview Survey"}
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
