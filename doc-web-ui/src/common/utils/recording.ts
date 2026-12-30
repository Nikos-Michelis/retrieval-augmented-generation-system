import { MessageError } from '../api/errorMessage'

const TYPES = ['audio/webm;codecs=opus', 'audio/mp4']

const MICROPHONE_ERRORS: Record<string, string> = {
  NotAllowedError: 'The microphone is blocked. Allow it for this site in your browser, and try again.',
  NotFoundError: 'No microphone was found. Connect one, and try again.',
  NotReadableError: 'The microphone cannot be used. Close other programs that use it, and try again.',
}

export function release(stream: MediaStream): void {
  for (const track of stream.getTracks()) track.stop()
}

export async function openMicrophone(): Promise<MediaStream> {
  // Browsers leave this out on a page without HTTPS.
  if (!('mediaDevices' in navigator)) throw new MessageError('This browser cannot record your voice here.')
  try {
    return await navigator.mediaDevices.getUserMedia({ audio: true })
  } catch (error) {
    const name = error instanceof DOMException ? error.name : ''
    throw new MessageError(MICROPHONE_ERRORS[name] ?? 'The microphone could not be started. Please try again.')
  }
}

/** Records the microphone into one file, and releases it as soon as the recording ends. */
export function record(stream: MediaStream): { stop: () => void; finished: Promise<Blob> } {
  try {
    const recorder = new MediaRecorder(stream, { mimeType: TYPES.find((type) => MediaRecorder.isTypeSupported(type)) })
    const parts: Blob[] = []
    recorder.addEventListener('dataavailable', ({ data }) => parts.push(data))
    const finished = new Promise<Blob>((resolve) => {
      recorder.addEventListener('stop', () => {
        release(stream)
        resolve(new Blob(parts, { type: recorder.mimeType }))
      })
    })
    recorder.start()
    return { finished, stop: () => recorder.state !== 'inactive' && recorder.stop() }
  } catch {
    release(stream)
    throw new MessageError('This browser cannot record your voice here.')
  }
}
