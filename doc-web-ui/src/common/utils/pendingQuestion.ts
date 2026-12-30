/** The question that one page hands to the next in the router state. */
export function pendingQuestion(state: unknown): string | null {
  const question = state && typeof state === 'object' && 'question' in state ? state.question : null
  return typeof question === 'string' ? question : null
}
