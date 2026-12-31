import type { ReactNode } from 'react'
import type { Project } from '@/common/api/projects'
import { departmentLabel } from '@/common/utils/projectAccess'
import { ClassificationBadge } from './ClassificationBadge'
import { ProjectStatusBadge } from './ProjectStatusBadge'

export function ProjectFacts({ project }: { project: Project }) {
  const facts: [string, ReactNode][] = [
    ['Department', departmentLabel(project)],
    ['Classification', <ClassificationBadge classification={project.classification} />],
    ['Status', <ProjectStatusBadge status={project.status} />],
  ]

  return (
    <dl className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
      {facts.map(([label, value]) => (
        <div key={label}>
          <dt className="mb-1 text-xs text-muted-foreground">{label}</dt>
          <dd className="flex min-h-6 items-center">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
