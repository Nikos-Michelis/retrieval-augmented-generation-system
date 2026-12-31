import type { Document } from '@/common/api/documents'
import { ActionButton } from '@/common/components/document/ActionButton'
import { ConfirmDialog } from '@/common/components/document/ConfirmDialog'
import { Button } from '@/common/components/ui/button'
import { useBulkActions } from '../../hooks/useBulkActions'

type Props = { selected: Document[]; onClear: () => void }

export function BulkActions({ selected, onClear }: Props) {
  const actions = useBulkActions(selected, onClear)

  return (
    <div
      role="group"
      aria-label="Actions for the selected documents"
      className="order-first flex flex-col gap-1.5 @2xl/main:order-none @2xl/main:items-end"
    >
      <div className="flex flex-wrap gap-2">
        {actions.map(({ name, Icon, isDelete, documents, confirmation, disabledReason, title, text, pendingLabel }) => (
          <div key={name}>
            <ActionButton
              action={{
                label: `${name} (${documents.length})`,
                Icon,
                isDelete,
                disabledReason,
                run: () => confirmation.changeOpen(true),
              }}
            />
            <ConfirmDialog
              action={confirmation}
              title={title}
              text={text}
              label={name}
              isDelete={isDelete}
              pendingLabel={pendingLabel}
            />
          </div>
        ))}
        <Button variant="ghost" size="sm" onClick={onClear}>
          Clear
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">Each action takes only the documents it fits.</p>
    </div>
  )
}
