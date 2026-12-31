import { EllipsisVerticalIcon } from 'lucide-react'
import { Fragment } from 'react'
import type { Document } from '@/common/api/documents'
import { useDocumentActions } from '@/common/hooks/useDocumentActions'
import { cn } from '@/common/utils/cn'
import { DELETE_TEXT } from '@/common/utils/deleteColors'
import { Button } from '../ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu'
import { DocumentDialogs } from './DocumentDialogs'

/** The actions behind a three-dot button, for a row of the table. */
export function DocumentMenu({ document }: { document: Document }) {
  const { actions, retryError, menuButton, dialogs } = useDocumentActions(document)

  return (
    <div className="flex items-center justify-end gap-2">
      {retryError ? (
        <p role="alert" className="text-sm text-destructive">
          {retryError}
        </p>
      ) : null}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            ref={menuButton}
            variant="ghost"
            size="icon-sm"
            aria-label={`Actions for ${document.fileName}`}
            className="text-muted-foreground data-[state=open]:bg-accent"
          >
            <EllipsisVerticalIcon aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-36">
          {actions.map(({ label, Icon, isDelete, disabledReason, run }, index) => (
            <Fragment key={label}>
              {index > 0 ? <DropdownMenuSeparator /> : null}
              <DropdownMenuItem
                disabled={disabledReason !== null}
                className={cn(isDelete && DELETE_TEXT)}
                onSelect={run}
              >
                <Icon aria-hidden="true" className={cn(isDelete && 'text-current')} />
                <span className="grid">
                  {label}
                  {disabledReason ? <span className="text-xs">{disabledReason}</span> : null}
                </span>
              </DropdownMenuItem>
            </Fragment>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <DocumentDialogs document={document} {...dialogs} />
    </div>
  )
}
