export type KnowledgeLanguage = 'en' | 'ha';

export interface ProjectInfo {
  name?: string;
  location?: string;
  purpose?: string;
}

export interface DocumentedRole {
  title?: string;
  start_date?: string;
  end_date?: string | null;
  status_note?: string;
}

export interface PersonProfile {
  display_name?: string;
  name_used_in_public_sources?: string;
  identity_note?: string;
  publicly_documented_role?: DocumentedRole;
  biography?: string | null;
  date_of_birth?: string | null;
  place_of_birth?: string | null;
  education?: string[];
  military_or_professional_career?: string[];
  family_information?: string[];
  achievements?: string[];
  contact_details?: Array<{
    label?: string;
    value?: string;
    type?: string;
  }>;
}

export interface PublicRecord {
  id: string;
  category: string;
  title: string;
  date?: string;
  summary: string;
  details?: string[];
  source_name?: string;
  source_url?: string;
  source_type?: string;
  verification?: string;
}

export interface FaqEntry {
  question: string;
  answer: string;
  source_ids?: string[];
}

export interface PortalKnowledgeData {
  project: ProjectInfo | null;
  person: PersonProfile | null;
  public_records: PublicRecord[];
  activities: Array<{ id?: string; title?: string; summary?: string; date?: string }>;
  programmes: Array<{ id?: string; title?: string; summary?: string; date?: string }>;
  announcements: Array<{ id?: string; title?: string; summary?: string; date?: string }>;
  frequently_asked_questions: FaqEntry[];
  identity_and_accuracy_notes: string[];
}

export interface ChatSource {
  id: string;
  title: string;
  category: string;
  source_name?: string;
  date?: string;
}

export interface ChatTurn {
  id: string;
  role: 'user' | 'model';
  text: string;
  language?: KnowledgeLanguage;
  followUpQuestions?: string[];
  sources?: ChatSource[];
}
