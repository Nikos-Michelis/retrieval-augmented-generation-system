import type { Notification, NotificationKind } from '../notifications'
import { GENERAL, GENERAL_ID, type Department, type Project } from '../projects'
import { facts } from './facts'
import securityPdf from './information-security-guidelines.pdf?url'
import mobilePdf from './mobile-app-developer-guide.pdf?url'
import paymentsPdf from './payments-api-developer-guide.pdf?url'
import webshopPdf from './webshop-developer-guide.pdf?url'
import policyPdf from './work-from-home-policy.pdf?url'

// Made-up data in the shape of the real API responses.

export const OWNER_ID = 'e5f0c2de-0001-4000-8000-000000000001'

const DEPARTMENTS_SINCE = { createdAt: '2024-01-08T08:00:00Z', updatedAt: '2024-01-08T08:00:00Z' }

const commerce: Department = {
  uuid: 'd4f0c2de-0001-4000-8000-000000000001',
  name: 'E-commerce',
  description: 'Everything that customers buy online.',
  ...DEPARTMENTS_SINCE,
}
const finance: Department = {
  uuid: 'd4f0c2de-0002-4000-8000-000000000002',
  name: 'Finance',
  description: 'Payments, invoices and salaries.',
  ...DEPARTMENTS_SINCE,
}

export const departments: Department[] = [
  commerce,
  finance,
  {
    uuid: 'd4f0c2de-0003-4000-8000-000000000003',
    name: 'Human Resources',
    description: 'Hiring, contracts and leave.',
    ...DEPARTMENTS_SINCE,
  },
  {
    uuid: 'd4f0c2de-0004-4000-8000-000000000004',
    name: 'IT',
    description: 'Laptops, accounts and access.',
    ...DEPARTMENTS_SINCE,
  },
]

const inShort = ({ uuid, name }: Department) => ({ uuid, name })

export const projects: Project[] = [
  {
    uuid: 'c3f0c2de-0001-4000-8000-000000000001',
    name: 'Webshop',
    description: 'The online shop that customers see.',
    ownerId: OWNER_ID,
    department: inShort(commerce),
    classification: 'INTERNAL',
    status: 'ACTIVE',
    startAt: '2025-02-03T08:00:00Z',
    endAt: null,
    createdAt: '2025-02-03T08:00:00Z',
    updatedAt: '2026-11-02T16:00:00Z',
    questions: ['How do I run it locally?', 'How do we deploy?', 'How do I get access?'],
  },
  {
    uuid: 'c3f0c2de-0002-4000-8000-000000000002',
    name: 'Payments API',
    description: 'Takes payments and sends refunds.',
    ownerId: OWNER_ID,
    department: inShort(finance),
    classification: 'CONFIDENTIAL',
    status: 'ACTIVE',
    startAt: '2025-05-12T08:00:00Z',
    endAt: null,
    createdAt: '2025-05-12T08:00:00Z',
    updatedAt: '2026-11-02T16:00:00Z',
    questions: ['How do I run it locally?', 'How do we deploy?', 'How do I get access?'],
  },
  {
    uuid: 'c3f0c2de-0003-4000-8000-000000000003',
    name: 'Mobile app',
    description: 'The shop on Android and iPhone.',
    ownerId: OWNER_ID,
    department: inShort(commerce),
    classification: 'INTERNAL',
    status: 'ACTIVE',
    startAt: '2025-09-01T08:00:00Z',
    endAt: null,
    createdAt: '2025-09-01T08:00:00Z',
    updatedAt: '2026-11-02T16:00:00Z',
    questions: ['How do I run it locally?', 'When is the next release?', 'How do I get access?'],
  },
  {
    uuid: 'c3f0c2de-0004-4000-8000-000000000004',
    name: 'Customer portal',
    description: 'The old account pages, which the webshop replaced.',
    ownerId: OWNER_ID,
    department: inShort(commerce),
    classification: 'INTERNAL',
    status: 'ARCHIVED',
    startAt: '2024-02-05T08:00:00Z',
    endAt: '2026-06-30T16:00:00Z',
    createdAt: '2024-02-05T08:00:00Z',
    updatedAt: '2026-06-30T16:00:00Z',
    questions: [],
  },
]

/** The files of a project start with its name. Null for the general documents. */
function projectOf(fileName: string): string | null {
  return projects.find(({ name }) => fileName.startsWith(`${name.toLowerCase().replaceAll(' ', '-')}-`))?.uuid ?? null
}

export const POLICY_ID = 'a1f0c2de-0001-4000-8000-000000000001'
export const SECURITY_ID = 'a1f0c2de-0002-4000-8000-000000000002'

function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 3_600_000).toISOString()
}

type DemoDocument = {
  id: string
  fileName: string
  sizeBytes: number
  status: string
  createdAt: string
  projectId: string | null
}

