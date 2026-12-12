import { AlertCircle, Bot, RotateCcw, Send, User } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { sendChatMessage } from '../services/api';
import type { ChatTurn, KnowledgeLanguage } from '../types/knowledge';

interface ChatSectionProps {
  focusTrigger: number;
  prefillQuestion?: { text: string; seq: number } | null;
}

const SUGGESTED_QUESTIONS_EN = [
  'Who is Captain Awwal Shugaba?',
  'What position did he hold in Kaduna State?',
  'Is he currently the Commissioner for Internal Security and Home Affairs?',
  'What public records mention Auwal Musa Shugaba?',
  'Are his educational qualifications available?',
  'How can I contact his office?',
];

const SUGGESTED_QUESTIONS_HA = [
  'Wanene Kyaftin Awwal Musa Shugaba?',
  'Wane mukami ya rike a Jihar Kaduna?',
  'Shin har yanzu shi ne Kwamishinan Tsaron Cikin Gida?',
  'Wadanne bayanai na gwamnati suka ambaci Auwal Musa Shugaba?',
  'Shin akwai bayani kan karatunsa?',
  'Ta yaya zan tuntubi ofishinsa?',
];

function createWelcomeTurn(lang: 'auto' | KnowledgeLanguage): ChatTurn {
  if (lang === 'ha') {
    return {
      id: 'welcome',
      role: 'model',
      language: 'ha',
      text: "Barka da zuwa! Ni ne mataimakin bayanan AI na Kyaftin Awwal Musa Shugaba. Zan iya ba ku bayanai a kan abubuwan da aka tabbatar a cikin bayanan gwamnati da labarai na wannan manhaja cikin harshen Hausa ko Turanci.",
    };
  }
  return {
    id: 'welcome',
    role: 'model',
    language: 'en',
    text: "Welcome. I am the AI-powered information assistant for Captain Awwal Musa Shugaba. Ask me in English or Hausa about verified public records, documented appointments, or available information in the knowledge base.",
  };
}

