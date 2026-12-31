import type { NotificationKind } from '@/common/api/notifications'
import { Label } from '@/common/components/ui/label'
import { Switch } from '@/common/components/ui/switch'

const KINDS: { kind: NotificationKind; label: string }[] = [
  { kind: 'ready', label: 'A document is ready' },
  { kind: 'failed', label: 'A document failed' },
  { kind: 'newGuide', label: 'A project has a new guide' },
]

type Props = {
  kinds: Record<NotificationKind, boolean>
  onChange: (kind: NotificationKind, isOn: boolean) => void
}

export function NotificationKinds({ kinds, onChange }: Props) {
  return (
    <ul className="divide-y rounded-lg border bg-card">
      {KINDS.map(({ kind, label }) => (
        <li key={kind} className="flex items-center">
          <Label htmlFor={`notify-${kind}`} className="flex-1 p-4">
            {label}
          </Label>
          <Switch
            id={`notify-${kind}`}
            className="mr-4"
            checked={kinds[kind]}
            onCheckedChange={(isOn) => onChange(kind, isOn)}
          />
        </li>
      ))}
    </ul>
  )
}
