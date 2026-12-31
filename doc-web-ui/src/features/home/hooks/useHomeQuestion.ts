import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { readQuestion } from '@/common/utils/questionForm'

export const ALL_PROJECTS = 'all'

/** Opens the conversation of the chosen project, which then asks the question. */
export function useHomeQuestion() {
  const navigate = useNavigate()
  const [projectId, setProjectId] = useState(ALL_PROJECTS)

  function ask(question: string): void {
    void navigate(projectId === ALL_PROJECTS ? '/search' : `/projects/${projectId}`, { state: { question } })
  }

  function submit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    const question = readQuestion(event.currentTarget)
    if (question) ask(question)
  }

  return { projectId, setProjectId, ask, submit }
}
