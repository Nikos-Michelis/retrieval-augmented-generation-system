import { answerTo, POLICY_ID, SECURITY_ID } from '@/common/api/demo/data'
import { toAnswer } from './answer'
import type { Conversation, Turn } from './history'

function answered(id: string, question: string, documentId: string): Turn {
  return { id, question, answer: toAnswer(answerTo(question, { documentId })) }
}

export const demoHistory: Conversation[] = [
  {
    topic: POLICY_ID,
    title: 'work-from-home-policy.pdf',
    turns: [
      answered('demo-1', 'How many days can I work from home?', POLICY_ID),
      answered('demo-2', 'What equipment do I get?', POLICY_ID),
    ],
  },
  {
    topic: SECURITY_ID,
    title: 'information-security-guidelines.pdf',
    turns: [answered('demo-3', 'What do I do with a suspicious email?', SECURITY_ID)],
  },
]
