import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { FormEvent } from 'react'
import { documentsQuery, type Document } from '../api/documents'
import { errorMessage } from '../api/errorMessage'
import { assignProject, GENERAL_ID, projectsQuery } from '../api/projects'
import { useProjectField } from './useProjectField'

export function useMoveDocument({ id, projectId }: Document, onDone: () => void) {
  const queryClient = useQueryClient()
  const field = useProjectField(projectId ?? GENERAL_ID)
  const { mutate, isPending, error } = useMutation({
    mutationFn: async () => assignProject(id, field.getTarget()),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: projectsQuery.queryKey })
      await queryClient.invalidateQueries({ queryKey: documentsQuery.queryKey })
      onDone()
    },
  })

  function submit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    if (!isPending) mutate()
  }

  return { field, submit, isPending, error: error && errorMessage(error) }
}
