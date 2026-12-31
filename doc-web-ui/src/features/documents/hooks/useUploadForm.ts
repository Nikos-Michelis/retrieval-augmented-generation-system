import { useState, type FormEvent } from 'react'
import { useProjectField } from '@/common/hooks/useProjectField'
import type { useUpload } from './useUpload'

type Upload = ReturnType<typeof useUpload>

export function useUploadDialog({ isUploading, clearResult }: Upload) {
  const [isOpen, setIsOpen] = useState(false)

  function changeOpen(shouldOpen: boolean): void {
    if (isUploading) return
    clearResult()
    setIsOpen(shouldOpen)
  }

  return { isOpen, changeOpen, close: () => setIsOpen(false) }
}

export function useUploadForm({ send, isUploading }: Upload, projectId: string | undefined, onDone: () => void) {
  const field = useProjectField(projectId)

  function submit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    if (isUploading) return
    const file = new FormData(event.currentTarget).get('file')
    send({ file: file instanceof File ? file : null, getTarget: field.getTarget }, { onSuccess: onDone })
  }

  return { field, submit }
}
