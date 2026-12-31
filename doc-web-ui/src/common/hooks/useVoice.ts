import { useEffect, useEffectEvent, useRef, useState, type FormEvent } from 'react'
import { errorMessage } from '../api/errorMessage'
import { listen, MAX_RECORDING_SECONDS } from '../api/speech'
import { addToQuestion, focusQuestion } from '../utils/questionForm'

type Phase = 'idle' | 'starting' | 'recording' | 'transcribing'
type Listening = Awaited<ReturnType<typeof listen>>

/** Listens to a question and puts its words in the question box. The user checks it there and sends it. */
export function useVoice() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [listening, setListening] = useState<Listening>()
  const [seconds, setSeconds] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const current = useRef<Listening>(null)
  const box = useRef<HTMLFormElement>(null)
  // Goes up when the user cancels or leaves, so that what was still starting then is dropped.
  const attempt = useRef(0)

  function drop(): void {
    attempt.current += 1
    const dropped = current.current
    current.current = null
    dropped?.cancel()
  }

  useEffect(() => drop, [])

  function stop(): void {
    current.current?.stop()
    setPhase('transcribing')
  }

  const stopAtTheEnd = useEffectEvent(stop)

  useEffect(() => {
    if (phase !== 'recording') return
    const startedAt = Date.now()
    const timer = setInterval(() => {
      const passed = Math.floor((Date.now() - startedAt) / 1000)
      setSeconds(Math.min(passed, MAX_RECORDING_SECONDS))
      if (passed >= MAX_RECORDING_SECONDS) stopAtTheEnd()
    }, 250)
    return () => clearInterval(timer)
  }, [phase])

  async function start(form: HTMLFormElement): Promise<void> {
    setError(null)
    box.current = form
    setSeconds(0)
    setPhase('starting')
    const id = ++attempt.current
    try {
      const started = await listen()
      // Nobody waits for the text of a cancelled one, so its end is not an error.
      if (attempt.current !== id) {
        started.text.catch(() => undefined)
        return started.cancel()
      }
      current.current = started
      setListening(started)
      setPhase('recording')
      const text = await started.text
      if (attempt.current !== id) return
      current.current = null
      setPhase('idle')
      addToQuestion(form, text)
    } catch (failure) {
      if (attempt.current !== id) return
      current.current = null
      setPhase('idle')
      setError(errorMessage(failure))
    }
  }

  function cancel(): void {
    drop()
    setPhase('idle')
    if (box.current) focusQuestion(box.current)
  }

  const cancelOnEscape = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === 'Escape') cancel()
  })

  useEffect(() => {
    if (phase === 'idle') return
    const listener = (event: KeyboardEvent) => cancelOnEscape(event)
    // Before the tooltips, which also close on Escape and stop it there.
    window.addEventListener('keydown', listener, { capture: true })
    return () => window.removeEventListener('keydown', listener, { capture: true })
  }, [phase])

  const isActive = phase !== 'idle'

  /** Enter in the question box also submits, so a disabled button is not enough. */
  function guard(submit: (event: FormEvent<HTMLFormElement>) => void) {
    return (event: FormEvent<HTMLFormElement>): void => {
      if (isActive) return event.preventDefault()
      setError(null)
      submit(event)
    }
  }

  return {
    phase,
    isActive,
    secondsLeft: MAX_RECORDING_SECONDS - seconds,
    stream: listening?.stream,
    place: listening?.place,
    error,
    start,
    stop,
    cancel,
    guard,
  }
}
