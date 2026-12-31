import type { ReactNode } from 'react'

type Props = { title: string; text: string; children?: ReactNode }

/** Stands in place of the chat when questions are not possible. */
export function Notice({ title, text, children }: Props) {
  return (
    <div className="m-auto flex max-w-sm flex-col items-center gap-4 p-6 text-center">
      <h2 className="text-lg font-medium">{title}</h2>
      <p className="text-sm text-muted-foreground">{text}</p>
      {children}
    </div>
  )
}
