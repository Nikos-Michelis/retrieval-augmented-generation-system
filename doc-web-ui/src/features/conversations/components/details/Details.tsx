import type { Document } from '@/common/api/documents'
import { hasProjects } from '@/common/api/projects'
import { DocumentActions } from '@/common/components/document/DocumentActions'
import { StatusBadge } from '@/common/components/document/StatusBadge'
import { formatDate } from '@/common/utils/formatDate'
import { formatSize } from '@/common/utils/formatSize'
import { Detail } from './Detail'
import { ProjectDetail } from './ProjectDetail'

export function Details({ document }: { document: Document }) {
  const { id, status, sizeBytes, createdAt } = document

  return (
    <section
      aria-label="Details"
      className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 lg:px-6"
    >
      <dl className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
        <Detail label="Status">
          <StatusBadge status={status} />
        </Detail>
        {hasProjects ? <ProjectDetail document={document} /> : null}
        <Detail label="Size">{formatSize(sizeBytes)}</Detail>
        <Detail label="Uploaded">{formatDate(createdAt)}</Detail>
        <Detail label="Document ID">
          <span className="font-mono text-xs break-all">{id}</span>
        </Detail>
      </dl>
      <DocumentActions document={document} />
    </section>
  )
}
