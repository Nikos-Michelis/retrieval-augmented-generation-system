import type { Citation } from '../../api/answer'
import { useChat } from '../../hooks/useChat'
import { Composer } from './Composer'
import { StarterQuestions } from './StarterQuestions'
import { Turn } from './Turn'

type Props = {
  topic: string
  title: string
  greeting: string
  /** Stands under the greeting. */
  note?: string
  starters?: string[]
  showFileNames: boolean
  onOpenSource: (citation: Citation) => void
}

export function Chat({ topic, title, greeting, note, starters, showFileNames, onOpenSource }: Props) {
  const { turns, isAnswering, askNow, submit } = useChat(topic, title)
  const composer = <Composer isAnswering={isAnswering} onSubmit={submit} />

  if (turns.length === 0) {
    return (
      <div className="flex flex-1 flex-col justify-center gap-6 pb-16">
        <div className="px-4 text-center">
          <h2 className="text-2xl font-medium tracking-tight text-balance break-words">{greeting}</h2>
          {note ? <p className="mt-2 text-sm text-balance text-muted-foreground">{note}</p> : null}
        </div>
        {composer}
        {starters?.length ? <StarterQuestions questions={starters} onAsk={askNow} /> : null}
      </div>
    )
  }

  return (
    <>
      {/* Reversed, so the browser keeps the newest message in view without a script. */}
      <div className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto">
        <div
          role="log"
          aria-label="Conversation"
          className="mx-auto mb-auto flex w-full max-w-3xl flex-col gap-8 p-4 lg:p-6"
        >
          {turns.map((turn) => (
            <Turn key={turn.id} turn={turn} showFileNames={showFileNames} onOpenSource={onOpenSource} />
          ))}
        </div>
      </div>
      {composer}
    </>
  )
}
