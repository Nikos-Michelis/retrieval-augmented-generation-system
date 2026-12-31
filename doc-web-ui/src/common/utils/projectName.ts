import { MessageError } from '../api/errorMessage'
import type { Project } from '../api/projects'

/** Returns the name without spaces around it. Throws a message for the user when it is empty or taken. */
export function checkProjectName(value: string, projects: Project[], hint: string): string {
  const newName = value.trim()
  if (!newName) throw new MessageError('Enter a name for the new project.')
  const existing = projects.find(({ name }) => name.toLowerCase() === newName.toLowerCase())
  if (existing?.status === 'ARCHIVED') {
    throw new MessageError(`${existing.name} already exists, and is archived. Enter another name.`)
  }
  if (existing) throw new MessageError(`${existing.name} already exists. ${hint}`)
  return newName
}
