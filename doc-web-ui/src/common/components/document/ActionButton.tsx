import type { DocumentAction } from '@/common/hooks/useDocumentActions'
import { Button } from '../ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip'

export function ActionButton({ action: { label, Icon, disabledReason, run } }: { action: DocumentAction }) {
  return (
    <Tooltip open={disabledReason ? undefined : false}>
      <TooltipTrigger asChild>
        {/* aria-disabled and not disabled, so that the reason can still be read on hover and focus. */}
        <Button
          variant="outline"
          size="sm"
          aria-disabled={disabledReason !== null}
          className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
          onClick={disabledReason ? undefined : run}
        >
          <Icon aria-hidden="true" />
          {label}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{disabledReason}</TooltipContent>
    </Tooltip>
  )
}
