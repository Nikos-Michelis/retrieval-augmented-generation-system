import { LoaderCircleIcon, MicIcon, SquareIcon, XIcon } from 'lucide-react'
import type { useVoice } from '@/common/hooks/useVoice'
import { Button } from '../ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip'
import { SoundLine } from './SoundLine'

const LABELS = {
  idle: 'Ask with your voice',
  starting: 'Waiting for the microphone',
  recording: 'Stop recording',
  transcribing: 'Turning your voice into text',
} as const

const ICONS = {
  idle: <MicIcon />,
  starting: <LoaderCircleIcon className="animate-spin" />,
  recording: <SquareIcon className="fill-current" />,
  transcribing: <LoaderCircleIcon className="animate-spin" />,
} as const

const COUNTDOWN_SECONDS = 10

/** Belongs inside the form of a question box. While it records, it takes the free space of its row. */
export function VoiceButton({ voice }: { voice: ReturnType<typeof useVoice> }) {
  const { phase, secondsLeft, stream, start, stop, cancel } = voice
  const isRecording = phase === 'recording'
  const isBusy = phase === 'starting' || phase === 'transcribing'

  return (
    <div className={`ml-auto flex min-w-0 items-center justify-end gap-1 ${isRecording ? 'flex-1' : ''}`}>
      {isRecording ? <SoundLine stream={stream} /> : null}
      {isRecording && secondsLeft <= COUNTDOWN_SECONDS ? (
        <span role="timer" className="px-1 text-sm whitespace-nowrap tabular-nums">
          {secondsLeft} s left
        </span>
      ) : null}
      {phase !== 'idle' ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="rounded-xl text-muted-foreground"
              aria-label="Cancel recording"
              onClick={cancel}
            >
              <XIcon />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Cancel (Esc)</TooltipContent>
        </Tooltip>
      ) : null}
      <Tooltip>
        <TooltipTrigger asChild>
          {/* aria-disabled and not disabled, so that it keeps its tooltip and the focus. */}
          <Button
            type="button"
            variant={isRecording ? 'secondary' : 'ghost'}
            size="icon"
            className="rounded-xl aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
            aria-label={LABELS[phase]}
            aria-disabled={isBusy}
            onClick={({ currentTarget: { form } }) => {
              if (isBusy) return
              if (isRecording) stop()
              else if (form) void start(form)
            }}
          >
            {ICONS[phase]}
          </Button>
        </TooltipTrigger>
        <TooltipContent>{LABELS[phase]}</TooltipContent>
      </Tooltip>
    </div>
  )
}
