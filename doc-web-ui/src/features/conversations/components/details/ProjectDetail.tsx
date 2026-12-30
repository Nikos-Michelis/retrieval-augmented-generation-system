import { Link } from 'react-router'
import type { Document } from '@/common/api/documents'
import { GENERAL_ID } from '@/common/api/projects'
import { ProjectName } from '@/common/components/document/ProjectName'
import { Detail } from './Detail'

export function ProjectDetail({ document: { projectId } }: { document: Document }) {
  return (
    <Detail label="Project">
      <Link to={`/projects/${projectId ?? GENERAL_ID}`} className="underline underline-offset-4">
        <ProjectName projectId={projectId} />
      </Link>
    </Detail>
  )
}
