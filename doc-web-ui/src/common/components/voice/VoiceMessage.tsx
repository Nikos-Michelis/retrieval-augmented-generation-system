import type { ReactNode } from 'react'
import type { useVoice } from '@/common/hooks/useVoice'

type Props = { voice: ReturnType<typeof useVoice>; children?: ReactNode }

const PLACES = {
  device: 'Your voice is turned into text on this device.',
  browser:
    'Your browser turns your voice into text. It may send the recording to its maker, such as Google, Microsoft or Apple.',
  api: null,
} as const

/** What happens with the recording. The children stand here when there is nothing to say. */
export function VoiceMessage({ voice: { phase, error, place }, children }: Props) {
  if (error) {
    return (
      <p role="alert" className="text-center text-xs font-medium">
        {error}
      </p>
    )
  }
  const text = {
    idle: null,
    starting: 'Allow the microphone in your browser.',
    recording: place ? PLACES[place] : null,
    transcribing: 'Turning your voice into text…',
  }[phase]

  return (
    <>
      <div role="status" className="text-center text-xs text-balance text-muted-foreground empty:hidden">
        {text ?? children}
      </div>
      {/* The sound line says this to people who see it. */}
      <span role="status" className="sr-only">
        {phase === 'recording' ? 'Recording. Press Escape to cancel.' : null}
      </span>
    </>
  )
}
