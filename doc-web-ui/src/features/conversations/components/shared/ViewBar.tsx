import { FilesIcon, FileTextIcon, InfoIcon, MessagesSquareIcon, type LucideIcon } from 'lucide-react'
import { useKeyboardOpen } from '@/common/hooks/useKeyboardOpen'
import { cn } from '@/common/utils/cn'
import type { DocumentView } from '../../hooks/useDocumentView'

const PILLS = { chat: 'translate-x-0', document: 'translate-x-full', details: 'translate-x-[200%]' }

type Props = {
  view: DocumentView
  onChange: (view: DocumentView) => void
  /** A project has a list of documents in the middle. */
  isProject?: boolean
}

/** At the bottom of a small screen, where the thumb is: changes between the parts that a large screen shows together. */
export function ViewBar({ view, onChange, isProject }: Props) {
  // The keyboard leaves too little room for both.
  if (useKeyboardOpen()) return null

  const views: { id: DocumentView; label: string; Icon: LucideIcon }[] = [
    { id: 'chat', label: 'Chat', Icon: MessagesSquareIcon },
    isProject
      ? { id: 'document', label: 'Documents', Icon: FilesIcon }
      : { id: 'document', label: 'Document', Icon: FileTextIcon },
    { id: 'details', label: 'Details', Icon: InfoIcon },
  ]

  return (
    <div className="shrink-0 px-4 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
      <div
        role="group"
        aria-label="View"
        className="@container relative mx-auto grid h-14 max-w-md grid-cols-3 rounded-full border bg-card p-1 shadow-lg"
      >
        {/* One pill that slides to the active view. */}
        <span
          aria-hidden="true"
          className={cn(
            'absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-full bg-primary shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.3,1.3,0.6,1)] motion-reduce:transition-none',
            PILLS[view],
          )}
        />
        {views.map(({ id, label, Icon }) => {
          const isActive = id === view
          return (
            <button
              key={id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onChange(id)}
              className={cn(
                'relative flex items-center justify-center gap-1.5 rounded-full text-xs @min-[19rem]:text-sm font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
                isActive ? 'text-primary-foreground' : 'text-muted-foreground',
              )}
            >
              <Icon aria-hidden="true" className={cn('size-5 transition-colors', isActive && 'text-highlight')} />
              {/* With very large text there is room for the icons only. */}
              <span className="sr-only @min-[14rem]:not-sr-only">{label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
