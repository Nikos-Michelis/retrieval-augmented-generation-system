import type { Page } from '@playwright/test'

export const LEAVE_ID = '11111111-1111-1111-1111-111111111111'
const TRAVEL_ID = '22222222-2222-2222-2222-222222222222'

const initialDocuments = [
  {
    id: LEAVE_ID,
    fileName: 'leave-policy.pdf',
    sizeBytes: 482_133,
    status: 'READY',
    createdAt: '2026-12-28T09:30:00Z',
  },
  {
    id: TRAVEL_ID,
    fileName: 'travel-expenses.pdf',
    sizeBytes: 3_250_000,
    status: 'READY',
    createdAt: '2026-12-27T14:05:00Z',
  },
  {
    id: '33333333-3333-3333-3333-333333333333',
    fileName: 'scanned-contract.pdf',
    sizeBytes: 900,
    status: 'FAILED',
    createdAt: '2026-12-26T08:00:00Z',
  },
]

const passages = [
  { documentId: TRAVEL_ID, fileName: 'travel-expenses.pdf', page: 7, section: null, content: 'Unrelated passage.' },
  {
    documentId: LEAVE_ID,
    fileName: 'leave-policy.pdf',
    page: 2,
    section: 'Annual leave',
    content: 'Full-time employees get 25 days of paid leave.',
  },
  {
    documentId: TRAVEL_ID,
    fileName: 'travel-expenses.pdf',
    page: 1,
    section: 'Leave',
    content: 'Travel on a leave day is not paid.',
  },
]

/** Answers every API call the page makes, so the specs need no running backend. */
export async function mockApi(page: Page): Promise<void> {
  const documents = [...initialDocuments]
  await page.route('**/api/v1/**', (route) => route.fulfill({ status: 404 }))
  await page.route('**/api/v1/documents', (route) => {
    if (route.request().method() === 'GET') return route.fulfill({ json: documents })
    const uploaded = {
      id: crypto.randomUUID(),
      fileName: 'new.pdf',
      sizeBytes: 8,
      status: 'PENDING',
      createdAt: '2026-12-29T10:00:00Z',
    }
    documents.unshift(uploaded)
    return route.fulfill({ status: 202, json: { id: uploaded.id, filename: uploaded.fileName, status: 'PENDING' } })
  })
  await page.route('**/api/v1/documents/*', (route) => {
    const document = documents.find(({ id }) => route.request().url().endsWith(id))
    return document ? route.fulfill({ json: document }) : route.fallback()
  })
  await page.route('**/api/v1/search/answers', (route) =>
    route.fulfill({ json: { answer: 'You get 25 days of paid leave.', sources: [2, 3, 9], passages } }),
  )
}

export async function signIn(page: Page, path = '/documents'): Promise<void> {
  await page.goto(path)
  await page.getByRole('button', { name: 'Sign in with Microsoft' }).click()
}
