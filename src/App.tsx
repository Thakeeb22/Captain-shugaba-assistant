import { useCallback, useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { ChatSection } from './components/ChatSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { InformationSection } from './components/InformationSection';
import { fetchPublicKnowledge } from './services/api';
import type { PortalKnowledgeData } from './types/knowledge';

const EMPTY_KNOWLEDGE: PortalKnowledgeData = {
  project: null,
  person: null,
  public_records: [],
  activities: [],
  programmes: [],
  announcements: [],
  frequently_asked_questions: [],
  identity_and_accuracy_notes: [],
};

export default function App() {
  const [knowledge, setKnowledge] = useState<PortalKnowledgeData>(EMPTY_KNOWLEDGE);
  const [loadingKnowledge, setLoadingKnowledge] = useState(true);
  const [chatFocusTrigger, setChatFocusTrigger] = useState(0);
  const [prefillQuestion, setPrefillQuestion] = useState<{
    text: string;
    seq: number;
  } | null>(null);

  const loadPublicPortal = useCallback(async () => {
    setLoadingKnowledge(true);
    try {
      const data = await fetchPublicKnowledge();
      setKnowledge(data);
    } catch (err) {
      console.error('Failed to fetch public knowledge:', (err as Error).message);
    } finally {
      setLoadingKnowledge(false);
    }
  }, []);

  useEffect(() => {
    loadPublicPortal();
  }, [loadPublicPortal]);

  const scrollToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleStartChat = () => {
    scrollToSection('chat');
    setChatFocusTrigger((n) => n + 1);
  };

  const handleAskAssistant = (question: string) => {
    setPrefillQuestion((prev) => ({
      text: question,
      seq: (prev?.seq ?? 0) + 1,
    }));
    handleStartChat();
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header onStartChat={handleStartChat} onNavigateSection={scrollToSection} />

      <main className="flex-1">
        <HeroSection
          onStartConversation={handleStartChat}
          onLearnMore={() => scrollToSection('about')}
        />

        <ChatSection
          focusTrigger={chatFocusTrigger}
          prefillQuestion={prefillQuestion}
        />

        <AboutSection
          person={knowledge.person}
          project={knowledge.project}
        />

        <InformationSection
          knowledge={knowledge}
          loading={loadingKnowledge}
          onAskAssistant={handleAskAssistant}
        />

        <ContactSection
          person={knowledge.person}
          project={knowledge.project}
          onAskAssistant={handleAskAssistant}
        />
      </main>

      <Footer
        project={knowledge.project}
        person={knowledge.person}
        onNavigateSection={scrollToSection}
      />
    </div>
  );
}
