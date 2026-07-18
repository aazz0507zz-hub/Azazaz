import React from "react";
import { Sparkles, Send, Bot, User as UserIcon, RefreshCw, Layers } from "lucide-react";

interface AIChatProps {
  lang: "ar" | "en";
}

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function AIChat({ lang }: AIChatProps) {
  const isRtl = lang === "ar";

  const [messages, setMessages] = React.useState<Message[]>([
    {
      role: "assistant",
      content: isRtl
        ? "مرحباً بك في منصة ذكاء القرار المناخي لحائل. أنا مساعدك الذكي لمساندة القرار. يمكنك الاستفسار عن كفاءة الري، موازنة الميزانيات، البؤر الحرارية النشطة، أو مراجعة عروض الأسعار."
        : "Welcome to Hail Climate Copilot. How can I assist you with urban thermal analysis, project optimization, or water allocations today?"
    }
  ]);
  const [input, setInput] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  const suggestedPrompts = isRtl
    ? [
        "ما هي أكثر البؤر الحرارية خطورة في حائل الآن؟",
        "كيف نحسن كفاءة المياه لسيناريوهات التشجير؟",
        "اقترح عليّ توزيع ميزانية بقيمة 4 مليون ريال."
      ]
    : [
        "Which thermal hotspots in Hail are the most critical?",
        "How can we optimize irrigation efficiency for Al-Barzan?",
        "Suggest budget allocation plan for 4M SAR."
      ];

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim()) return;

    if (!textToSend) setInput("");

    const newMsgs = [...messages, { role: "user" as const, content: text }];
    setMessages(newMsgs);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history: newMsgs.slice(0, -1) }),
      });
      const data = await res.json();
      setMessages([...newMsgs, { role: "assistant" as const, content: data.reply }]);
    } catch (err) {
      console.error(err);
      setMessages([
        ...newMsgs,
        {
          role: "assistant" as const,
          content: isRtl
            ? "عذراً، حدث خطأ أثناء الاتصال بـ Copilot AI. يرجى التحقق من مفتاح Gemini في الإعدادات."
            : "Apologies, couldn't establish secure connection to Copilot AI. Please verify the Gemini configuration."
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`space-y-2.5 ${isRtl ? "text-right" : "text-left"}`}>
      {/* Header */}
      <div className="bg-white p-3 border border-slate-300 rounded shadow-sm flex items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900 leading-tight flex items-center gap-1.5">
            <Bot className="w-5 h-5 text-emerald-600" />
            {isRtl ? "مستشار ذكاء القرار والسياسات المناخية" : "Climate Copilot AI Decision Support Advisor"}
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">
            {isRtl
              ? "مساعد محادثة متكامل مدعوم بالذكاء الاصطناعي لفهم وتحليل الفجوات البيئية واقتراح التدخلات"
              : "Ask questions, generate policy drafts, or query thermal and water efficiencies using server-side Gemini"}
          </p>
        </div>
        <span className="bg-emerald-100 text-emerald-800 text-[9px] font-bold px-2 py-0.5 rounded border border-emerald-200 font-mono uppercase shrink-0">COGNITIVE ASSISTANT</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5">
        {/* Chat window */}
        <div className="lg:col-span-8 bg-white rounded border border-slate-300 shadow-sm flex flex-col h-[520px] overflow-hidden">
          {/* Active Copilot header */}
          <div className="bg-slate-900 text-white p-3 flex justify-between items-center shrink-0">
            <div className="flex items-center gap-2">
              <Bot className="w-4 h-4 text-emerald-400" />
              <div className="text-left">
                <h4 className="font-bold text-xs">Hail Climate Copilot (Gemini-2.5-Flash)</h4>
                <p className="text-[9px] text-emerald-300">Active server-side context integration</p>
              </div>
            </div>
            <span className="bg-emerald-950 text-emerald-400 text-[9px] font-mono px-2 py-0.5 rounded font-semibold">ONLINE</span>
          </div>

          {/* Messages area */}
          <div className="flex-1 p-3 overflow-y-auto space-y-2.5 bg-slate-50">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex gap-2 max-w-[85%] ${m.role === "user" ? (isRtl ? "mr-auto flex-row-reverse" : "ml-auto flex-row-reverse") : ""}`}
              >
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-white font-bold text-xs ${
                    m.role === "user" ? "bg-emerald-600" : "bg-slate-900"
                  }`}
                >
                  {m.role === "user" ? <UserIcon className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                </div>

                <div
                  className={`p-2.5 rounded text-xs leading-relaxed border ${
                    m.role === "user"
                      ? "bg-emerald-600 text-white border-emerald-600"
                      : "bg-white text-slate-800 border-slate-300 shadow-sm"
                  }`}
                >
                  <p className="whitespace-pre-line">{m.content}</p>
                </div>
              </div>
            ))}

            {loading && (
              <div className={`flex gap-2 max-w-[85%] ${isRtl ? "" : "flex-row"}`}>
                <div className="w-7 h-7 rounded bg-slate-900 flex items-center justify-center text-white font-bold">
                  <Bot className="w-3.5 h-3.5 animate-spin text-emerald-300" />
                </div>
                <div className="p-2.5 bg-white border border-slate-300 rounded text-xs text-slate-400 shadow-sm animate-pulse">
                  {isRtl ? "جاري صياغة تقرير المساندة الذكي..." : "Consulting decision models..."}
                </div>
              </div>
            )}
          </div>

          {/* Prompt inputs */}
          <div className="p-3 bg-white border-t border-slate-300 space-y-2 shrink-0">
            {/* Suggestions */}
            <div className="flex flex-wrap gap-1.5">
              {suggestedPrompts.map((p, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(p)}
                  className="bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 text-[10px] px-2 py-1 rounded transition"
                >
                  {p}
                </button>
              ))}
            </div>

            <div className="relative">
              <input
                type="text"
                placeholder={isRtl ? "اسأل كوبيلوت عن البؤر، الميزانية، أو حلول الري..." : "Ask copilot anything..."}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                className={`w-full bg-slate-50 border border-slate-300 py-2 rounded text-xs focus:outline-none focus:border-emerald-500 ${
                  isRtl ? "pr-3 pl-10 text-right" : "pl-3 pr-10 text-left"
                }`}
              />
              <button
                id="send-chat-btn"
                onClick={() => handleSend()}
                className={`absolute top-1.5 p-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded transition ${
                  isRtl ? "left-1.5" : "right-1.5"
                }`}
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Help Box */}
        <div className="lg:col-span-4 bg-white p-3 rounded border border-slate-300 shadow-sm space-y-2.5">
          <h3 className="font-bold text-slate-900 text-xs border-b border-slate-200 pb-2">{isRtl ? "مواضيع مساندة القرار المتوفرة" : "Cognitive Decision Scope"}</h3>
          <ul className="space-y-2 text-[11px] text-slate-600">
            <li className="flex items-start gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5"></span>
              <p><strong>{isRtl ? "موازنات الميزانيات:" : "Budget Optimization:"}</strong> {isRtl ? "الاستفسار عن تخصيص الميزانيات وتقليل الهدر والموازنة." : "Query how to distribute funding over critical areas."}</p>
            </li>
            <li className="flex items-start gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5"></span>
              <p><strong>{isRtl ? "كفاءة الموازنات المائية:" : "Water Scarcity Balance:"}</strong> {isRtl ? "الموازنة المائية لضمان عدم استهلاك المياه الصالحة للشرب والاعتماد على مياه الري المعالجة." : "Ensuring protection of drinking water reserves."}</p>
            </li>
            <li className="flex items-start gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5"></span>
              <p><strong>{isRtl ? "التحليل الاستباقي للبؤر:" : "Predictive Spot Analysis:"}</strong> {isRtl ? "معرفة أسباب تفاقم الجزيرة الحرارية في أحياء مثل برزان والنقرة." : "Identify structural causes of heat waves."}</p>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
