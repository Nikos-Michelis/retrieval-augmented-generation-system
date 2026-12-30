import type { LucideIcon } from 'lucide-react'
import { Card, CardAction, CardDescription, CardFooter, CardHeader, CardTitle } from '@/common/components/ui/card'

type Props = { label: string; value: number; note: string; Icon: LucideIcon }

export function SummaryCard({ label, value, note, Icon }: Props) {
  return (
    <Card className="gap-3 bg-linear-to-t from-primary/5 to-card py-5 shadow-xs dark:bg-card">
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-3xl tabular-nums">{value}</CardTitle>
        <CardAction>
          <Icon aria-hidden="true" className="size-4 text-muted-foreground" />
        </CardAction>
      </CardHeader>
      <CardFooter className="text-sm text-muted-foreground">{note}</CardFooter>
    </Card>
  )
}
