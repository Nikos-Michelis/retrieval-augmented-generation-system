import { Building2Icon, ShieldIcon } from 'lucide-react'
import type { Project } from '@/common/api/projects'
import { ClassificationBadge } from '@/common/components/project/ClassificationBadge'
import { departmentLabel } from '@/common/utils/projectAccess'
import { Detail } from './Detail'

// The color of its badge, so that a confidential project stands out.
const TILES = {
  INTERNAL: 'max-lg:border-info/25 max-lg:bg-info/5',
  CONFIDENTIAL: 'max-lg:border-warning/35 max-lg:bg-warning/10',
} as const

/** Who can read the documents of a project. */
export function AccessDetails({ project }: { project: Project }) {
  return (
    <>
      <Detail label="Department" Icon={Building2Icon}>
        {departmentLabel(project)}
      </Detail>
      <Detail label="Classification" Icon={ShieldIcon} className={TILES[project.classification]}>
        <ClassificationBadge classification={project.classification} />
      </Detail>
    </>
  )
}
