import { ArrowDownRight, MessageSquare } from 'lucide-react';
import { useState } from 'react';

interface HeroSectionProps {
  onStartConversation: () => void;
  onLearnMore: () => void;
}

export function HeroSection({ onStartConversation, onLearnMore }: HeroSectionProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <section
      id="home"
      className="border-b border-slate-200 bg-white py-14 sm:py-20 lg:py-24"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Left: Editorial Proposition */}
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="text-xs font-semibold tracking-widest uppercase text-sky-700">
            AI Information Assistant · Unguwar Mu'azu, Kaduna State
          </p>

          <h1
            className="mt-4 font-display font-semibold tracking-tight text-navy-950 text-balance"
            style={{ fontSize: 'clamp(2.2rem, 3.6vw, 3.3rem)', lineHeight: 1.12 }}
          >
            Welcome to Captain Awwal Musa Shugaba&apos;s AI Information Assistant
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Your intelligent assistant for accessing verified information, updates and
            public information.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onStartConversation}
              className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 min-h-[44px] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageSquare className="h-4 w-4 text-gold-400" aria-hidden="true" />
              <span>Start Conversation</span>
            </button>

            <button
              type="button"
              onClick={onLearnMore}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-navy-900 transition-colors hover:border-navy-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 min-h-[44px] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Learn More</span>
              <ArrowDownRight className="h-4 w-4 text-slate-500" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-10 border-t border-slate-200 pt-6">
            <div className="grid grid-cols-1 gap-4 text-sm text-slate-600 sm:grid-cols-3">
              <div>
                <p className="font-semibold text-navy-950">Verified Records</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Responses grounded in verified public knowledge files.
                </p>
              </div>
              <div>
                <p className="font-semibold text-navy-950">English &amp; Hausa</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Ask questions naturally in either English or Hausa.
                </p>
              </div>
              <div>
                <p className="font-semibold text-navy-950">Public Portal</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Direct access to biography, programmes, and notices.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: AI-Themed Institutional Illustration */}
        <div className="lg:col-span-6 flex">
          <div className="relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-navy-950 shadow-sm min-h-[280px]">
            {!imageError ? (
              <img
                src="/src/assets/images/hero_ai_portal_1797076559183.jpg"
                alt="Illustration of an official civic AI information portal connecting structured knowledge nodes"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[320px] flex-col items-center justify-center bg-gradient-to-br from-navy-950 via-navy-900 to-sky-900 p-8 text-center text-white">
                <MessageSquare className="h-12 w-12 text-gold-400" aria-hidden="true" />
                <p className="mt-4 font-display text-xl font-medium">
                  Official AI Information Portal
                </p>
                <p className="mt-2 max-w-xs text-xs text-sky-100">
                  Verified public knowledge repository for Captain Awwal Musa Shugaba
                </p>
              </div>
            )}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/85 via-navy-950/35 to-transparent p-6">
              <p className="text-xs font-medium text-sky-100">
                Official Information Portal · Kaduna State, Nigeria
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
