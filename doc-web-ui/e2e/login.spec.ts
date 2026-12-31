import { expect, test } from '@playwright/test'
import { mockApi, signIn } from './api'

test.beforeEach(({ page }) => mockApi(page))

test('a signed-out visitor signs in and lands on the page they asked for', async ({ page }) => {
  await signIn(page, '/search')
  await expect(page).toHaveURL('/search')
  await expect(page.getByRole('heading', { level: 1, name: 'Ask', exact: true })).toBeVisible()
})

test('signing out returns to the home page', async ({ page }) => {
  await signIn(page)
  await page.getByRole('button', { name: 'Open user menu' }).click()
  await page.getByRole('menuitem', { name: 'Sign out' }).click()
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible()
  await expect(page).toHaveURL('/')
})
