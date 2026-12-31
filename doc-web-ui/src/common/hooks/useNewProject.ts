import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { errorMessage } from '../api/errorMessage'
import { createProject, projectsQuery } from '../api/projects'
import { checkProjectName } from '../utils/projectName'
import { useProjectAccess } from './useProjectAccess'
import { useProjects } from './useProjects'

/** Creates a project from the form, and opens it. */
export function useNewProject(onCreated: () => void) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const projects = useProjects()
  const access = useProjectAccess()
  const { mutate, isPending, error } = useMutation({
    mutationFn: async (form: FormData) => {
      const name = checkProjectName(String(form.get('name')), projects, 'Choose another name.')
      return createProject({
        name,
        description: String(form.get('description')).trim(),
        ...access.getAccess(),
      })
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: projectsQuery.queryKey }),
  })

  function submit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    if (isPending) return
    // Does not run when the user has closed the form.
    mutate(new FormData(event.currentTarget), {
      onSuccess: ({ uuid }) => {
        onCreated()
        void navigate(`/projects/${uuid}`)
      },
    })
  }

  return { access, submit, isPending, error: error && errorMessage(error) }
}
