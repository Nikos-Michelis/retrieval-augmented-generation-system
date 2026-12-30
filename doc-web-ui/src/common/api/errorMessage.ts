import { isAxiosError } from 'axios'

const FALLBACK = 'Something went wrong. Please try again.'

/** An error whose message is written for the user. */
export class MessageError extends Error {}

/** The API's own message for a request the user can correct, a general one for everything else. */
export function errorMessage(error: unknown): string {
  if (error instanceof MessageError) return error.message
  if (!isAxiosError<{ error?: string }>(error)) return FALLBACK
  if (!error.response) return 'The server cannot be reached. Please try again.'
  if (error.response.status === 413) return 'This file is too big.'
  if (error.response.status === 415) return 'This file type is not supported.'
  if (error.response.status < 500) return error.response.data?.error ?? FALLBACK
  return FALLBACK
}
