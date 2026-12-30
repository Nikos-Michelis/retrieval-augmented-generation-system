import { Skeleton } from '@/common/components/ui/skeleton'
import type { Citation } from '../../api/answer'
import type { Turn as TurnData } from '../../api/history'
import { Sources } from './Sources'

type Props = { turn: TurnData; showFileNames: boolean; onOpenSource: (citation: Citation) => void }

export function Turn({ turn: { question, answer, error }, showFileNames, onOpenSource }: Props) {
  return (
    <div className="flex flex-col gap-5">
      <p className="ml-auto max-w-[85%] rounded-2xl bg-muted px-4 py-2.5 break-words whitespace-pre-wrap">
        <span className="sr-only">You asked: </span>
        {question}
      </p>
      {answer ? (
        <div className="flex flex-col gap-3">
          <p className="leading-relaxed break-words whitespace-pre-wrap">
            {answer.text || 'The answer was not found in the documents.'}
          </p>
          {answer.citations.length > 0 ? (
            <Sources citations={answer.citations} showFileNames={showFileNames} onOpen={onOpenSource} />
          ) : null}
        </div>
      ) : null}
      {error ? <p role="alert">{error}</p> : null}
      {!answer && !error ? (
        <div role="status" aria-label="Looking for the answer" className="flex flex-col gap-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/5" />
        </div>
      ) : null}
    </div>
  )
}
