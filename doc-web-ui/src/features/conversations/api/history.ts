import { queryOptions } from '@tanstack/react-query'
import { isDemo } from '@/common/api/client'
import type { Answer, Scope } from './answer'

/** A question with its answer or error. With neither, the answer is on its way. */
export type Turn = { id: string; question: string; answer?: Answer; error?: string }

/** One per topic: a document's id, a projectTopic, or ALL_DOCUMENTS. */
export type Conversation = { topic: string; title: string; turns: Turn[] }

export const ALL_DOCUMENTS = 'all'

const PROJECT_PREFIX = 'project:'

export const projectTopic = (projectId: string): string => PROJECT_PREFIX + projectId

/** Which documents a conversation searches. Without an id, all of them. */
export function scopeOf(topic: string): Scope {
  if (topic === ALL_DOCUMENTS) return {}
  return topic.startsWith(PROJECT_PREFIX) ? { projectId: topic.slice(PROJECT_PREFIX.length) } : { documentId: topic }
}

// The API stores no conversations, so they live in this browser tab until it closes.
const STORAGE_KEY = `doc-web-ui.conversations.${isDemo ? 'demo' : 'api'}.v2`

function loadConversations(): Conversation[] | null {
  const stored = sessionStorage.getItem(STORAGE_KEY)
  if (!stored) return null
  const conversations: Conversation[] = JSON.parse(stored)
  return conversations.map((conversation) => ({
    ...conversation,
    turns: conversation.turns.map((turn) =>
      turn.answer || turn.error ? turn : { ...turn, error: 'The page was closed before the answer arrived.' },
    ),
  }))
}

export function saveConversations(conversations: Conversation[]): void {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(conversations))
}

export const historyQuery = queryOptions({
  queryKey: ['conversations'],
  queryFn: async (): Promise<Conversation[]> =>
    loadConversations() ?? (import.meta.env.DEV && isDemo ? (await import('./demoHistory')).demoHistory : []),
  staleTime: Infinity,
  gcTime: 0,
})
