import { FileTextIcon } from 'lucide-react'
import { Link } from 'react-router'
import type { Document } from '@/common/api/documents'
import { StatusBadge } from '@/common/components/document/StatusBadge'
import { Button } from '@/common/components/ui/button'
import { FirstUpload } from '@/features/documents/components/table/FirstUpload'

type Props = { projectId: string; description: string; documents: Document[]; onShowConversation: () => void }

export function ProjectDocuments({ projectId, description, documents, onShowConversation }: Props) {
  return (
    <section
      aria-labelledby="project-documents"
      className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="project-documents" className="font-medium">
            Documents
          </h2>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <Button variant="outline" size="sm" className="lg:hidden" onClick={onShowConversation}>
          Show conversation
        </Button>
      </div>
      {documents.length > 0 ? (
        <ul className="divide-y rounded-lg border bg-card">
          {documents.map(({ id, fileName, status }) => (
            <li key={id}>
              <Link
                to={`/documents/${id}`}
                className="flex items-center gap-3 px-4 py-3 text-sm outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
              >
                <FileTextIcon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
                <span className="mr-auto min-w-0 font-medium break-all">{fileName}</span>
                <StatusBadge status={status} />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-start gap-3 text-sm text-muted-foreground">
          <p>This project has no documents.</p>
          <FirstUpload projectId={projectId} />
        </div>
      )}
    </section>
  )
}
