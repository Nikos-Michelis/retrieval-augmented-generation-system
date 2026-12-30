import { expect, test, type Page } from '@playwright/test'
import { signIn } from './api'

test.use({
  launchOptions: { args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] },
})

/**
 * Takes the place of the browser's speech recognition, which needs a real voice and a service on the internet.
 * `window.speech.hear(words)` gives it words, and `fail(error)` ends it with an error.
 */
const FAKE_SPEECH = `
  window.SpeechRecognition = window.webkitSpeechRecognition = class extends EventTarget {
    static available = async () => window.onDevice ?? 'unavailable'
    static install = async () => (window.installed = true)
    words = []
    start(track) { window.speech = this; window.heardTrack = track }
    hear(words) {
      this.words.push(words)
      const results = this.words.map((transcript) => [{ transcript }])
      this.dispatchEvent(Object.assign(new Event('result'), { results }))
    }
    fail(error) {
      this.dispatchEvent(Object.assign(new Event('error'), { error }))
      this.dispatchEvent(new Event('end'))
    }
    stop() { setTimeout(() => this.words.length ? this.dispatchEvent(new Event('end')) : this.fail('no-speech'), 50) }
    abort() { this.fail('aborted') }
  }`

test.beforeEach(({ page }) => page.addInitScript(FAKE_SPEECH))

/** Keeps the microphone of the page, to see if it is released. */
async function watchMicrophone(page: Page): Promise<void> {
  await page.addInitScript(`{
    const original = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
    navigator.mediaDevices.getUserMedia = async (options) => {
      window.opened = (window.opened ?? 0) + 1
      return (window.microphone = await original(options))
    }
  }`)
}

/** The height of the highest bar in the sound line, in pixels. */
const highestBar = (page: Page) =>
  page.evaluate<number>(`{
    const canvas = document.querySelector('[data-slot=sound-line] canvas')
    const { data, width, height } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height)
    const rows = Array.from({ length: height }, (_, y) => y)
    rows.filter((y) => data.subarray(y * width * 4, (y + 1) * width * 4).some((value) => value > 0)).length
  }`)

const microphoneState = (page: Page) => page.evaluate('window.microphone.getTracks()[0].readyState')

