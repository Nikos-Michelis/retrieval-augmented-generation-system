import { useState } from 'react'
import type { Classification, NewProject } from '../api/projects'
import { checkDepartment, NO_DEPARTMENT } from '../utils/projectAccess'

/** The classification and department of a new project. The department is never chosen for the user. */
export function useProjectAccess() {
  const [classification, setClassification] = useState<Classification>('INTERNAL')
  const [department, setDepartment] = useState('')

  function changeClassification(next: string): void {
    setClassification(next === 'CONFIDENTIAL' ? 'CONFIDENTIAL' : 'INTERNAL')
    // "No department" would silently become "Whole company".
    if (department === NO_DEPARTMENT) setDepartment('')
  }

  /** Throws a message for the user when the choice is not complete. */
  function getAccess(): Pick<NewProject, 'classification' | 'departmentId'> {
    return { classification, departmentId: checkDepartment(department) }
  }

  return { classification, changeClassification, department, setDepartment, getAccess }
}
