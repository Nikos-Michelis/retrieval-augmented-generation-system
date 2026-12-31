import { apiClient, isDemo } from '@/common/api/client'

type Passage = {
  documentId: string
  fileName: string
  page: number
  section: string | null
  content: string
  /** Only in the demo data. */
  projectName?: string
}

export type Citation = Passage & { number: number }

export type Answer = { text: string; citations: Citation[] }

type AnswerResponse = { answer: string | null; sources: number[] | null; passages: Passage[] }

/** Limits a question to one document, or to one project with the general documents. */
export type Scope = { documentId?: string; projectId?: string }

/** The API always searches all documents, so only the demo data can limit a question. */
export const canLimitQuestions: boolean = isDemo

export function toAnswer({ answer, sources, passages }: AnswerResponse): Answer {
  // The model writes the source numbers (1-based), so one may point at no passage.
  const citations = [...new Set(sources)].flatMap((number) => {
    const passage = passages[number - 1]
    return passage ? [{ ...passage, number }] : []
  })
  return { text: answer?.trim() ?? '', citations }
}

export async function askQuestion(question: string, scope: Scope): Promise<Answer> {
  if ((scope.documentId || scope.projectId) && !canLimitQuestions) throw new Error('The API cannot limit a question')
  return toAnswer((await apiClient.post<AnswerResponse>('/search/answers', { question, ...scope })).data)
}
