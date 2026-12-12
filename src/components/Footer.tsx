import type { PersonProfile, ProjectInfo } from '../types/knowledge';

interface FooterProps {
  project: ProjectInfo | null;
  person: PersonProfile | null;
  onNavigateSection: (sectionId: string) => void;
}

export function Footer({ project, person, onNavigateSection }: FooterProps) {
  const displayName = person?.display_name || 'Captain Awwal Musa Shugaba';
  const projectLocation = project?.location || "Unguwar Mu'azu, Kaduna State, Nigeria";
  const contactItems = person?.contact_details ?? [];

  return (
    <footer className="border-t border-navy-800 bg-navy-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <img
                src="/src/assets/images/portal_official_emblem_1797076560151.jpg"
                alt="Official emblem"
                referrerPolicy="no-referrer"
                className="h-9 w-9 rounded-full border border-navy-700 object-cover"
              />
              <div>
                <p className="font-display text-base font-semibold text-white">
                  {displayName}
                </p>
                <p className="text-xs text-sky-200">AI Information Assistant</p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-slate-400">
              {project?.purpose ||
                'Official public information portal providing answers based on documented, publicly available records.'}
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-gold-400">
              Navigation
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {[
                { label: 'Home', id: 'home' },
                { label: 'About', id: 'about' },
                { label: 'Information', id: 'information' },
                { label: 'AI Assistant', id: 'chat' },
                { label: 'Contact', id: 'contact' },
              ].map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateSection(item.id);
                    }}
                    className="text-slate-300 transition-colors hover:text-white"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-gold-400">
              Project &amp; Contact
            </h3>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-300">
              <li>Project Location: {projectLocation}</li>
              {contactItems.length > 0 ? (
                contactItems.map((item, idx) => (
                  <li key={idx}>
                    {item.label ? `${item.label}: ` : ''}
                    {item.value}
                  </li>
                ))
              ) : (
                <li className="text-slate-400">
                  Direct office contact details are not currently published.
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-navy-800 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>
            &copy; {new Date().getFullYear()} {displayName} Information Portal. All rights
            reserved.
          </p>
          <p>{projectLocation}</p>
        </div>
      </div>
    </footer>
  );
}
