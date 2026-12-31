import { ActivityIcon, FilesIcon, InfoIcon } from 'lucide-react'
import { ProjectStatusBadge } from '@/common/components/project/ProjectStatusBadge'
import type { ProjectWithDocuments } from '@/common/hooks/useProjects'
import { AccessDetails } from './AccessDetails'
import { Detail } from './Detail'
import { DetailsPanel } from './DetailsPanel'
import { DetailTiles } from './DetailTiles'

type Props = { project: ProjectWithDocuments; isInFront: boolean }

/** Only for a small screen. A large one shows these above the documents of the project. */
export function ProjectDetails({ project, isInFront }: Props) {
  return (
    <DetailsPanel name={project.name} isInFront={isInFront} className="lg:hidden">
      <DetailTiles>
        <Detail label="Status" Icon={ActivityIcon}>
          <ProjectStatusBadge status={project.status} />
        </Detail>
        <Detail label="Documents" Icon={FilesIcon}>
          {project.documents.length}
        </Detail>
        <AccessDetails project={project} />
        {project.description ? (
          <Detail label="About" Icon={InfoIcon} className="max-lg:col-span-full">
            {project.description}
          </Detail>
        ) : null}
      </DetailTiles>
    </DetailsPanel>
  )
}
