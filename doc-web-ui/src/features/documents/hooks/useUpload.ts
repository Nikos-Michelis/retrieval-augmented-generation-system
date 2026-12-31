import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { ChangeEvent } from 'react'
import { documentsQuery, uploadDocument } from '@/common/api/documents'
import { errorMessage, MessageError } from '@/common/api/errorMessage'
import { projectsQuery, type ProjectTarget } from '@/common/api/projects'

const MAX_MB = 50 // spring.servlet.multipart.max-file-size in doc-api-search

type UploadRequest = { file: File | null; getTarget?: () => ProjectTarget }

async function validateAndUpload({ file, getTarget }: UploadRequest): Promise<string> {
  if (!file?.name) throw new MessageError('Choose a PDF.')
  if (!file.name.toLowerCase().endsWith('.pdf')) throw new MessageError('Only PDF files are supported.')
  if (file.size === 0) throw new MessageError('This file is empty.')
  if (file.size > MAX_MB * 1024 * 1024) throw new MessageError(`This file is too big. The limit is ${MAX_MB} MB.`)
  await uploadDocument(file, getTarget?.())
  return file.name
}

export function useUpload() {
  const queryClient = useQueryClient()
  const upload = useMutation({
    mutationFn: validateAndUpload,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: projectsQuery.queryKey })
      await queryClient.invalidateQueries({ queryKey: documentsQuery.queryKey })
    },
  })

  function selectFile(event: ChangeEvent<HTMLInputElement>): void {
    const file = event.target.files?.[0]
    if (file) upload.mutate({ file })
    event.target.value = '' // so that the same file can be chosen again after an error
  }

  return {
    selectFile,
    send: upload.mutate,
    clearResult: upload.reset,
    isUploading: upload.isPending,
    uploadedName: upload.data ?? null,
    error: upload.error && errorMessage(upload.error),
  }
}
