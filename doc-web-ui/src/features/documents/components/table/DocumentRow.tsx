import { FileTextIcon } from 'lucide-react'
import { Link } from 'react-router'
import type { Document } from '@/common/api/documents'
import { DocumentMenu } from '@/common/components/document/DocumentMenu'
import { ProjectName } from '@/common/components/document/ProjectName'
import { StatusBadge } from '@/common/components/document/StatusBadge'
import { Checkbox } from '@/common/components/ui/checkbox'
import { TableCell, TableRow } from '@/common/components/ui/table'
import { formatDate } from '@/common/utils/formatDate'
import { formatSize } from '@/common/utils/formatSize'
import type { ColumnKey } from '../../hooks/useColumns'

type Props = {
  document: Document
  isVisible: (column: ColumnKey) => boolean
  isSelected: boolean
  onSelect: (isSelected: boolean) => void
}

export function DocumentRow({ document, isVisible, isSelected, onSelect }: Props) {
  return (
    <TableRow className="relative" data-state={isSelected ? 'selected' : undefined}>
      <TableCell className="w-0 pr-2 pl-4">
        {/* Above the link of the row, with room around it, so that a near miss does not open the document. */}
        <div className="flex">
          <Checkbox
            className="relative z-10 after:absolute after:-inset-3.5"
            aria-label={`Select ${document.fileName}`}
            checked={isSelected}
            onCheckedChange={(checked) => onSelect(checked === true)}
          />
        </div>
      </TableCell>
      <TableCell className="min-w-48 font-medium whitespace-normal">
        <span className="flex items-center gap-2 break-all">
          <FileTextIcon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
          {/* The link covers its whole row. */}
          <Link
            to={`/documents/${document.id}`}
            className="outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
          >
            {document.fileName}
          </Link>
        </span>
      </TableCell>
      {isVisible('project') ? (
        <TableCell>
          <ProjectName projectId={document.projectId} />
        </TableCell>
      ) : null}
      {isVisible('status') ? (
        <TableCell>
          <StatusBadge status={document.status} />
        </TableCell>
      ) : null}
      {isVisible('size') ? (
        <TableCell className="text-right tabular-nums">{formatSize(document.sizeBytes)}</TableCell>
      ) : null}
      {isVisible('uploaded') ? (
        <TableCell className="text-right tabular-nums">{formatDate(document.createdAt)}</TableCell>
      ) : null}
      <TableCell className="py-1 pr-4">
        {/* Above the link of the row, so that a click here does not open the document. */}
        <div className="relative z-10">
          <DocumentMenu document={document} />
        </div>
      </TableCell>
    </TableRow>
  )
}