test('puts what the user says in the question box, and does not send it', async ({ page }) => {
  await watchMicrophone(page)
  await signIn(page, '/search')
  const question = page.getByLabel('Question')
  await question.fill('Tell me:')
  await page.getByRole('button', { name: 'Ask with your voice' }).click()
  await expect(page.locator('[data-slot=sound-line]')).toBeVisible()
  await expect(page.getByRole('timer')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Send' })).toBeDisabled()
  await question.press('Enter')
  await expect(page.getByRole('log')).toHaveCount(0)
  expect(await microphoneState(page)).toBe('live')
  expect(await page.evaluate('window.opened')).toBe(1)
  expect(await page.evaluate('window.heardTrack === window.microphone.getAudioTracks()[0]')).toBe(true)
  await expect(page.getByText('Your browser turns your voice into text. It may send the recording')).toBeVisible()
  await page.evaluate(`window.speech.hear('where are the'); window.speech.hear(' backups')`)
  await page.getByRole('button', { name: 'Stop recording' }).click()
  await expect(question).toHaveValue('Tell me: where are the backups')
  await expect(question).toBeFocused()
  await expect(page.getByRole('log')).toHaveCount(0)
  expect(await microphoneState(page)).toBe('ended')

  await question.press('Enter')
  await expect(page.getByRole('log')).toContainText('Tell me: where are the backups')
})

test('cancelling, Escape and leaving the page all drop the recording and release the microphone', async ({ page }) => {
  await watchMicrophone(page)
  await signIn(page, '/search')
  const record = page.getByRole('button', { name: 'Ask with your voice' })
  await record.click()
  await expect(page.getByRole('button', { name: 'Stop recording' })).toBeVisible()
  await page.getByRole('button', { name: 'Cancel recording' }).click()
  await expect(record).toBeVisible()
  await expect(page.getByLabel('Question')).toHaveValue('')
  await expect.poll(() => microphoneState(page)).toBe('ended')

  await record.click()
  await page.getByRole('button', { name: 'Stop recording' }).hover()
  await expect(page.getByRole('tooltip')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(record).toBeVisible()
  await expect.poll(() => microphoneState(page)).toBe('ended')

  await record.click()
  await expect(page.getByRole('button', { name: 'Stop recording' })).toBeVisible()
  await page.getByRole('link', { name: 'Home', exact: true }).first().click()
  await expect(page.getByRole('heading', { name: 'Or open your project' })).toBeVisible()
  await expect.poll(() => microphoneState(page)).toBe('ended')
})

test('stops by itself after a minute, on the home page too', async ({ page }) => {
  await page.clock.install()
  await signIn(page)
  await page.getByRole('link', { name: 'Home', exact: true }).first().click()
  await page.getByRole('button', { name: 'Ask with your voice' }).click()
  await expect(page.getByRole('button', { name: 'Stop recording' })).toBeVisible()
  await expect(page.getByRole('timer')).toHaveCount(0)
  await page.evaluate(`window.speech.hear('how do we deploy')`)
  await page.clock.runFor(52_000)
  await expect(page.getByRole('timer')).toHaveText(/^[78] s left$/)
  await page.clock.runFor(9_000)
  await expect(page.getByRole('button', { name: 'Stop recording' })).toHaveCount(0)
  await page.clock.runFor(2_000)
  await expect(page.getByLabel('Question')).toHaveValue('how do we deploy')
})

for (const [name, message] of [
  ['NotAllowedError', 'The microphone is blocked. Allow it for this site in your browser, and try again.'],
  ['NotFoundError', 'No microphone was found. Connect one, and try again.'],
] as const) {
  test(`explains a ${name}`, async ({ page }) => {
    await page.addInitScript(
      `navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('', '${name}'))`,
    )
    await signIn(page, '/search')
    await page.getByRole('button', { name: 'Ask with your voice' }).click()
    await expect(page.getByRole('alert')).toHaveText(message)
    await expect(page.getByRole('button', { name: 'Ask with your voice' })).toBeVisible()
  })
}

for (const [error, message] of [
  ['network', 'This browser could not reach its speech service.'],
  ['no-speech', 'No words were heard. Please try again.'],
] as const) {
  test(`adds nothing after a ${error} error, and says why`, async ({ page }) => {
    await watchMicrophone(page)
    await signIn(page, '/search')
    await page.getByRole('button', { name: 'Ask with your voice' }).click()
    await expect(page.getByRole('button', { name: 'Stop recording' })).toBeVisible()
    await page.evaluate(`window.speech.fail('${error}')`)
    await expect(page.getByRole('alert')).toContainText(message)
    await expect(page.getByLabel('Question')).toHaveValue('')
    await expect(page.getByRole('button', { name: 'Ask with your voice' })).toBeVisible()
    expect(await microphoneState(page)).toBe('ended')
  })
}

test('says when the browser hears a voice but gives no words', async ({ page }) => {
  await signIn(page, '/search')
  await page.getByRole('button', { name: 'Ask with your voice' }).click()
  await expect(page.getByRole('button', { name: 'Stop recording' })).toBeVisible()
  await page.evaluate(`window.speech.hear('')`)
  await page.getByRole('button', { name: 'Stop recording' }).click()
  await expect(page.getByRole('alert')).toContainText('This browser heard you, but gave no words back.')
  await expect(page.getByLabel('Question')).toHaveValue('')
})

test('says when the browser cannot turn a voice into text, and leaves the microphone alone', async ({ page }) => {
  await watchMicrophone(page)
  await page.addInitScript('window.SpeechRecognition = window.webkitSpeechRecognition = undefined')
  await signIn(page, '/search')
  await page.getByRole('button', { name: 'Ask with your voice' }).click()
  await expect(page.getByRole('alert')).toContainText('This browser cannot turn your voice into text.')
  expect(await page.evaluate('window.opened')).toBeUndefined()
})

test('keeps the voice on the device when the browser can', async ({ page }) => {
  await page.addInitScript(`window.onDevice = 'available'`)
  await signIn(page, '/search')
  await page.getByRole('button', { name: 'Ask with your voice' }).click()
  await expect(page.getByText('Your voice is turned into text on this device.')).toBeVisible()
  expect(await page.evaluate('window.speech.processLocally')).toBe(true)
})

test('silence is a flat line, and less motion gives a word instead', async ({ page }) => {
  await page.addInitScript(
    'navigator.mediaDevices.getUserMedia = async () => new AudioContext().createMediaStreamDestination().stream',
  )
  await signIn(page, '/search')
  await page.getByRole('button', { name: 'Ask with your voice' }).click()
  const line = page.locator('[data-slot=sound-line]')
  await expect(line).toBeVisible()
  await expect.poll(() => highestBar(page)).toBeGreaterThan(0)
  await page.waitForTimeout(500)
  expect(await highestBar(page)).toBeLessThanOrEqual(4)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(line).toBeHidden()
  await expect(page.getByText('Recording', { exact: true })).toBeVisible()
})

test('sound raises the line', async ({ page }) => {
  // Noise, because the line shows the average of many pitches, and the beep of the simulated microphone has only one.
  await page.addInitScript(`navigator.mediaDevices.getUserMedia = async () => {
    const context = new AudioContext()
    const noise = context.createBufferSource()
    noise.buffer = context.createBuffer(1, context.sampleRate, context.sampleRate)
    noise.buffer.getChannelData(0).forEach((_, index, samples) => (samples[index] = Math.random() * 0.4 - 0.2))
    noise.loop = true
    const output = context.createMediaStreamDestination()
    noise.connect(output)
    noise.start()
    return output.stream
  }`)
  await signIn(page, '/search')
  await page.getByRole('button', { name: 'Ask with your voice' }).click()
  await expect(page.locator('[data-slot=sound-line]')).toBeVisible()
  await expect.poll(() => highestBar(page)).toBeGreaterThan(12)
})