// [name, days ago]. Enough of them to fill the chart, and the scans are the ones that fail.
const olderDocuments: [string, number][] = [
  ['webshop-developer-guide', 6],
  ['payments-api-developer-guide', 6],
  ['parental-leave-policy', 9],
  ['scanned-supplier-invoice', 9],
  ['annual-leave-policy', 12],
  ['code-of-conduct', 12],
  ['fire-safety-plan', 12],
  ['mobile-app-developer-guide', 16],
  ['webshop-architecture', 20],
  ['payments-api-incident-runbook', 20],
  ['scanned-insurance-form', 20],
  ['webshop-release-checklist', 24],
  ['payments-api-architecture', 27],
  ['laptop-setup-guide', 27],
  ['mobile-app-design-rules', 31],
  ['sick-leave-policy', 36],
  ['webshop-search-service', 36],
  ['scanned-nda-2019', 36],
  ['mobile-app-release-checklist', 40],
  ['password-manager-guide', 45],
  ['office-access-rules', 45],
  ['bonus-scheme-2026', 48],
  ['health-insurance-summary', 52],
  ['supplier-guidelines', 57],
  ['gdpr-handbook', 57],
  ['scanned-floor-plan', 57],
  ['recruitment-process', 57],
  ['payments-api-refund-rules', 61],
  ['working-hours-policy', 66],
  ['incident-response-plan', 66],
  ['pension-plan-summary', 70],
  ['scanned-delivery-note', 74],
  ['brand-guidelines', 80],
  ['procurement-policy', 80],
  ['customer-portal-guide', 80],
  ['customer-support-handbook', 84],
  ['scanned-parking-permit', 87],
  ['offboarding-checklist', 87],
]

export const documents: DemoDocument[] = [
  {
    id: 'a1f0c2de-0004-4000-8000-000000000004',
    fileName: 'travel-expenses-2027.pdf',
    sizeBytes: 1_310_720,
    status: 'PENDING',
    createdAt: hoursAgo(0.05),
  },
  {
    id: 'a1f0c2de-0003-4000-8000-000000000003',
    fileName: 'employee-handbook.pdf',
    sizeBytes: 8_912_896,
    status: 'PROCESSING',
    createdAt: hoursAgo(0.2),
  },
  { id: POLICY_ID, fileName: 'work-from-home-policy.pdf', sizeBytes: 2_328, status: 'READY', createdAt: hoursAgo(26) },
  {
    id: SECURITY_ID,
    fileName: 'information-security-guidelines.pdf',
    sizeBytes: 3_565_158,
    status: 'READY',
    createdAt: hoursAgo(75),
  },
  {
    id: 'a1f0c2de-0005-4000-8000-000000000005',
    fileName: 'scanned-lease-contract.pdf',
    sizeBytes: 12_582_912,
    status: 'FAILED',
    createdAt: hoursAgo(120),
  },
  ...olderDocuments.map(([name, daysAgo], index) => ({
    id: `a1f0c2de-1${String(index).padStart(3, '0')}-4000-8000-000000000000`,
    fileName: `${name}.pdf`,
    sizeBytes: 180_000 + ((index * 293_003) % 4_000_000),
    status: name.startsWith('scanned') ? 'FAILED' : 'READY',
    createdAt: hoursAgo(24 * daysAgo),
  })),
].map((document) => ({ ...document, projectId: projectOf(document.fileName) }))

type DemoNotification = Pick<Notification, 'id' | 'kind' | 'documentId' | 'createdAt'>

const notified: [NotificationKind, string][] = [
  ['ready', 'work-from-home-policy.pdf'],
  ['ready', 'information-security-guidelines.pdf'],
  ['failed', 'scanned-lease-contract.pdf'],
  ['newGuide', 'webshop-developer-guide.pdf'],
  ['newGuide', 'payments-api-developer-guide.pdf'],
  ['newGuide', 'mobile-app-developer-guide.pdf'],
]

/** The newest one comes first. */
export const notifications: DemoNotification[] = notified.flatMap(([kind, name]) =>
  documents
    .filter(({ fileName }) => fileName === name)
    .map(({ id, createdAt }) => ({ id: `${kind}-${id}`, kind, documentId: id, createdAt })),
)

type Scope = { documentId?: string; projectId?: string }

/** Answers from the facts on the topic of the question, in the shape of the real API. */
export function answerTo(question: string, { documentId, projectId }: Scope) {
  const found = facts.flatMap((fact) => {
    const document = documents.find(({ fileName }) => fileName === fact.fileName)
    if (!document || !fact.topic.test(question)) return []
    if (documentId && document.id !== documentId) return []
    if (projectId && document.projectId !== null && document.projectId !== projectId) return []
    if (projectId === GENERAL_ID && document.projectId !== null) return []
    const projectName = projects.find(({ uuid }) => uuid === document.projectId)?.name ?? GENERAL.name
    return [{ ...fact, document, projectName }]
  })
  const projectIds = new Set(found.flatMap(({ document }) => document.projectId ?? []))
  const areProjectsMixed = projectIds.size > 1
  const lines = found.map(({ answer, projectName }) => (areProjectsMixed ? `${projectName}: ${answer}` : answer))
  return {
    answer: (areProjectsMixed ? ['It depends on the project.', ...lines] : lines).join('\n\n'),
    sources: found.map((_, index) => index + 1),
    passages: found.map(({ document, projectName, page, section, content }) => ({
      projectName,
      documentId: document.id,
      fileName: document.fileName,
      page,
      section,
      content,
    })),
  }
}

const PDFS: Record<string, string> = {
  'work-from-home-policy.pdf': policyPdf,
  'information-security-guidelines.pdf': securityPdf,
  'webshop-developer-guide.pdf': webshopPdf,
  'payments-api-developer-guide.pdf': paymentsPdf,
  'mobile-app-developer-guide.pdf': mobilePdf,
}

export function previewUrl(documentId: string): string | null {
  const document = documents.find(({ id }) => id === documentId)
  return (document && PDFS[document.fileName]) ?? null
}
