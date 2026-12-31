import { useMutation, useSuspenseQuery } from '@tanstack/react-query'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { errorMessage } from '@/common/api/errorMessage'
import { askQuestion } from '../api/answer'
import { historyQuery, saveConversations, scopeOf, type Conversation, type Turn } from '../api/history'

type Question = { topic: string; title: string; question: string }

type ConversationsValue = {
  /** The last one used comes first. */
  conversations: Conversation[]
  ask: (question: Question) => void
  forget: (topic: string) => void
}

const ConversationsContext = createContext<ConversationsValue | null>(null)

export function ConversationsProvider({ children }: { children: ReactNode }) {
  const { data } = useSuspenseQuery(historyQuery)
  const [conversations, setConversations] = useState(data)

  useEffect(() => saveConversations(conversations), [conversations])

  function finishTurn(topic: string, id: string, result: Partial<Turn>): void {
    setConversations((current) =>
      current.map((conversation) =>
        conversation.topic === topic
          ? {
              ...conversation,
              turns: conversation.turns.map((turn) => (turn.id === id ? { ...turn, ...result } : turn)),
            }
          : conversation,
      ),
    )
  }

  // Here and not in the chat, so that an answer still arrives after the user opens another document.
  const { mutate } = useMutation({
    mutationFn: ({ topic, question }: Question & { id: string }) => askQuestion(question, scopeOf(topic)),
    onSuccess: (answer, { topic, id }) => finishTurn(topic, id, { answer }),
    onError: (error, { topic, id }) => finishTurn(topic, id, { error: errorMessage(error) }),
  })

  function ask({ topic, title, question }: Question): void {
    const id = crypto.randomUUID()
    setConversations((current) => {
      const turns = current.find((conversation) => conversation.topic === topic)?.turns ?? []
      return [
        { topic, title, turns: [...turns, { id, question }] },
        ...current.filter((conversation) => conversation.topic !== topic),
      ]
    })
    mutate({ topic, title, question, id })
  }

  function forget(topic: string): void {
    setConversations((current) => current.filter((conversation) => conversation.topic !== topic))
  }

  return <ConversationsContext value={{ conversations, ask, forget }}>{children}</ConversationsContext>
}

export function useConversations(): ConversationsValue {
  const value = useContext(ConversationsContext)
  if (!value) throw new Error('useConversations must be used inside <ConversationsProvider>')
  return value
}
