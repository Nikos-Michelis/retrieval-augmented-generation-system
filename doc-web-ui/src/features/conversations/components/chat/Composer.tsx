import { ArrowUpIcon } from 'lucide-react'
import type { FormEvent } from 'react'
import { Button } from '@/common/components/ui/button'
import { Textarea } from '@/common/components/ui/textarea'
import { VoiceButton } from '@/common/components/voice/VoiceButton'
import { VoiceMessage } from '@/common/components/voice/VoiceMessage'
import { useVoice } from '@/common/hooks/useVoice'
import { AI_DISCLAIMER } from '@/common/utils/disclaimer'
import { MAX_QUESTION_LENGTH, submitOnEnter } from '@/common/utils/questionForm'

type Props = {
  isAnswering: boolean
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

export function Composer({ isAnswering, onSubmit }: Props) {
  const voice = useVoice()

  return (
    <form onSubmit={voice.guard(onSubmit)} className="mx-auto flex w-full max-w-3xl flex-col gap-2 px-4 pb-4 lg:px-6">
      <div className="flex flex-wrap items-end gap-2 rounded-2xl border bg-card p-2 shadow-sm focus-within:border-ring">
        <Textarea
          name="question"
          aria-label="Question"
          placeholder="Ask a question"
          maxLength={MAX_QUESTION_LENGTH}
          required
          rows={1}
          // On its own row while the sound line needs the space, or with very large text.
          className={`max-h-48 min-h-9 min-w-[min(100%,8rem)] touch:min-h-11 touch:py-2.5 resize-none border-0 bg-transparent shadow-none focus-visible:ring-0 dark:bg-transparent ${voice.phase === 'recording' ? 'basis-full' : 'flex-1'}`}
          onKeyDown={submitOnEnter}
        />
        <VoiceButton voice={voice} />
        <Button
          type="submit"
          size="icon"
          className="rounded-xl"
          aria-label="Send"
          disabled={isAnswering || voice.isActive}
        >
          <ArrowUpIcon />
        </Button>
      </div>
      <VoiceMessage voice={voice}>{AI_DISCLAIMER}</VoiceMessage>
    </form>
  )
}
