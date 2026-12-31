import { expect, test, type Page } from '@playwright/test'
import { LEAVE_ID, mockApi, signIn } from './api'

test.beforeEach(async ({ page }) => {
  await mockApi(page)
  await signIn(page, '/search')
})

async function ask(page: Page, question = 'How much leave do I get?'): Promise<void> {
  await page.getByLabel('Question').fill(question)
  await page.getByLabel('Question').press('Enter')
}

test('keeps the questions and answers, with only the passages the answer used', async ({ page }) => {
  await ask(page)
  const conversation = page.getByRole('log')
  await expect(conversation.getByText('How much leave do I get?')).toBeVisible()
  await expect(conversation.getByText('You get 25 days of paid leave.')).toBeVisible()
  await expect(conversation.getByRole('listitem')).toHaveCount(2)

  await ask(page, 'And part-time?')
  await expect(conversation.getByText('You get 25 days of paid leave.')).toHaveCount(2)
  await page.reload()
  await expect(conversation.getByText('And part-time?')).toBeVisible()
})

test('opens a source beside the conversation and closes it', async ({ page }) => {
  await ask(page)
  await page.getByRole('button', { name: /leave-policy\.pdf page 2/ }).click()
  const viewer = page.getByRole('region', { name: 'Document' })
  await expect(viewer.getByText('Preview not available yet')).toBeVisible()
  await expect(viewer.getByText('Full-time employees get 25 days of paid leave.')).toBeVisible()
  await page.getByRole('button', { name: 'Close document' }).click()
  await expect(viewer).toBeHidden()
})

test('says so when the documents do not contain the answer', async ({ page }) => {
  await page.route('**/api/v1/search/answers', (route) =>
    route.fulfill({ json: { answer: '', sources: [], passages: [] } }),
  )
  await ask(page)
  await expect(page.getByText('The answer was not found in the documents.')).toBeVisible()
})

test('shows an error in the conversation and accepts the next question', async ({ page }) => {
  await page.route('**/api/v1/search/answers', (route) => route.fulfill({ status: 503 }), { times: 1 })
  await ask(page)
  await expect(page.getByRole('alert')).toHaveText('Something went wrong. Please try again.')
  await ask(page)
  await expect(page.getByText('You get 25 days of paid leave.')).toBeVisible()
})

test('does not offer questions about one document, because the API cannot limit them', async ({ page }) => {
  await page.goto(`/documents/${LEAVE_ID}`)
  await expect(page.getByRole('heading', { name: 'Questions about one document are not available yet' })).toBeVisible()
  await expect(page.getByLabel('Question')).toHaveCount(0)
})

test('signing out removes the conversations', async ({ page }) => {
  await ask(page)
  await expect(page.getByText('You get 25 days of paid leave.')).toBeVisible()
  await page.getByRole('button', { name: 'Open user menu' }).click()
  await page.getByRole('menuitem', { name: 'Sign out' }).click()
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.getByRole('link', { name: 'Ask', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'What do you want to find in the documents?' })).toBeVisible()
})

test('the AI disclaimer is under every question box, also after an answer', async ({ page }) => {
  const disclaimer = page.getByText('AI can make mistakes. Check the source before you rely on an answer.')
  await page.goto('/')
  await expect(disclaimer).toBeVisible()
  await page.getByRole('link', { name: 'Ask', exact: true }).click()
  // The home page has a question box too, so wait until it is gone.
  await expect(page.getByRole('heading', { name: 'What do you want to find in the documents?' })).toBeVisible()
  await expect(disclaimer).toBeVisible()
  await page.getByLabel('Question').fill('How many vacation days do we get?')
  await page.getByRole('button', { name: 'Send' }).click()
  await expect(page.getByRole('log')).toContainText('How many vacation days do we get?')
  await expect(disclaimer).toBeVisible()
})
