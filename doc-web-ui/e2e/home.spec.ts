import { expect, test } from '@playwright/test'
import { mockApi } from './api'

test.beforeEach(async ({ page }) => {
  await mockApi(page)
  await page.goto('/')
})

test('signed out, it explains the app and offers the sign-in', async ({ page }) => {
  await expect(page).toHaveTitle('DocQuest')
  await expect(page.getByRole('heading', { level: 1, name: 'New on a project? Start here.' })).toBeVisible()
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(['How it works', 'What you can ask', 'Good to know'])
  await expect(page.getByLabel('Question')).toHaveCount(0)
  await page.getByRole('button', { name: 'Sign in with Microsoft' }).click()
  await expect(page).toHaveURL('/')
  await expect(page.getByLabel('Question')).toBeVisible()
})

test('asks a question once, also after a reload', async ({ page }) => {
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.getByLabel('Question').fill('How much leave do I get?')
  await page.getByLabel('Question').press('Enter')
  await expect(page).toHaveURL('/search')
  const conversation = page.getByRole('log')
  await expect(conversation.getByText('You get 25 days of paid leave.')).toBeVisible()
  await expect(conversation.getByText('How much leave do I get?')).toHaveCount(1)
  await page.reload()
  await expect(conversation.getByText('How much leave do I get?')).toHaveCount(1)
})

test('the sketch stands still for people who ask for less motion', async ({ page }) => {
  const questionMark = page
    .getByRole('img', { name: /small developer/ })
    .locator('g', { has: page.getByText('?', { exact: true }) })
    .last()
  await expect(questionMark).toHaveCSS('animation-name', 'bob')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(questionMark).toHaveCSS('animation-name', 'none')
  const moving = 'document.getAnimations().filter(({ animationName }) => animationName).length'
  expect(await page.evaluate(moving)).toBe(0)
})

test('a signed-in user starts with a suggested question', async ({ page }) => {
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.getByRole('button', { name: 'How do we deploy?' }).click()
  await expect(page).toHaveURL('/search')
  await expect(page.getByRole('log').getByText('How do we deploy?')).toBeVisible()
})

test('leaves projects out, because the API has none', async ({ page }) => {
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('link', { name: 'See all documents' })).toBeVisible()
  await expect(page.getByRole('combobox', { name: 'Project' })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Or open your project' })).toHaveCount(0)
  await page.goto('/projects/webshop')
  await expect(page).toHaveURL('/')
})
