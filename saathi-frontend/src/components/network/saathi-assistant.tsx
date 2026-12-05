import { useEffect, useRef, useState, type FormEvent } from "react";
import { Activity, MessageCircle, Plus, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useLang, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type LocalizedText = Record<Lang, string>;

type QuickQuestion = {
  id: string;
  question: LocalizedText;
  answer: LocalizedText;
  keywords: string[];
};

type ChatMessage = {
  id: number;
  role: "user" | "assistant";
  text: string;
};

const COPY: Record<
  Lang,
  {
    title: string;
    demo: string;
    language: string;
    close: string;
    open: string;
    greeting: string;
    welcome: string;
    suggested: string;
    placeholder: string;
    send: string;
    you: string;
    fallback: string;
    disclaimer: string;
  }
> = {
  en: {
    title: "Saathi Care Guide",
    demo: "Prototype · prepared replies",
    language: "Chat language",
    close: "Close chat",
    open: "Open Saathi chat",
    greeting: "Hi, I'm Saathi.",
    welcome: "I can show you how this demo works. Choose a sample question or type your own.",
    suggested: "Try asking",
    placeholder: "Ask a question…",
    send: "Send message",
    you: "You",
    fallback:
      "This local demo only has prepared answers about the sample topics. For personal health advice, please contact a qualified clinician.",
    disclaimer: "Demo only — no AI or backend. Don't enter personal or medical details.",
  },
  bn: {
    title: "সাথী কেয়ার গাইড",
    demo: "প্রোটোটাইপ · প্রস্তুত উত্তর",
    language: "চ্যাটের ভাষা",
    close: "চ্যাট বন্ধ করুন",
    open: "সাথী চ্যাট খুলুন",
    greeting: "হ্যালো, আমি সাথী।",
    welcome: "এই ডেমোটি কীভাবে কাজ করে তা দেখাতে পারি। নমুনা প্রশ্ন বেছে নিন বা নিজের প্রশ্ন লিখুন।",
    suggested: "এগুলো জিজ্ঞেস করতে পারেন",
    placeholder: "প্রশ্ন লিখুন…",
    send: "বার্তা পাঠান",
    you: "আপনি",
    fallback:
      "এই স্থানীয় ডেমোতে শুধু নমুনা বিষয়গুলোর প্রস্তুত উত্তর আছে। ব্যক্তিগত স্বাস্থ্য পরামর্শের জন্য যোগ্য চিকিৎসকের সঙ্গে কথা বলুন।",
    disclaimer: "শুধু ডেমো—AI বা backend নেই। ব্যক্তিগত বা চিকিৎসার তথ্য লিখবেন না।",
  },
};

const QUICK_QUESTIONS: QuickQuestion[] = [
  {
    id: "passport",
    question: {
      en: "How does the Care Passport work?",
      bn: "কেয়ার পাসপোর্ট কীভাবে কাজ করে?",
    },
    answer: {
      en: "The Care Passport keeps a portable health summary. In this demo, you can review it and choose what to share; it is not connected to a real clinic.",
      bn: "কেয়ার পাসপোর্টে বহনযোগ্য স্বাস্থ্য সারাংশ থাকে। এই ডেমোতে আপনি তথ্য দেখে কী শেয়ার করবেন তা বেছে নিতে পারেন; এটি কোনো বাস্তব ক্লিনিকের সঙ্গে যুক্ত নয়।",
    },
    keywords: ["passport", "qr", "পাসপোর্ট", "কিউআর"],
  },
  {
    id: "privacy",
    question: {
      en: "Who can see my records?",
      bn: "আমার রেকর্ড কে দেখতে পারে?",
    },
    answer: {
      en: "This prototype models permission-based access. You choose what to share, and the screens use fictional sample data only.",
      bn: "এই প্রোটোটাইপে অনুমতি-ভিত্তিক প্রবেশাধিকার দেখানো হয়েছে। কী শেয়ার করবেন তা আপনি ঠিক করেন, আর স্ক্রিনে শুধু কাল্পনিক নমুনা তথ্য আছে।",
    },
    keywords: ["record", "data", "privacy", "consent", "রেকর্ড", "তথ্য", "গোপন", "অনুমতি"],
  },
  {
    id: "appointment",
    question: {
      en: "How do I book an appointment?",
      bn: "অ্যাপয়েন্টমেন্ট কীভাবে বুক করব?",
    },
    answer: {
      en: "Open Appointments in your dashboard and choose an available time. This prototype does not send a real booking.",
      bn: "ড্যাশবোর্ডে অ্যাপয়েন্টমেন্ট খুলে একটি সময় বেছে নিন। এই প্রোটোটাইপে বাস্তবে কোনো বুকিং পাঠানো হয় না।",
    },
    keywords: ["appointment", "book", "slot", "অ্যাপয়েন্ট", "বুক", "সিরিয়াল"],
  },
  {
    id: "lab",
    question: {
      en: "Where can I find lab reports?",
      bn: "ল্যাব রিপোর্ট কোথায় পাব?",
    },
    answer: {
      en: "Open Lab Reports from your dashboard to review the sample results. This frontend is not connected to a real laboratory.",
      bn: "নমুনা ফলাফল দেখতে ড্যাশবোর্ড থেকে ল্যাব রিপোর্ট খুলুন। এই frontend কোনো বাস্তব ল্যাবের সঙ্গে যুক্ত নয়।",
    },
    keywords: ["lab", "report", "test", "ল্যাব", "রিপোর্ট", "পরীক্ষা"],
  },
];

function getLocalReply(question: string, lang: Lang) {
  const normalized = question.toLocaleLowerCase();
  const match = QUICK_QUESTIONS.find((item) =>
    item.keywords.some((keyword) => normalized.includes(keyword)),
  );
  return match?.answer[lang] ?? COPY[lang].fallback;
}

export function SaathiAssistant() {
  const appLang = useLang();
  const [chatLang, setChatLang] = useState<Lang>(appLang);
  const copy = COPY[chatLang];
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const messageSequence = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const messageListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setChatLang(appLang);
  }, [appLang]);

  useEffect(() => {
    const list = messageListRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages]);

  const ask = (question: string, preparedAnswer?: string) => {
    const text = question.trim();
    if (!text) return;

    setMessages((current) => [
      ...current,
      { id: ++messageSequence.current, role: "user", text },
      {
        id: ++messageSequence.current,
        role: "assistant",
        text: preparedAnswer ?? getLocalReply(text, chatLang),
      },
    ]);
    setDraft("");
  };

  const sendDraft = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    ask(draft);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="default"
          size="icon"
          className="fixed right-4 bottom-4 z-[70] h-14 w-14 rounded-2xl border-2 border-edge bg-teal text-teal-foreground shadow-[4px_4px_0_0_var(--hard)] hover:bg-teal/90 sm:right-6 sm:bottom-6"
          aria-label={copy.open}
          title={copy.open}
        >
          <span className="relative grid size-8 place-items-center" aria-hidden="true">
            <MessageCircle className="size-7" strokeWidth={2.25} />
            <span className="absolute -top-1 -right-1 grid size-4 place-items-center rounded-full border border-background bg-sun text-night">
              <Plus className="size-2.5" strokeWidth={3} />
            </span>
          </span>
        </Button>
      </PopoverTrigger>

      <PopoverContent
        side="top"
        align="end"
        sideOffset={14}
        aria-labelledby="saathi-assistant-title"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          inputRef.current?.focus();
        }}
        className="z-[80] w-[min(25rem,calc(100vw-2rem))] overflow-hidden border-2 border-edge bg-card p-0 text-foreground shadow-pop sm:rounded-2xl"
      >
        <section className="flex h-[min(38rem,calc(100dvh-6rem))] flex-col overflow-hidden rounded-xl bg-background">
          <header className="shrink-0 bg-gradient-to-br from-teal to-teal/80 text-teal-foreground">
            <div className="flex items-center justify-between gap-3 px-4 pt-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className="relative grid size-10 shrink-0 place-items-center rounded-xl border border-white/25 bg-white/15">
                  <MessageCircle className="size-5" aria-hidden="true" />
                  <span className="absolute -right-1 -top-1 grid size-4 place-items-center rounded-full border border-teal bg-sun text-night">
                    <Plus className="size-2.5" strokeWidth={3} />
                  </span>
                </span>
                <div className="min-w-0">
                  <h2 id="saathi-assistant-title" className="truncate text-sm font-extrabold">
                    {copy.title}
                  </h2>
                  <p className="mt-0.5 text-[11px] text-white/80">{copy.demo}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={copy.close}
                className="grid size-9 shrink-0 place-items-center rounded-lg border border-white/25 text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 px-4 pt-3 pb-4">
              <span className="text-[11px] font-semibold text-white/80">{copy.language}</span>
              <div
                className="flex items-center gap-1 rounded-lg border border-white/20 bg-black/10 p-1"
                role="group"
                aria-label={copy.language}
              >
                <button
                  type="button"
                  aria-pressed={chatLang === "en"}
                  onClick={() => setChatLang("en")}
                  className={cn(
                    "min-h-8 rounded-md px-2.5 text-[11px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white",
                    chatLang === "en"
                      ? "bg-background text-foreground"
                      : "text-white hover:bg-white/10",
                  )}
                >
                  EN
                </button>
                <button
                  type="button"
                  aria-pressed={chatLang === "bn"}
                  onClick={() => setChatLang("bn")}
                  className={cn(
                    "min-h-8 rounded-md px-2.5 text-[11px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white",
                    chatLang === "bn"
                      ? "bg-background text-foreground"
                      : "text-white hover:bg-white/10",
                  )}
                >
                  বাংলা
                </button>
              </div>
            </div>
          </header>

          <div
            ref={messageListRef}
            role="log"
            aria-live="polite"
            aria-relevant="additions"
            className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-muted/30 p-4"
          >
            {messages.length === 0 ? (
              <div className="flex items-start gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-teal-soft text-teal-soft-foreground">
                  <Activity className="size-4" aria-hidden="true" />
                </span>
                <div className="max-w-[88%] rounded-2xl rounded-tl-md border border-border bg-card px-3.5 py-3 shadow-sm">
                  <p className="text-xs font-bold text-foreground">{copy.greeting}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {copy.welcome}
                  </p>
                </div>
              </div>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}
                >
                  <div
                    className={cn(
                      "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed",
                      message.role === "user"
                        ? "rounded-br-md bg-teal text-teal-foreground"
                        : "rounded-bl-md border border-border bg-card text-card-foreground shadow-sm",
                    )}
                  >
                    <p className="mb-1 text-[10px] font-bold opacity-75">
                      {message.role === "user" ? copy.you : "Saathi"}
                    </p>
                    <p className="whitespace-pre-wrap break-words">{message.text}</p>
                  </div>
                </div>
              ))
            )}

            <div className="space-y-2 pt-1">
              <p className="text-[11px] font-bold text-muted-foreground">{copy.suggested}</p>
              <div className="grid gap-2">
                {QUICK_QUESTIONS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => ask(item.question[chatLang], item.answer[chatLang])}
                    className="min-h-10 rounded-xl border border-border bg-card px-3 py-2 text-left text-xs font-semibold leading-snug text-foreground transition-colors hover:border-teal/50 hover:bg-teal-soft/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {item.question[chatLang]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="shrink-0 border-t border-border bg-background p-3">
            <form onSubmit={sendDraft} className="flex items-center gap-2">
              <input
                ref={inputRef}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                maxLength={240}
                placeholder={copy.placeholder}
                aria-label={copy.placeholder}
                autoComplete="off"
                className="h-11 min-w-0 flex-1 rounded-xl border border-input bg-card px-3 text-xs text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
              />
              <Button
                type="submit"
                size="icon"
                className="h-11 w-11 shrink-0 rounded-xl"
                disabled={!draft.trim()}
                aria-label={copy.send}
                title={copy.send}
              >
                <Send className="size-4" aria-hidden="true" />
              </Button>
            </form>
            <p className="mt-2 text-center text-[10px] leading-snug text-muted-foreground">
              {copy.disclaimer}
            </p>
          </div>
        </section>
      </PopoverContent>
    </Popover>
  );
}
