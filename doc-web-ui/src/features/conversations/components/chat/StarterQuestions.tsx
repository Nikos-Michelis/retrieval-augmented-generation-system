import { Button } from '@/common/components/ui/button'

type Props = { questions: string[]; onAsk: (question: string) => void }

export function StarterQuestions({ questions, onAsk }: Props) {
  return (
    <ul aria-label="Suggestions" className="flex flex-wrap justify-center gap-2 px-4">
      {questions.map((question) => (
        <li key={question}>
          <Button variant="outline" size="sm" className="rounded-full bg-card" onClick={() => onAsk(question)}>
            {question}
          </Button>
        </li>
      ))}
    </ul>
  )
}
