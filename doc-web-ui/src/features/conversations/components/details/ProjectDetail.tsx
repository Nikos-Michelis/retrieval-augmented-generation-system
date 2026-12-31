import { FolderIcon } from 'lucide-react'
import { Link } from 'react-router'
import type { Document } from '@/common/api/documents'
import { GENERAL_ID } from '@/common/api/projects'
import { useProjects } from '@/common/hooks/useProjects'
import { AccessDetails } from './AccessDetails'
import { Detail } from './Detail'

/** The project of a document, which also decides its department and classification. */
export function ProjectDetail({ document: { projectId } }: { document: Document }) {
  const project = useProjects().find(({ uuid }) => uuid === (projectId ?? GENERAL_ID))
  // For a moment, a document can be here before its new project is.
  if (!project) return null

  return (
    <>
      <Detail label="Project" Icon={FolderIcon}>
        <Link
          to={`/projects/${project.uuid}`}
          className="relative underline underline-offset-4 touch:after:absolute touch:after:-inset-x-2 touch:after:-inset-y-3"
        >
          {project.name}
        </Link>
      </Detail>
      <AccessDetails project={project} />
    </>
  )
}
