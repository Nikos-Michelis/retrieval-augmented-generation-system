import type { DocumentAction } from '@/common/hooks/useDocumentActions'
import { cn } from '@/common/utils/cn'
import { DELETE_TEXT } from '@/common/utils/deleteColors'
import { Button } from '../ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip'

type Props = {
  action: DocumentAction
  /** On a small screen, a tile with a round icon. */
  isTile?: boolean
}

export function ActionButton({ action: { label, Icon, isDelete, disabledReason, run }, isTile }: Props) {
  return (
    <Tooltip open={disabledReason ? undefined : false}>
      <TooltipTrigger asChild>
        {/* aria-disabled and not disabled, so that the reason can still be read on hover and focus. */}
        <Button
          variant="outline"
          size="sm"
          aria-disabled={disabledReason !== null}
          className={cn(
            'aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
            isDelete && DELETE_TEXT,
            isTile &&
              'lg:px-2.5 max-lg:h-auto! max-lg:min-h-24 max-lg:py-3 max-lg:whitespace-normal max-lg:flex-col max-lg:rounded-2xl max-lg:bg-card max-lg:px-1 max-lg:text-xs max-lg:active:scale-95',
          )}
          onClick={disabledReason ? undefined : run}
        >
          {isTile ? (
            <span
              className={cn(
                'flex size-10 items-center justify-center rounded-full lg:contents',
                isDelete ? 'bg-danger/10' : 'bg-accent',
              )}
            >
              <Icon aria-hidden="true" className="size-4 max-lg:size-5" />
            </span>
          ) : (
            <Icon aria-hidden="true" />
          )}
          {label}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{disabledReason}</TooltipContent>
    </Tooltip>
  )
}
