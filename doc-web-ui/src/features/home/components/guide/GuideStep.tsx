import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Button } from '@/common/components/ui/button'

type Props = { title: string; text: string; action: { to: string; label: string }; children: ReactNode }

/** One drawing, what it means, and the way to try it. */
export function GuideStep({ title, text, action, children }: Props) {
  return (
    <li className="flex flex-col items-start">
      {children}
      <h3 className="mt-5 text-xl font-semibold tracking-tight">{title}</h3>
      <p className="mt-1 mb-4 text-pretty text-muted-foreground">{text}</p>
      <Button variant="outline" size="sm" className="mt-auto" asChild>
        <Link to={action.to}>{action.label}</Link>
      </Button>
    </li>
  )
}
