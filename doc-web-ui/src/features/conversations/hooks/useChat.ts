import { useEffect, useRef, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { pendingQuestion } from '@/common/utils/pendingQuestion'
import { readQuestion } from '@/common/utils/questionForm'
import { useConversations } from '../context/ConversationsContext'

export function useChat(topic: string, title: string) {
  const { conversations, ask } = useConversations()
  const navigate = useNavigate()
  const location = useLocation()
  const handledKey = useRef<string>(null)
  const turns = conversations.find((conversation) => conversation.topic === topic)?.turns ?? []
  const last = turns.at(-1)
  const isAnswering = last !== undefined && !last.answer && !last.error

  // A question from the home page. It is asked once, and leaves the history entry so that a reload does not repeat it.
  useEffect(() => {
    const question = pendingQuestion(location.state)
    if (!question || handledKey.current === location.key) return
    handledKey.current = location.key
    ask({ topic, title, question })
    void navigate(location.pathname + location.search, { replace: true, state: null })
  }, [ask, location, navigate, title, topic])

  function askNow(question: string): void {
    if (!isAnswering) ask({ topic, title, question })
  }

  function submit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    const question = readQuestion(event.currentTarget)
    if (isAnswering || !question) return
    askNow(question)
    event.currentTarget.reset()
  }

  return { turns, isAnswering, askNow, submit }
}
