import { ArrowUpIcon } from 'lucide-react'
import type { FormEvent, ReactNode } from 'react'
import { Button } from '@/common/components/ui/button'
import { Textarea } from '@/common/components/ui/textarea'
import { VoiceButton } from '@/common/components/voice/VoiceButton'
import { VoiceMessage } from '@/common/components/voice/VoiceMessage'
import { useVoice } from '@/common/hooks/useVoice'
import { MAX_QUESTION_LENGTH, submitOnEnter } from '@/common/utils/questionForm'

type Props = { onSubmit: (event: FormEvent<HTMLFormElement>) => void; children: ReactNode }

export function QuestionBox({ onSubmit, children }: Props) {
  const voice = useVoice()

  return (
    <form
      onSubmit={voice.guard(onSubmit)}
      className="flex flex-col gap-2 rounded-2xl border bg-card p-3 shadow-md focus-within:border-ring"
    >
      <Textarea
        name="question"
        aria-label="Question"
        placeholder="What do you need to know?"
        maxLength={MAX_QUESTION_LENGTH}
        required
        rows={3}
        className="max-h-60 min-h-20 resize-none border-0 bg-transparent text-lg shadow-none focus-visible:ring-0 md:text-lg dark:bg-transparent"
        onKeyDown={submitOnEnter}
      />
      <div className="flex min-h-9 flex-wrap items-center gap-2">
        {children}
        <VoiceButton voice={voice} />
        <Button type="submit" size="icon" className="rounded-xl" aria-label="Send" disabled={voice.isActive}>
          <ArrowUpIcon />
        </Button>
      </div>
      <VoiceMessage voice={voice} />
    </form>
  )
}
