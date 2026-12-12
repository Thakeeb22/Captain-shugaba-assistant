import { Globe, Mail, MapPin, Phone } from 'lucide-react';
import type { PersonProfile, ProjectInfo } from '../types/knowledge';

interface ContactSectionProps {
  person: PersonProfile | null;
  project: ProjectInfo | null;
  onAskAssistant: (question: string) => void;
}

export function ContactSection({
  person,
  project,
  onAskAssistant,
}: ContactSectionProps) {
  const projectLocation = project?.location || "Unguwar Mu'azu, Kaduna State, Nigeria";
  const details = person?.contact_details ?? [];

  const findContact = (keywords: string[]) =>
    details.find((item) =>
      keywords.some(
        (kw) =>
          item.type?.toLowerCase().includes(kw) ||
          item.label?.toLowerCase().includes(kw)
      )
    )?.value;

  const telephone = findContact(['phone', 'tel', 'mobile']);
  const email = findContact(['email', 'mail']);
  const social = findContact(['social', 'facebook', 'twitter', 'instagram', 'linkedin']);

  return (
    <section id="contact" className="border-t border-slate-200 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-widest uppercase text-sky-700">
              Official Channels
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-navy-950 sm:text-3xl">
              Contact Information
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Contact fields below reflect verified information currently stored in
              knowledge.json. Where official office contact details have not yet been
              supplied, fields are marked accordingly without guesswork.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onAskAssistant('Are there verified office contact details available?')}
                className="rounded-lg bg-navy-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-navy-800 whitespace-nowrap cursor-pointer"
              >
                Ask Assistant About Contact
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-6">
                <div className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-gold-500 shrink-0" aria-hidden="true" />
                  <h3 className="text-sm font-semibold text-navy-950">Project Location</h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-700">
                  {projectLocation}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-6">
                <div className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-gold-500 shrink-0" aria-hidden="true" />
                  <h3 className="text-sm font-semibold text-navy-950">Telephone Number</h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {telephone || 'Not currently available in knowledge.json'}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-6">
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-gold-500 shrink-0" aria-hidden="true" />
                  <h3 className="text-sm font-semibold text-navy-950">Email Address</h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {email || 'Not currently available in knowledge.json'}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-6">
                <div className="flex items-center gap-2.5">
                  <Globe className="h-4 w-4 text-gold-500 shrink-0" aria-hidden="true" />
                  <h3 className="text-sm font-semibold text-navy-950">
                    Social Media Accounts
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {social || 'Not currently available in knowledge.json'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
