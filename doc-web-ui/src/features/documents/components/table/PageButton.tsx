import type { LucideIcon } from 'lucide-react'
import { Button } from '@/common/components/ui/button'

type Props = { label: string; Icon: LucideIcon; disabled: boolean; onClick: () => void }

export function PageButton({ label, Icon, disabled, onClick }: Props) {
  return (
    <Button variant="outline" size="icon-sm" aria-label={label} disabled={disabled} onClick={onClick}>
      <Icon aria-hidden="true" />
    </Button>
  )
}
