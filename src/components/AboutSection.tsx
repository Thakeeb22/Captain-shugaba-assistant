import { MapPin, UserRound } from 'lucide-react';
import { useState } from 'react';
import type { PersonProfile, ProjectInfo } from '../types/knowledge';

interface AboutSectionProps {
  person: PersonProfile | null;
  project: ProjectInfo | null;
}

export function AboutSection({ person, project }: AboutSectionProps) {
  const [emblemError, setEmblemError] = useState(false);

  const displayName = person?.display_name || 'Captain Awwal Musa Shugaba';
  const publicSourceName = person?.name_used_in_public_sources || 'Auwal Musa Shugaba';
  const projectLocation = project?.location || "Unguwar Mu'azu, Kaduna State, Nigeria";
  const documentedRole = person?.publicly_documented_role;

  const formatListOrUnavailable = (items?: string[]) =>
    items && items.length > 0
      ? items.join(' · ')
      : 'Verified information is not currently available in the knowledge file.';

  const rows = [
    {
      label: 'Display Name',
      value: displayName,
      isUnavailable: false,
    },
    {
      label: 'Name in Public Sources',
      value: publicSourceName,
      isUnavailable: false,
    },
    {
      label: 'Documented Public Role',
      value: documentedRole?.title
        ? `${documentedRole.title} (Sworn in: ${documentedRole.start_date || '2023-07-27'}). ${documentedRole.status_note || ''}`
        : 'Verified role information is not currently available.',
      isUnavailable: !documentedRole?.title,
    },
    {
      label: 'Identity Note',
      value:
        person?.identity_note ||
        'Public records cited in this portal use the spelling Auwal Musa Shugaba.',
      isUnavailable: false,
    },
    {
      label: 'Biography',
      value:
        person?.biography ||
        'Verified full biographical details are not currently available in the knowledge file.',
      isUnavailable: !person?.biography,
    },
    {
      label: 'Education & Career History',
      value:
        (person?.education?.length || person?.military_or_professional_career?.length)
          ? [...(person?.education ?? []), ...(person?.military_or_professional_career ?? [])].join(' · ')
          : 'Verified educational qualifications and military or professional career history are not currently available in the knowledge file.',
      isUnavailable: !(
        person?.education?.length || person?.military_or_professional_career?.length
      ),
    },
    {
      label: 'Achievements',
      value: formatListOrUnavailable(person?.achievements),
      isUnavailable: !(person?.achievements && person.achievements.length > 0),
    },
  ];

  return (
    <section id="about" className="border-t border-slate-200 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Profile Photograph Placeholder Card */}
          <div className="lg:col-span-4">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
              <div className="flex aspect-square flex-col items-center justify-center bg-gradient-to-b from-slate-100 to-white p-8 text-center">
                {!emblemError ? (
                  <img
                    src="/src/assets/images/portal_official_emblem_1797076560151.jpg"
                    alt="Official portal emblem placeholder"
                    referrerPolicy="no-referrer"
                    onError={() => setEmblemError(true)}
                    className="h-44 w-44 rounded-full border border-slate-200 object-cover shadow-xs"
                  />
                ) : (
                  <div className="flex h-36 w-36 items-center justify-center rounded-full border border-slate-200 bg-white">
                    <UserRound className="h-16 w-16 text-navy-900" aria-hidden="true" />
                  </div>
                )}
                <p className="mt-5 text-xs font-semibold tracking-wider uppercase text-slate-500">
                  Profile Photograph Placeholder
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Verified portrait not yet supplied
                </p>
              </div>

              <div className="border-t border-slate-200 bg-white p-5">
                <h3 className="font-display text-lg font-semibold text-navy-950">
                  {displayName}
                </h3>
                {documentedRole?.title && (
                  <p className="mt-1 text-xs leading-relaxed text-sky-800">
                    {documentedRole.title} (Sworn in {documentedRole.start_date})
                  </p>
                )}
                <div className="mt-2 flex items-start gap-2 text-xs text-slate-600">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-500" aria-hidden="true" />
                  <span>Project Location: {projectLocation}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Structured Official Profile Definition List */}
          <div className="lg:col-span-8">
            <p className="text-xs font-semibold tracking-widest uppercase text-sky-700">
              Documented Profile
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-navy-950 sm:text-3xl">
              About {displayName}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
              Information below reflects documented facts currently available in the
              portal knowledge base, distinguishing verified historical records from
              fields awaiting official documentation.
            </p>

            <dl className="mt-8 divide-y divide-slate-200 border-t border-b border-slate-200">
              {rows.map((row) => (
                <div
                  key={row.label}
                  className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:gap-6"
                >
                  <dt className="text-sm font-semibold text-navy-950 sm:col-span-4">
                    {row.label}
                    {row.isUnavailable && (
                      <span className="mt-1 block text-xs font-normal text-slate-400">
                        Not Yet Available
                      </span>
                    )}
                  </dt>
                  <dd
                    className={`text-sm leading-relaxed sm:col-span-8 ${
                      row.isUnavailable ? 'text-slate-500' : 'text-slate-700'
                    }`}
                  >
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
