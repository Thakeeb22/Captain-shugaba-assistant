import type {
  ChatSource,
  KnowledgeLanguage,
  PortalKnowledgeData,
} from '../types/knowledge';

async function parseJsonResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof (data as { error?: string }).error === 'string'
        ? (data as { error: string }).error
        : `Request failed with status ${res.status}`;
    throw new Error(message);
  }
  return data as T;
}

export async function fetchPublicKnowledge(): Promise<PortalKnowledgeData> {
  const res = await fetch('/api/knowledge', {
    headers: { Accept: 'application/json' },
  });
  return parseJsonResponse<PortalKnowledgeData>(res);
}

export async function sendChatMessage(params: {
  message: string;
  history: Array<{ role: 'user' | 'model'; text: string }>;
  preferredLanguage?: KnowledgeLanguage;
}): Promise<{
  reply: string;
  language: KnowledgeLanguage;
  followUpQuestions: string[];
  sources: ChatSource[];
}> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return parseJsonResponse(res);
}
