import { MessageError } from '../api/errorMessage'

const LANGUAGE = 'en-US'
/** How long the browser may take for the last words, after the user stops. */
const LAST_WORDS_MS = 8000

// TypeScript does not know these parts of the Web Speech API yet.
type Options = { langs: string[]; processLocally: boolean; quality: string }
type Recognition = EventTarget & {
  lang: string
  continuous: boolean
  interimResults: boolean
  processLocally?: boolean
  start: (track: MediaStreamTrack) => void
  stop: () => void
  abort: () => void
}
type RecognitionClass = {
  new (): Recognition
  available?: (options: Options) => Promise<string>
  install?: (options: Options) => Promise<boolean>
}

const NO_WORDS = 'No words were heard. Please try again.'
// Edge does this: it notices a voice, and then gives empty results.
const EMPTY = 'This browser heard you, but gave no words back. Please try again, or use Chrome.'

const ERRORS: Record<string, string> = {
  'no-speech': NO_WORDS,
  'audio-capture': 'The microphone cannot be used. Close other programs that use it, and try again.',
  'not-allowed': 'Your browser does not allow speech recognition here.',
  'service-not-allowed': 'Your browser does not allow speech recognition here.',
  'language-not-supported': 'This browser cannot turn English speech into text.',
  network: 'This browser could not reach its speech service. Check your connection, or use Chrome.',
}

function findClass(): RecognitionClass | undefined {
  const { SpeechRecognition, webkitSpeechRecognition } = window as {
    SpeechRecognition?: RecognitionClass
    webkitSpeechRecognition?: RecognitionClass
  }
  return SpeechRecognition ?? webkitSpeechRecognition
}

/** If the voice can stay on this device. If only the language pack is missing, it is there for a next time. */
async function canStayOnDevice(speech: RecognitionClass): Promise<boolean> {
  const options = { langs: [LANGUAGE], processLocally: true, quality: 'dictation' }
  try {
    const state = await speech.available?.(options)
    if (state === 'downloadable') speech.install?.(options).catch(() => undefined)
    return state === 'available'
  } catch {
    return false
  }
}

/** Finds out what the browser can do, before the microphone opens. */
export async function prepareRecognition() {
  const speech = findClass()
  if (!speech) throw new MessageError('This browser cannot turn your voice into text. Please use Chrome.')
  const isOnDevice = await canStayOnDevice(speech)
  return { isOnDevice, recognize: (track: MediaStreamTrack) => recognize(new speech(), track, isOnDevice) }
}

function recognize(recognition: Recognition, track: MediaStreamTrack, isOnDevice: boolean) {
  recognition.lang = LANGUAGE
  recognition.continuous = true
  recognition.interimResults = true
  if (isOnDevice) recognition.processLocally = true

  let words = ''
  let hasResults = false
  let error = ''
  let timer: ReturnType<typeof setTimeout> | undefined
  const text = new Promise<string>((resolve, reject) => {
    const finish = () => {
      clearTimeout(timer)
      if (error && !(error === 'no-speech' && words)) {
        reject(new MessageError(ERRORS[error] ?? 'Your voice could not be turned into text. Please try again.'))
      } else if (words) resolve(words)
      else reject(new MessageError(hasResults ? EMPTY : NO_WORDS))
    }
    recognition.addEventListener('result', (event) => {
      const results = Array.from((event as SpeechRecognitionEvent).results)
      hasResults = true
      words = results
        .map((result) => result[0]?.transcript.trim())
        .filter(Boolean)
        .join(' ')
    })
    recognition.addEventListener('error', (event) => {
      error = (event as SpeechRecognitionErrorEvent).error
    })
    recognition.addEventListener('end', finish)
    recognition.addEventListener('give-up', finish)
  })
  // Browsers that do not know the track open the default microphone themselves.
  recognition.start(track)

  return {
    text,
    stop: () => {
      recognition.stop()
      timer ??= setTimeout(() => {
        recognition.dispatchEvent(new Event('give-up'))
        recognition.abort()
      }, LAST_WORDS_MS)
    },
    cancel: () => recognition.abort(),
  }
}
