import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileText,
  Landmark,
  Newspaper,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { PortalKnowledgeData, PublicRecord } from '../types/knowledge';

interface InformationSectionProps {
  knowledge: PortalKnowledgeData;
  loading: boolean;
  onAskAssistant: (question: string) => void;
}

type InfoTab =
  | 'all'
  | 'public_records'
  | 'activities'
  | 'programmes'
  | 'announcements'
  | 'faqs';

const INFO_TABS: Array<{ id: InfoTab; label: string }> = [
  { id: 'all', label: 'All Topics' },
  { id: 'public_records', label: 'Public Records' },
  { id: 'activities', label: 'Activities' },
  { id: 'programmes', label: 'Programmes' },
  { id: 'announcements', label: 'Announcements' },
  { id: 'faqs', label: 'FAQs' },
];

const RECORD_CATEGORY_LABELS: Record<string, string> = {
  official_appointment: 'Official Appointment',
  nomination: 'Nomination',
  public_profile: 'Public Profile',
  public_record: 'Public Record',
};

function safeExternalUrl(url?: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function RecordIcon({ category }: { category: string }) {
  const cls = 'h-4 w-4 text-sky-700 shrink-0';
  switch (category) {
    case 'official_appointment':
      return <Landmark className={cls} aria-hidden="true" />;
    case 'public_profile':
      return <ShieldCheck className={cls} aria-hidden="true" />;
    case 'nomination':
    case 'public_record':
      return <Newspaper className={cls} aria-hidden="true" />;
    default:
      return <FileText className={cls} aria-hidden="true" />;
  }
}

export function InformationSection({
  knowledge,
  loading,
  onAskAssistant,
}: InformationSectionProps) {
  const [selectedTab, setSelectedTab] = useState<InfoTab>('all');
  const [activeRecord, setActiveRecord] = useState<PublicRecord | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const publicRecords = knowledge.public_records ?? [];
  const faqs = knowledge.frequently_asked_questions ?? [];
  const activities = knowledge.activities ?? [];
  const programmes = knowledge.programmes ?? [];
  const announcements = knowledge.announcements ?? [];

  const emptySectionMessage = useMemo(() => {
    if (selectedTab === 'activities' && activities.length === 0) {
      return 'No documented activities are currently listed in knowledge.json.';
    }
    if (selectedTab === 'programmes' && programmes.length === 0) {
      return 'No documented programmes are currently listed in knowledge.json.';
    }
    if (selectedTab === 'announcements' && announcements.length === 0) {
      return 'No official announcements are currently listed in knowledge.json.';
    }
    return null;
  }, [selectedTab, activities.length, programmes.length, announcements.length]);

  const showPublicRecords = selectedTab === 'all' || selectedTab === 'public_records';
  const showFaqs = selectedTab === 'all' || selectedTab === 'faqs';

  return (
    <section
      id="information"
      className="border-t border-slate-200 bg-slate-50 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div>
          <p className="text-xs font-semibold tracking-widest uppercase text-sky-700">
            Verified Knowledge Base
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-navy-950 sm:text-3xl">
            Public Records &amp; Information
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Documented public records, cited sources, and frequently asked questions
            loaded directly from knowledge.json.
          </p>
        </div>

        {/* Category Filter Bar */}
        <div
          role="tablist"
          aria-label="Information sections"
          className="mt-8 flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5"
        >
          {INFO_TABS.map((tab) => {
            const active = selectedTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setSelectedTab(tab.id)}
                className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-navy-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-navy-950'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-52 animate-pulse rounded-xl border border-slate-200 bg-white p-6"
              >
                <div className="h-3 w-32 rounded bg-slate-200" />
                <div className="mt-4 h-5 w-3/4 rounded bg-slate-200" />
                <div className="mt-3 h-3 w-full rounded bg-slate-100" />
                <div className="mt-2 h-3 w-5/6 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* Empty state for sections without records yet */}
            {emptySectionMessage && (
              <div className="mt-8 rounded-xl border border-slate-200 bg-white p-10 text-center">
                <p className="font-display text-lg font-semibold text-navy-950">
                  No Records Listed Yet
                </p>
                <p className="mt-2 text-sm text-slate-600">{emptySectionMessage}</p>
              </div>
            )}

            {/* Public Records Cards */}
            {showPublicRecords && publicRecords.length > 0 && (
              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {publicRecords.map((record) => {
                  const sourceHref = safeExternalUrl(record.source_url);
                  return (
                    <article
                      key={record.id}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-sky-300"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <RecordIcon category={record.category} />
                          <span>
                            {RECORD_CATEGORY_LABELS[record.category] || record.category}
                          </span>
                          {record.date && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{record.date}</span>
                            </>
                          )}
                        </div>

                        <h3 className="mt-3 font-display text-lg font-semibold leading-snug text-navy-950">
                          {record.title}
                        </h3>

                        <p className="mt-2.5 line-clamp-4 text-sm leading-relaxed text-slate-600">
                          {record.summary}
                        </p>

                        {record.source_name && (
                          <p className="mt-3 text-xs text-slate-500">
                            Source: {record.source_name}
                            {record.source_type ? ` · ${record.source_type}` : ''}
                          </p>
                        )}
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setActiveRecord(record)}
                            className="text-xs font-semibold text-sky-700 hover:text-navy-900 hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                          >
                            Read Details
                          </button>

                          {sourceHref && (
                            <a
                              href={sourceHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-navy-900 whitespace-nowrap"
                            >
                              <span>Source</span>
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            onAskAssistant(
                              `Tell me about the public record: ${record.title}`
                            )
                          }
                          className="text-xs font-medium text-slate-600 hover:text-navy-900 whitespace-nowrap cursor-pointer"
                        >
                          Ask AI
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Dynamic activities/programmes/announcements if populated later */}
            {(selectedTab === 'activities' ||
              selectedTab === 'programmes' ||
              selectedTab === 'announcements') &&
              !emptySectionMessage && (
                <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {(selectedTab === 'activities'
                    ? activities
                    : selectedTab === 'programmes'
                      ? programmes
                      : announcements
                  ).map((item, idx) => (
                    <article
                      key={item.id || idx}
                      className="rounded-xl border border-slate-200 bg-white p-6"
                    >
                      {item.date && (
                        <p className="text-xs text-slate-500 tabular-nums">{item.date}</p>
                      )}
                      <h3 className="mt-2 font-display text-lg font-semibold text-navy-950">
                        {item.title || 'Update'}
                      </h3>
                      {item.summary && (
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                          {item.summary}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              )}

            {/* Frequently Asked Questions */}
            {showFaqs && (
              <div className="mt-12">
                <div className="mb-5 flex items-baseline justify-between">
                  <h3 className="font-display text-xl font-semibold text-navy-950">
                    Frequently Asked Questions
                  </h3>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {faqs.length} {faqs.length === 1 ? 'item' : 'items'}
                  </span>
                </div>

                {faqs.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
                    No frequently asked questions are currently available.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
                    {faqs.map((faq, idx) => {
                      const isOpen = openFaqIdx === idx;
                      return (
                        <div key={faq.question}>
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                            className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-slate-50 cursor-pointer"
                          >
                            <span className="text-sm font-semibold text-navy-950">
                              {faq.question}
                            </span>
                            {isOpen ? (
                              <ChevronUp
                                className="h-4 w-4 shrink-0 text-slate-500"
                                aria-hidden="true"
                              />
                            ) : (
                              <ChevronDown
                                className="h-4 w-4 shrink-0 text-slate-500"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                          {isOpen && (
                            <div className="border-t border-slate-100 bg-slate-50/70 px-6 py-4 text-sm leading-relaxed text-slate-700">
                              <p>{faq.answer}</p>
                              {faq.source_ids && faq.source_ids.length > 0 && (
                                <p className="mt-2 text-xs text-slate-500">
                                  Cited records: {faq.source_ids.join(', ')}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Public Record Detail Modal */}
      {activeRecord && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="record-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4"
          onClick={() => setActiveRecord(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500">
                  {RECORD_CATEGORY_LABELS[activeRecord.category] || activeRecord.category}
                  {activeRecord.date ? ` · ${activeRecord.date}` : ''}
                  {activeRecord.source_name ? ` · ${activeRecord.source_name}` : ''}
                </p>
                <h3
                  id="record-modal-title"
                  className="mt-2 font-display text-2xl font-semibold text-navy-950"
                >
                  {activeRecord.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveRecord(null)}
                aria-label="Close modal"
                className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 hover:text-navy-950 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 max-h-[60vh] space-y-4 overflow-y-auto border-t border-slate-200 pt-5 text-sm leading-relaxed text-slate-700">
              <p>{activeRecord.summary}</p>

              {activeRecord.details && activeRecord.details.length > 0 && (
                <ul className="list-disc space-y-1.5 pl-5 text-slate-600">
                  {activeRecord.details.map((detail, idx) => (
                    <li key={idx}>{detail}</li>
                  ))}
                </ul>
              )}

              {activeRecord.verification && (
                <p className="border-t border-slate-100 pt-3 text-xs text-slate-500">
                  Verification note: {activeRecord.verification}
                </p>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
              {safeExternalUrl(activeRecord.source_url) ? (
                <a
                  href={safeExternalUrl(activeRecord.source_url)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:underline"
                >
                  <span>View Original Source</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : (
                <span />
              )}

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const target = activeRecord;
                    setActiveRecord(null);
                    onAskAssistant(`Tell me more about: ${target.title}`);
                  }}
                  className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800 cursor-pointer"
                >
                  Ask AI Assistant
                </button>
                <button
                  type="button"
                  onClick={() => setActiveRecord(null)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
