import { expect, test } from '@playwright/test'
import { LEAVE_ID, mockApi, signIn } from './api'

test.beforeEach(async ({ page }) => {
  await mockApi(page)
  await signIn(page)
})

test('lists the documents with their metadata', async ({ page }) => {
  const row = page.getByRole('row', { name: /leave-policy\.pdf/ })
  await expect(row).toContainText('Ready')
  await expect(row).toContainText('471 KB')
  await expect(row).toContainText('2026')
})

test('counts the documents by status', async ({ page }) => {
  const summary = page.getByRole('region', { name: 'Summary' })
  await expect(summary).toContainText('Latest documents3')
  await expect(summary).toContainText('Ready2')
  await expect(summary).toContainText('Failed1')
})

test('filters by status', async ({ page }) => {
  await page.getByRole('tab', { name: 'Failed' }).click()
  await expect(page.getByRole('link', { name: 'scanned-contract.pdf' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'leave-policy.pdf' })).toBeHidden()
  await expect(page).toHaveURL('/documents?status=FAILED')
})

test('uploads a PDF and shows it in the list', async ({ page }) => {
  await page
    .getByLabel('Upload PDF')
    .setInputFiles({ name: 'new.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4') })
  await expect(page.getByText('new.pdf was uploaded.')).toBeVisible()
  await expect(page.getByRole('row', { name: /new\.pdf/ })).toContainText('Pending')
})

test('leaves the project out of the table and the upload, because the API has none', async ({ page }) => {
  await expect(page.getByRole('columnheader', { name: 'Status' })).toBeVisible()
  await expect(page.getByRole('columnheader', { name: 'Project' })).toHaveCount(0)
  await expect(page.getByRole('combobox', { name: 'Filter by project' })).toHaveCount(0)
})

test('refuses a file that is not a PDF', async ({ page }) => {
  await page
    .getByLabel('Upload PDF')
    .setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('x') })
  await expect(page.getByRole('alert')).toHaveText('Only PDF files are supported.')
})

test('offers a retry when the list cannot be loaded', async ({ page }) => {
  let isDown = true
  await page.route('**/api/v1/documents', (route) => (isDown ? route.fulfill({ status: 503 }) : route.fallback()))
  await page.reload()
  const retry = page.getByRole('button', { name: 'Try again' })
  await expect(retry).toBeVisible({ timeout: 15_000 })
  isDown = false
  await retry.click()
  await expect(page.getByRole('row', { name: /leave-policy\.pdf/ })).toBeVisible()
})

test('a click anywhere on a row opens the page of the document', async ({ page }) => {
  await page
    .getByRole('row', { name: /leave-policy/ })
    .getByText('471 KB')
    .click({ force: true }) // the link of the row lies on top of the text
  await expect(page).toHaveURL(/\/documents\/1111/)
  const details = page.getByRole('region', { name: 'Details' })
  await expect(details).toContainText('Ready')
  await expect(details).toContainText('471 KB')
  await expect(page.getByRole('region', { name: 'Document' })).toBeVisible()
  await page.reload()
  await expect(details).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('table')).toBeVisible()
})

test('a failed document says so in place of the chat', async ({ page }) => {
  await page.getByRole('link', { name: 'scanned-contract.pdf' }).click()
  await expect(page.getByRole('region', { name: 'Details' })).toContainText('Failed')
  await expect(page.getByRole('heading', { name: 'This document could not be processed' })).toBeVisible()
})

test('a pending document becomes ready without a reload', async ({ page }) => {
  let status = 'PENDING'
  await page.route('**/api/v1/documents/*', async (route) =>
    route.fulfill({ json: { id: 'x', fileName: 'new.pdf', sizeBytes: 8, status, createdAt: '2026-12-29T10:00:00Z' } }),
  )
  await page.goto('/documents/x')
  await expect(page.getByRole('heading', { name: 'This document is waiting to be processed' })).toBeVisible()
  status = 'READY'
  await expect(page.getByRole('region', { name: 'Details' })).toContainText('Ready', { timeout: 10_000 })
})

test('retry, re-embed and delete are disabled with a reason, because the API cannot do them', async ({ page }) => {
  const items = page.getByRole('menuitem')
  await page.getByRole('button', { name: 'Actions for leave-policy.pdf' }).click()
  await expect(items).toHaveText([/^Re-embed.*cannot re-embed/, /^Delete.*cannot delete/])
  await page.keyboard.press('Escape')

  await page.getByRole('button', { name: 'Actions for scanned-contract.pdf' }).click()
  await expect(items).toHaveText([/^Retry.*cannot retry/, /^Delete.*cannot delete/])
  await expect(items.last()).toBeDisabled()
  await items.last().click({ force: true })
  await expect(page.getByRole('alertdialog')).toBeHidden()
  await expect(page).toHaveURL('/documents')
  await page.keyboard.press('Escape')

  await page.getByRole('link', { name: 'scanned-contract.pdf' }).click()
  const details = page.getByRole('region', { name: 'Details' })
  await expect(details.getByRole('button', { name: 'Retry' })).toBeDisabled()
  await details.getByRole('button', { name: 'Delete' }).hover()
  await expect(page.getByRole('tooltip')).toHaveText('The API cannot delete a document yet.')
})