export function ChatSection({ focusTrigger, prefillQuestion }: ChatSectionProps) {
  const [languagePref, setLanguagePref] = useState<'auto' | KnowledgeLanguage>('auto');
  const [messages, setMessages] = useState<ChatTurn[]>(() => [createWelcomeTurn('auto')]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (focusTrigger > 0) {
      inputRef.current?.focus();
    }
  }, [focusTrigger]);

  useEffect(() => {
    if (prefillQuestion?.text) {
      setInput(prefillQuestion.text);
      inputRef.current?.focus();
    }
  }, [prefillQuestion]);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, loading]);

  const handleLanguageChange = (next: 'auto' | KnowledgeLanguage) => {
    setLanguagePref(next);
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [createWelcomeTurn(next)];
      }
      return prev;
    });
  };

  const handleClear = () => {
    setError(null);
    setMessages([createWelcomeTurn(languagePref)]);
    inputRef.current?.focus();
  };

  const submitQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    setError(null);
    const userTurn: ChatTurn = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const historyForApi = messages
      .filter((m) => m.id !== 'welcome')
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userTurn]);
    setInput('');
    setLoading(true);

    try {
      const result = await sendChatMessage({
        message: trimmed,
        history: historyForApi,
        preferredLanguage: languagePref === 'auto' ? undefined : languagePref,
      });

      const assistantTurn: ChatTurn = {
        id: `m-${Date.now()}`,
        role: 'model',
        text: result.reply,
        language: result.language,
        followUpQuestions: result.followUpQuestions,
        sources: result.sources,
      };
      setMessages((prev) => [...prev, assistantTurn]);
    } catch (err) {
      setError((err as Error).message || 'Unable to reach the AI assistant right now.');
    } finally {
      setLoading(false);
    }
  };

  const suggestedQuestions =
    languagePref === 'ha' ? SUGGESTED_QUESTIONS_HA : SUGGESTED_QUESTIONS_EN;

  const lastMessage = messages[messages.length - 1];
  const activeFollowUps =
    lastMessage?.role === 'model' && lastMessage.followUpQuestions?.length
      ? lastMessage.followUpQuestions
      : [];

  return (
    <section id="chat" className="bg-slate-50 py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-widest uppercase text-sky-700">
              Interactive Assistant
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-navy-950 sm:text-3xl">
              Ask the Information Assistant
            </h2>
          </div>
          <p className="text-sm text-slate-600">
            Supports English and Hausa · Grounded in approved records
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {/* Chat toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-navy-950 px-5 py-3.5 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-800 border border-navy-700">
                <Bot className="h-5 w-5 text-gold-400" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  AI Information Assistant
                </p>
                <p className="text-xs text-sky-200">
                  Captain Awwal Musa Shugaba Portal
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Segmented language selector */}
              <div
                role="group"
                aria-label="Assistant language preference"
                className="flex items-center rounded-lg bg-navy-900 p-1 border border-navy-800"
              >
                {(['auto', 'en', 'ha'] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => handleLanguageChange(lang)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      languagePref === lang
                        ? 'bg-white text-navy-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {lang === 'auto' ? 'Auto' : lang === 'en' ? 'English' : 'Hausa'}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1.5 rounded-lg border border-navy-700 bg-navy-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-navy-800 hover:text-white whitespace-nowrap shrink-0 min-h-[34px] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          {/* Suggested questions bar */}
          <div className="border-b border-slate-200 bg-slate-50/70 px-5 py-3.5">
            <p className="mb-2 text-xs font-medium text-slate-500">
              {languagePref === 'ha'
                ? 'Tambayoyin da aka fi yi:'
                : 'Suggested questions:'}
            </p>
            <div className="flex flex-wrap gap-2">
              {suggestedQuestions.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={loading}
                  onClick={() => submitQuestion(q)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-left text-xs font-medium text-slate-700 transition-colors hover:border-sky-400 hover:bg-sky-50 hover:text-navy-900 disabled:opacity-50 cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Chat messages stream */}
          <div
            ref={scrollContainerRef}
            className="h-[380px] space-y-5 overflow-y-auto px-5 py-6 sm:h-[420px]"
          >
            {messages.map((turn) => (
              <div
                key={turn.id}
                className={`flex items-start gap-3 ${
                  turn.role === 'user' ? 'flex-row-reverse' : ''
                }`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                    turn.role === 'user'
                      ? 'border-navy-900 bg-navy-900 text-white'
                      : 'border-slate-200 bg-sky-50 text-navy-900'
                  }`}
                >
                  {turn.role === 'user' ? (
                    <User className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Bot className="h-4 w-4 text-sky-700" aria-hidden="true" />
                  )}
                </div>

                <div
                  className={`max-w-[82%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                    turn.role === 'user'
                      ? 'bg-navy-900 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-800'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{turn.text}</p>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-start gap-3" aria-live="polite">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-sky-50 text-sky-700">
                  <Bot className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-navy-800 [animation-delay:-0.3s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-navy-800 [animation-delay:-0.15s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-navy-800" />
                    <span className="ml-2 text-xs text-slate-500">
                      {languagePref === 'ha' ? 'Ana duba bayanai...' : 'Checking verified records...'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Dynamic follow-up questions */}
          {activeFollowUps.length > 0 && !loading && (
            <div className="border-t border-slate-200 bg-sky-50/50 px-5 py-3">
              <p className="mb-2 text-xs font-medium text-slate-500">
                {lastMessage?.language === 'ha' ? 'Tambayoyi na gaba:' : 'Follow-up questions:'}
              </p>
              <div className="flex flex-wrap gap-2">
                {activeFollowUps.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => submitQuestion(q)}
                    className="rounded-lg border border-sky-200 bg-white px-3 py-1.5 text-left text-xs font-medium text-navy-900 transition-colors hover:border-sky-400 hover:bg-sky-50 cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitQuestion(input);
            }}
            className="flex items-center gap-3 border-t border-slate-200 bg-white p-4"
          >
            <label htmlFor="chat-question-input" className="sr-only">
              Ask a question in English or Hausa
            </label>
            <input
              id="chat-question-input"
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              placeholder={
                languagePref === 'ha'
                  ? 'Rubuta tambayarka a nan (Hausa ko English)...'
                  : 'Ask a question in English or Hausa...'
              }
              className="min-h-[44px] flex-1 rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-600/20"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{languagePref === 'ha' ? 'Aika' : 'Send'}</span>
              <Send className="h-4 w-4 text-gold-400" aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
