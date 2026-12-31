import { FileTextIcon } from 'lucide-react'
import { Link } from 'react-router'
import { StatusBadge } from '@/common/components/document/StatusBadge'
import { ProjectFacts } from '@/common/components/project/ProjectFacts'
import type { ProjectWithDocuments } from '@/common/hooks/useProjects'
import { FirstUpload } from '@/features/documents/components/table/FirstUpload'

export function ProjectDocuments({ project }: { project: ProjectWithDocuments }) {
  const { uuid, description, status, documents } = project

  return (
    <section
      aria-labelledby="project-documents"
      className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-6"
    >
      <div>
        <h2 id="project-documents" className="font-medium">
          Documents
        </h2>
        <p className="text-sm text-muted-foreground max-lg:hidden">{description}</p>
      </div>
      {/* A small screen has them in the details. */}
      <div className="max-lg:hidden">
        <ProjectFacts project={project} />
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
          {status === 'ACTIVE' ? <FirstUpload projectId={uuid} /> : null}
        </div>
      )}
    </section>
  )
}