test('charts the finished documents of the chosen period', async ({ page }) => {
  const uploaded = (daysAgo: number, status: string) => ({
    id: `${daysAgo}-${status}`,
    fileName: 'some.pdf',
    sizeBytes: 8,
    status,
    createdAt: new Date(Date.now() - daysAgo * 86_400_000).toISOString(),
  })
  const documents = [uploaded(0, 'PENDING'), uploaded(10, 'READY'), uploaded(10, 'FAILED'), uploaded(60, 'READY')]
  await page.route('**/api/v1/documents', (route) => route.fulfill({ json: documents }))
  await page.reload()
  const results = page.getByRole('region', { name: 'Processing results' })
  await expect(results).toContainText('67% succeeded')
  await expect(results).toContainText('2 ready')
  await expect(results).toContainText('1 failed')

  await results.getByRole('radio', { name: 'Last 30 days' }).click()
  await expect(page).toHaveURL('/documents?days=30')
  await expect(results).toContainText('50% succeeded')
  const chart = results.getByRole('application')
  await chart.focus()
  for (let day = 0; day < 19; day++) await page.keyboard.press('ArrowRight')
  await expect(results.locator('.recharts-tooltip-wrapper')).toContainText(/Ready1.*Failed1/)

  await results.getByRole('radio', { name: 'Last 7 days' }).click()
  await expect(results).toContainText('No finished documents')
  await expect(results).not.toContainText('%')
})

test('splits the table into pages', async ({ page }) => {
  const documents = Array.from({ length: 23 }, (_, index) => ({
    id: `${index + 1}`,
    fileName: `file-${index + 1}.pdf`,
    sizeBytes: 8,
    status: index < 12 ? 'READY' : 'FAILED',
    createdAt: '2026-12-20T10:00:00Z',
  }))
  await page.route('**/api/v1/documents', (route) => route.fulfill({ json: documents }))
  await page.route('**/api/v1/documents/*', (route) => route.fulfill({ json: documents[22] }))
  await page.reload()
  const pages = page.getByRole('navigation', { name: 'Table pages' })
  const files = page.getByRole('table').getByRole('link')
  await expect(pages).toContainText('Page 1 of 3')
  await expect(files).toHaveCount(10)
  await expect(pages.getByRole('button', { name: 'Previous page' })).toBeDisabled()

  await pages.getByRole('button', { name: 'Next page' }).click()
  await expect(files.first()).toHaveText('file-11.pdf')
  await pages.getByRole('button', { name: 'Next page' }).click()
  await expect(files).toHaveCount(3)
  await expect(pages.getByRole('button', { name: 'Next page' })).toBeDisabled()
  // The cards count every document, not only this page.
  await expect(page.getByRole('region', { name: 'Summary' })).toContainText('Latest documents23')

  // Back from a document returns to the same page.
  await files.last().click()
  await expect(page.getByRole('region', { name: 'Details' })).toBeVisible()
  await page.goBack()
  await expect(pages).toContainText('Page 3 of 3')

  await page.getByRole('tab', { name: 'Failed' }).click()
  await expect(pages).toContainText('Page 1 of 2')
  await expect(files.first()).toHaveText('file-13.pdf')

  await pages.getByRole('button', { name: 'Next page' }).click()
  await pages.getByRole('combobox', { name: 'Rows per page' }).click()
  await page.getByRole('option', { name: '20' }).click()
  await expect(pages).toContainText('Page 1 of 1')
  await expect(files).toHaveCount(11)
})

test('goes to the last page and back to the first', async ({ page }) => {
  const documents = Array.from({ length: 35 }, (_, index) => ({
    id: `${index + 1}`,
    fileName: `file-${index + 1}.pdf`,
    sizeBytes: 8,
    status: 'READY',
    createdAt: '2026-12-20T10:00:00Z',
  }))
  await page.route('**/api/v1/documents', (route) => route.fulfill({ json: documents }))
  await page.reload()
  const pages = page.getByRole('navigation', { name: 'Table pages' })
  await pages.getByRole('button', { name: 'Last page' }).click()
  await expect(pages).toContainText('Page 4 of 4')
  await pages.getByRole('button', { name: 'First page' }).click()
  await expect(pages).toContainText('Page 1 of 4')
})

test('shows the number of documents on each tab', async ({ page }) => {
  await expect(page.getByRole('tab')).toHaveText(['All3', 'Pending0', 'Processing0', 'Ready2', 'Failed1'])
})

test('hides a column, also after a reload', async ({ page }) => {
  const size = page.getByRole('columnheader', { name: 'Size' })
  await page.getByRole('button', { name: 'Customize columns' }).click()
  await page.getByRole('menuitemcheckbox', { name: 'Size' }).click()
  await page.keyboard.press('Escape')
  await expect(size).toBeHidden()
  await expect(page.getByText('471 KB')).toBeHidden()
  await page.reload()
  await expect(page.getByRole('table')).toBeVisible()
  await expect(size).toBeHidden()
})

test('bulk actions are disabled with a reason, because the API cannot do them', async ({ page }) => {
  await page.getByRole('checkbox', { name: 'Select leave-policy.pdf' }).click()
  await expect(page).toHaveURL('/documents')
  await expect(page.getByText('1 of 3 selected')).toBeVisible()
  const remove = page.getByRole('button', { name: 'Delete (1)' })
  await expect(remove).toBeDisabled()
  await remove.hover()
  await expect(page.getByRole('tooltip')).toHaveText('The API cannot delete documents yet.')
})

test('without projects, the breadcrumb of a document leads to the documents', async ({ page }) => {
  await page.goto(`/documents/${LEAVE_ID}`)
  const breadcrumb = page.getByRole('navigation', { name: 'breadcrumb' })
  await expect(breadcrumb.getByRole('listitem')).toHaveText(['Home', 'Documents', 'leave-policy.pdf'])
  await breadcrumb.getByRole('link', { name: 'Documents' }).click()
  await expect(page).toHaveURL(/\/documents$/)
})
