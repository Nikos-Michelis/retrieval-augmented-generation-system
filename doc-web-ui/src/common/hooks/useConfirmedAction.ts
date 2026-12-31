import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { errorMessage } from '../api/errorMessage'

/** An action that runs only after the user confirms it in a dialog. The dialog stays open when it fails. */
export function useConfirmedAction(action: () => Promise<void>) {
  const [isOpen, setIsOpen] = useState(false)
  const { mutate, reset, isPending, error } = useMutation({ mutationFn: action, onSuccess: () => setIsOpen(false) })

  function changeOpen(shouldOpen: boolean): void {
    if (isPending) return
    reset()
    setIsOpen(shouldOpen)
  }

  return { isOpen, changeOpen, confirm: () => mutate(), isPending, error: error && errorMessage(error) }
}
