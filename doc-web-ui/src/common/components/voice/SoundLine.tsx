import { LiveWaveform } from '../ui/live-waveform'

/** Dots that rise into bars with the voice. For people who ask for less motion, a word instead. */
export function SoundLine({ stream }: { stream: MediaStream | undefined }) {
  return (
    <>
      <span className="hidden px-2 text-sm text-muted-foreground motion-reduce:inline">Recording</span>
      <LiveWaveform
        active
        stream={stream}
        mode="scrolling"
        height={32}
        barWidth={3}
        barHeight={3}
        barGap={4}
        historySize={32}
        updateRate={80}
        smoothingTimeConstant={0.5}
        sensitivity={1.5}
        fadeEdges={false}
        aria-hidden="true"
        data-slot="sound-line"
        className="mx-2 min-w-0 flex-1 text-muted-foreground motion-reduce:hidden"
      />
    </>
  )
}
