import { FileTextIcon } from 'lucide-react'
import { Button } from '@/common/components/ui/button'
import type { Citation } from '../../api/answer'

type Props = { citations: Citation[]; showFileNames: boolean; onOpen: (citation: Citation) => void }

export function Sources({ citations, showFileNames, onOpen }: Props) {
  return (
    <ul aria-label="Sources" className="flex flex-wrap gap-2">
      {citations.map((citation) => (
        <li key={citation.number} className="max-w-full">
          <Button
            variant="outline"
            size="sm"
            className="max-w-full font-normal"
            title={citation.content}
            onClick={() => onOpen(citation)}
          >
            <FileTextIcon aria-hidden="true" className="text-muted-foreground" />
            <span className="truncate">{showFileNames ? citation.fileName : (citation.section ?? 'Source')}</span>
            <span className="text-muted-foreground">
              page {citation.page}
              {showFileNames && citation.projectName ? `, ${citation.projectName}` : null}
            </span>
          </Button>
        </li>
      ))}
    </ul>
  )
}
