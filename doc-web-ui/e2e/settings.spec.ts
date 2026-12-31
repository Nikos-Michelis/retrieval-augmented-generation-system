import { expect, test } from '@playwright/test'
import { mockApi, signIn } from './api'

test.beforeEach(({ page }) => mockApi(page))

test('without demo data, notifications are not available and the account shows no made-up email', async ({ page }) => {
  await signIn(page, '/settings/notifications')
  await expect(page.getByRole('heading', { name: 'Notifications are not available yet' })).toBeVisible()
  await expect(page.getByRole('switch')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Notifications' })).toHaveCount(0)
  await page.getByRole('navigation', { name: 'Settings' }).getByRole('link', { name: 'Account' }).click()
  await expect(page.getByRole('region', { name: 'Profile' })).toContainText('Demo User')
  await expect(page.getByText('@')).toHaveCount(0)
})

test('without projects, the page that explains the app leaves them out', async ({ page }) => {
  await signIn(page, '/how-it-works')
  await expect(page.getByRole('region', { name: 'With DocQuest' }).getByRole('listitem')).toHaveCount(3)
  await expect(page.getByRole('link', { name: 'See the projects' })).toHaveCount(0)
})
