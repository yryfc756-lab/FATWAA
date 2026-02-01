
import React, { useState, useRef, useEffect } from 'react';
import { Message, MessageRole, AgentStep } from './types';
import { callMuftiAPI } from './services/muftiEngine';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      role: MessageRole.MUFTI,
      text: "مرحباً بكم في مجلس المفتي الذكي. هذا العمل صدقة جارية، نسأل الله القبول والسداد في تبيان الحق الشرعي.",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentScope, setCurrentScope] = useState<string>('');
  const [currentStep, setCurrentStep] = useState<AgentStep>(AgentStep.IDLE);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setIsLoading(false);
    setCurrentStep(AgentStep.IDLE);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) {
      handleStop();
      return;
    }
    if (!input.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), role: MessageRole.USER, text: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    abortControllerRef.current = new AbortController();

    try {
      const result = await callMuftiAPI(input, messages, (step) => setCurrentStep(step));

      if (result.scope) {
        setCurrentScope(result.scope);
      }

      const dedication = "رجاءً الدعاء لأبي العزيز رمضان سلطان بالرحمة والمغفرة\n\n";
      const muftiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: MessageRole.MUFTI,
        text: result.status === 'completed' ? dedication + result.answer : result.answer,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, muftiMsg]);
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        setMessages(prev => [...prev, {
          id: 'err',
          role: MessageRole.MUFTI,
          text: "نعتذر، واجه المحرك صعوبة. يرجى إعادة المحاولة.",
          timestamp: new Date()
        }]);
      }
    } finally {
      setIsLoading(false);
      setCurrentStep(AgentStep.IDLE);
    }
  };

  return (
    <div className="flex flex-col h-[100dvh] bg-[#fafaf9] overflow-hidden font-sans">
      {/* Header */}
      <header className="bg-emerald-950 text-white px-4 md:px-8 py-4 shadow-2xl flex items-center justify-between border-b-4 border-amber-600 z-50">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 bg-amber-500 rounded-xl flex items-center justify-center text-emerald-950 shadow-lg transform -rotate-3 transition-transform hover:rotate-0">
            <i className="fa-solid fa-kaaba text-2xl"></i>
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl md:text-2xl font-black quran-font text-amber-50 leading-none tracking-tight">المفتي الذكي</h1>
            <span className="text-[9px] md:text-[11px] text-amber-200/80 font-bold leading-tight mt-1.5 max-w-[220px] md:max-w-none">
              هذا عمل صدقه جاريه علي روح ابي اللهم تقبل و اغفر له وارحمه
            </span>
          </div>
        </div>
        {currentScope && (
          <div className="hidden lg:flex flex-col items-end bg-emerald-900/40 p-2 rounded-lg border border-emerald-800">
            <span className="text-[8px] text-amber-500 uppercase font-black tracking-widest">المسار الفقهي</span>
            <span className="text-xs font-bold text-emerald-50 italic">
              {currentScope}
            </span>
          </div>
        )}
      </header>

      {/* Messages */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 scrollbar-hide bg-[url('https://www.transparenttextures.com/patterns/pinstriped-suit.png')]">
        <div className="max-w-4xl mx-auto space-y-10 pb-24">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex flex-col ${msg.role === MessageRole.USER ? 'items-start' : 'items-end'}`}>
              <div className={`relative p-6 md:p-9 rounded-2xl md:rounded-[2.5rem] shadow-xl transition-all duration-500 max-w-[95%] md:max-w-[85%] border ${msg.role === MessageRole.USER
                ? 'bg-emerald-800 text-white rounded-tr-none border-emerald-700 shadow-emerald-900/10'
                : 'bg-white text-slate-800 border-slate-200 rounded-tl-none border-r-4 border-r-amber-500 shadow-slate-200/50'
                }`}>
                <div className={`quran-font text-xl md:text-2xl leading-relaxed whitespace-pre-wrap ${msg.role === MessageRole.MUFTI ? 'text-slate-700' : 'text-emerald-50'}`}>
                  {msg.text.includes("رجاءً الدعاء") ? (
                    <>
                      <div className="text-amber-600 font-bold text-sm md:text-base border-b border-amber-100 pb-3 mb-4 flex items-center gap-2">
                        <i className="fa-solid fa-heart"></i>
                        {msg.text.split("\n\n")[0]}
                      </div>
                      <div>{msg.text.split("\n\n").slice(1).join("\n\n")}</div>
                    </>
                  ) : msg.text}
                </div>
              </div>
              <div className="flex items-center gap-2 mt-3 px-2">
                <span className="text-[10px] text-slate-400 font-black uppercase tracking-tighter">
                  {msg.timestamp.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                </span>
                {msg.role === MessageRole.MUFTI && <i className="fa-solid fa-certificate text-amber-500 text-[10px]"></i>}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex flex-col items-end animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-white/95 backdrop-blur-md p-6 rounded-[2rem] rounded-tl-none shadow-2xl border-r-4 border-r-amber-500 flex flex-col gap-4 w-full max-w-[320px]">
                <div className="flex items-center gap-4 text-emerald-900">
                  <div className="w-10 h-10 bg-emerald-50 rounded-full flex items-center justify-center">
                    <i className="fa-solid fa-compass animate-spin text-amber-600 text-xl"></i>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-black uppercase tracking-widest text-emerald-950">
                      {(() => {
                        switch (currentStep) {
                          case AgentStep.GATEKEEPER: return 'العميل 1: المحقق (تحقيق المناط)...';
                          case AgentStep.DESCRIBER: return 'العميل 2: خبير الواقع (الوصف العلمي)...';
                          case AgentStep.LIBRARIAN: return 'العميل 3: خبير المراجع (البحث في الأمهات)...';
                          case AgentStep.LINKER: return 'العميل 4: الفقيه (القياس والربط)...';
                          case AgentStep.DRAFTER: return 'العميل 5: الكاتب (صياغة الفتوى)...';
                          case AgentStep.REVIEWER: return 'العميل 6: المدقق (المراجعة النهائية)...';
                          default: return 'جاري المعالجة...';
                        }
                      })()}
                    </span>
                    <span className="text-[9px] text-slate-400 font-bold italic">جاري مراجعة المراجع العتيقة</span>
                  </div>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-600 animate-[loading_2s_infinite]"></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input */}
      <footer className="bg-white border-t border-slate-200 p-4 md:p-8 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] z-50">
        <div className="max-w-3xl mx-auto">
          <form onSubmit={handleSubmit} className="relative flex items-center gap-3">
            <div className="relative flex-1 group">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="بماذا تستفتي؟ اكتب تفاصيل المسألة.."
                className="w-full bg-slate-50 border-2 border-slate-100 rounded-[2rem] py-4 md:py-6 pr-6 pl-16 focus:bg-white focus:border-amber-500 focus:ring-8 focus:ring-amber-500/5 transition-all text-lg md:text-xl quran-font outline-none shadow-inner"
              />
              <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-amber-500 transition-colors">
                <i className="fa-solid fa-feather-pointed text-xl"></i>
              </div>
            </div>

            <button
              type="submit"
              className={`w-14 h-14 md:w-20 md:h-20 rounded-full flex items-center justify-center shadow-2xl transition-all active:scale-95 flex-shrink-0 ${isLoading
                ? 'bg-red-500 hover:bg-red-600 text-white'
                : 'bg-emerald-900 hover:bg-emerald-950 text-white disabled:bg-slate-200'
                }`}
            >
              {isLoading ? (
                <i className="fa-solid fa-stop text-xl md:text-2xl"></i>
              ) : (
                <i className="fa-solid fa-paper-plane-reverse -rotate-45 text-xl md:text-2xl"></i>
              )}
            </button>
          </form>

          <div className="mt-4 text-center">
            <div className="inline-flex items-center gap-3 bg-slate-50 px-4 py-2 rounded-full border border-slate-100">
              <span className="text-[9px] md:text-[11px] text-slate-500 font-black uppercase tracking-[0.2em]">
                رحم الله الفقيد رمضان سلطان وأسكنه الفردوس
              </span>
              <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse"></div>
            </div>
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes loading { 0% { transform: translateX(-100%); } 100% { transform: translateX(400%); } }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .fa-paper-plane-reverse { transform: scaleX(-1) rotate(45deg); }
        ::placeholder { color: #cbd5e1; opacity: 1; }
      `}</style>
    </div>
  );
};

export default App;
