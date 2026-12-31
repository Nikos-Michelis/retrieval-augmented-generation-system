import { useState } from 'react'
import { MessageError } from '../api/errorMessage'
import { GENERAL_ID, type ProjectTarget } from '../api/projects'
import { checkProjectName } from '../utils/projectName'
import { useProjectAccess } from './useProjectAccess'
import { useProjects } from './useProjects'

export const NEW_PROJECT = 'new'

/** The choice of where a document belongs. An archived project takes no new ones. Without an initial value, nothing is chosen for the user. */
export function useProjectField(initial = '') {
  const projects = useProjects()
  const [choice, setChoice] = useState(initial)
  const [newName, setNewName] = useState('')
  const access = useProjectAccess()
  const options = projects.filter(({ uuid, status }) => status === 'ACTIVE' || uuid === initial)

  /** Throws a message for the user when the choice is not complete. */
  function getTarget(): ProjectTarget {
    if (!choice) throw new MessageError('Choose where this document belongs.')
    if (choice !== NEW_PROJECT) return { projectId: choice === GENERAL_ID ? null : choice }
    const name = checkProjectName(newName, projects, 'Choose it from the list.')
    return { newProject: { name, ...access.getAccess() } }
  }

  return { options, choice, setChoice, newName, setNewName, access, getTarget }
}
