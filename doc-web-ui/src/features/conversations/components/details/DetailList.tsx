import { ActivityIcon, CalendarIcon, FingerprintIcon, HardDriveIcon } from 'lucide-react'
import type { Document } from '@/common/api/documents'
import { hasProjects } from '@/common/api/projects'
import { StatusBadge } from '@/common/components/document/StatusBadge'
import { formatDate } from '@/common/utils/formatDate'
import { formatSize } from '@/common/utils/formatSize'
import { Detail } from './Detail'
import { DetailTiles } from './DetailTiles'
import { ProjectDetail } from './ProjectDetail'

export function DetailList({ document }: { document: Document }) {
  const { id, status, sizeBytes, createdAt } = document

  return (
    <DetailTiles>
      <Detail label="Status" Icon={ActivityIcon}>
        <StatusBadge status={status} />
      </Detail>
      {hasProjects ? <ProjectDetail document={document} /> : null}
      <Detail label="Size" Icon={HardDriveIcon}>
        {formatSize(sizeBytes)}
      </Detail>
      <Detail label="Uploaded" Icon={CalendarIcon}>
        {formatDate(createdAt)}
      </Detail>
      <Detail label="Document ID" Icon={FingerprintIcon} className="max-lg:col-span-full">
        <span className="font-mono text-xs break-all">{id}</span>
      </Detail>
    </DetailTiles>
  )
}
