import type { KeyboardEvent } from 'react'

export const MAX_QUESTION_LENGTH = 500

export function readQuestion(form: HTMLFormElement): string | null {
  const question = new FormData(form).get('question')
  return typeof question === 'string' && question.trim() ? question.trim() : null
}

export function submitOnEnter(event: KeyboardEvent<HTMLTextAreaElement>): void {
  if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
  event.preventDefault()
  event.currentTarget.form?.requestSubmit()
}

function questionField(form: HTMLFormElement): HTMLTextAreaElement | null {
  const field = form.elements.namedItem('question')
  return field instanceof HTMLTextAreaElement ? field : null
}

export function focusQuestion(form: HTMLFormElement): void {
  questionField(form)?.focus()
}

/** Adds the text after what the user has already typed. */
export function addToQuestion(form: HTMLFormElement, text: string): void {
  const field = questionField(form)
  if (!field) return
  field.value = [field.value.trim(), text].filter(Boolean).join(' ').slice(0, MAX_QUESTION_LENGTH)
  field.focus()
}
