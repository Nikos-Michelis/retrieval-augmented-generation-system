import { MessageError } from '../api/errorMessage'
import type { Classification, Project } from '../api/projects'

/** Stands in the place of a department's uuid for a project without one. */
export const NO_DEPARTMENT = 'none'

/** Without a department, an internal project is for everyone, and a confidential one still only for its members. */
export function noDepartmentLabel(classification: Classification): string {
  return classification === 'CONFIDENTIAL' ? 'No department' : 'Whole company'
}

export function departmentLabel({
  department,
  classification,
}: Pick<Project, 'department' | 'classification'>): string {
  return department?.name ?? noDepartmentLabel(classification)
}

/** Throws a message for the user when nothing is chosen, so that nobody opens a project to everyone by accident. */
export function checkDepartment(choice: string): string | null {
  if (!choice) throw new MessageError('Choose a department for the new project.')
  return choice === NO_DEPARTMENT ? null : choice
}
