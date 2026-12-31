import { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'
import type { Notification } from '../notifications'
import { GENERAL, type NewProject, type Project, type ProjectTarget } from '../projects'
import { answerTo, departments, documents, notifications, OWNER_ID, projects } from './data'

const DELAY_MS = 600
const PROCESSING_STEP_MS = 4000

/** The real API has no documentId or projectId: it always searches all documents. */
function answerFor(body: unknown): unknown {
  const { question, ...scope }: { question: string; documentId?: string; projectId?: string } = JSON.parse(String(body))
  return answerTo(question, scope)
}

function update(id: string, changes: Partial<(typeof documents)[number]>): void {
  const index = documents.findIndex((document) => document.id === id)
  const document = documents[index]
  // A new object, because the page compares it with the one it already has.
  if (document) documents[index] = { ...document, ...changes }
}

function startProcessing(id: string): void {
  update(id, { status: 'PENDING' })
  setTimeout(() => update(id, { status: 'PROCESSING' }), PROCESSING_STEP_MS)
  setTimeout(() => {
    update(id, { status: 'READY' })
    notifications.unshift({
      id: crypto.randomUUID(),
      kind: 'ready',
      documentId: id,
      createdAt: new Date().toISOString(),
    })
  }, 2 * PROCESSING_STEP_MS)
}

function addProject({ name, description = '', classification, departmentId }: NewProject): Project {
  const department = departments.find(({ uuid }) => uuid === departmentId)
  const now = new Date().toISOString()
  const project: Project = {
    uuid: crypto.randomUUID(),
    name,
    description,
    ownerId: OWNER_ID,
    department: department ? { uuid: department.uuid, name: department.name } : null,
    classification,
    status: 'ACTIVE',
    startAt: now,
    endAt: null,
    createdAt: now,
    updatedAt: now,
    questions: [],
  }
  projects.push(project)
  return project
}

/** Without those of deleted documents. */
function listNotifications(): Notification[] {
  return notifications.flatMap((notification) => {
    const document = documents.find(({ id }) => id === notification.documentId)
    if (!document) return []
    const projectName = projects.find(({ uuid }) => uuid === document.projectId)?.name ?? GENERAL.name
    return [{ ...notification, fileName: document.fileName, projectName }]
  })
}

/** Retry, re-embed, delete and the change of project, which the real API does not have. */
function change(method: string | undefined, url: string | undefined, body: unknown): unknown {
  const [, , id, action] = url?.split('/') ?? []
  const index = documents.findIndex((document) => document.id === id)
  if (!id || index === -1) return undefined
  if (method === 'delete' && !action) {
    documents.splice(index, 1)
    return null
  }
  if (method === 'post' && action === 'reprocess') {
    startProcessing(id)
    return null
  }
  if (method === 'patch' && !action) {
    const target: ProjectTarget = JSON.parse(String(body))
    update(id, { projectId: 'newProject' in target ? addProject(target.newProject).uuid : target.projectId })
    return null
  }
  return undefined
}

function respond(config: InternalAxiosRequestConfig): unknown {
  switch (`${config.method} ${config.url}`) {
    case 'get /projects':
      return [...projects]
    case 'post /projects':
      return addProject(JSON.parse(String(config.data)))
    case 'get /departments':
      return departments
    case 'get /notifications':
      return listNotifications()
    case 'get /documents':
      return [...documents]
    case 'post /documents': {
      if (!(config.data instanceof FormData)) return undefined
      const file = config.data.get('file')
      const newProject = config.data.get('newProject')
      const projectId = config.data.get('projectId')
      const departmentId = config.data.get('departmentId')
      if (!(file instanceof File)) return undefined
      const id = crypto.randomUUID()
      documents.unshift({
        id,
        fileName: file.name,
        sizeBytes: file.size,
        status: 'PENDING',
        createdAt: new Date().toISOString(),
        projectId: newProject
          ? addProject({
              name: String(newProject),
              classification: config.data.get('classification') === 'CONFIDENTIAL' ? 'CONFIDENTIAL' : 'INTERNAL',
              departmentId: departmentId && String(departmentId),
            }).uuid
          : projectId && String(projectId),
      })
      startProcessing(id)
      return { id, filename: file.name, status: 'PENDING' }
    }
    case 'post /search/answers':
      return answerFor(config.data)
    default:
      if (config.method !== 'get') return change(config.method, config.url, config.data)
      return documents.find(({ id }) => config.url === `/documents/${id}`)
  }
}

/** Takes the place of the network: axios calls it instead of sending the request. */
export async function demoAdapter(config: InternalAxiosRequestConfig): Promise<AxiosResponse> {
  await new Promise((resolve) => setTimeout(resolve, DELAY_MS))
  const data = respond(config)
  if (data === undefined) throw new AxiosError(`No demo data for ${config.method} ${config.url}`)
  return { data, status: 200, statusText: 'OK', headers: {}, config }
}
