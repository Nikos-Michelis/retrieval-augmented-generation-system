import { prepareRecognition } from '../utils/recognition'
import { openMicrophone, record, release } from '../utils/recording'
import { apiClient } from './client'
import { MessageError } from './errorMessage'

/** The switch: set this to true when the API has POST /speech/transcriptions. Until then, the browser does it. */
const hasSpeechApi: boolean = false

export const MAX_RECORDING_SECONDS = 60

type Listening = {
  /** For the line that moves with the voice. */
  stream: MediaStream
  /** Where the voice is turned into text. */
  place: 'device' | 'browser' | 'api'
  stop: () => void
  cancel: () => void
  text: Promise<string>
}

/** Sends the recording as one file, the part named "file", and returns the text. The path is a proposal. */
async function transcribe(recording: Blob): Promise<string> {
  if (recording.size === 0) throw new MessageError('Nothing was recorded. Please try again.')
  const form = new FormData()
  // Safari records MP4, and the other browsers WebM.
  form.append('file', recording, recording.type.startsWith('audio/mp4') ? 'question.mp4' : 'question.webm')
  const { data } = await apiClient.post<{ text: string }>('/speech/transcriptions', form)
  if (!data.text.trim()) throw new MessageError('No words were heard. Please try again.')
  return data.text.trim()
}

async function listenWithApi(): Promise<Listening> {
  const stream = await openMicrophone()
  const { stop, finished } = record(stream)
  let isCancelled = false
  const cancel = () => {
    isCancelled = true
    stop()
  }
  return { stream, place: 'api', stop, cancel, text: finished.then((sound) => (isCancelled ? '' : transcribe(sound))) }
}

async function listenWithBrowser(): Promise<Listening> {
  const { isOnDevice, recognize } = await prepareRecognition()
  const stream = await openMicrophone()
  try {
    const [track] = stream.getAudioTracks()
    if (!track) throw new MessageError('No microphone was found. Connect one, and try again.')
    const { text, stop, cancel } = recognize(track)
    return {
      stream,
      place: isOnDevice ? 'device' : 'browser',
      stop,
      cancel: () => {
        cancel()
        release(stream)
      },
      text: text.finally(() => release(stream)),
    }
  } catch (error) {
    release(stream)
    throw error
  }
}

/** Opens the microphone and listens until stop() or cancel(). The microphone is released after that. */
export const listen = hasSpeechApi ? listenWithApi : listenWithBrowser
