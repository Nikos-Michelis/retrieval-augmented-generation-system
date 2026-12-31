import type { ReactNode } from 'react'

type Props = { id: string; title: string; description?: string; action?: ReactNode; children?: ReactNode }

export function SettingsSection({ id, title, description, action, children }: Props) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4">
      <div className="flex min-h-8 items-center justify-between gap-4 max-sm:flex-wrap">
        <div className="min-w-40 flex-1">
          <h2 id={id} className="font-medium">
            {title}
          </h2>
          {description ? <p className="text-sm text-pretty text-muted-foreground">{description}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}
