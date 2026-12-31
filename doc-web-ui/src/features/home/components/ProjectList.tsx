import { PlusIcon } from 'lucide-react'
import { Link } from 'react-router'
import { NewProjectDialog } from '@/common/components/project/NewProjectDialog'
import { ProjectStatusBadge } from '@/common/components/project/ProjectStatusBadge'
import { Button } from '@/common/components/ui/button'
import { DialogTrigger } from '@/common/components/ui/dialog'
import { useProjects } from '@/common/hooks/useProjects'

export function ProjectList() {
  const projects = useProjects()

  return (
    <section aria-labelledby="projects" className="w-full max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 id="projects" className="text-lg font-medium">
          Or open your project
        </h2>
        <NewProjectDialog>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <PlusIcon />
              New project
            </Button>
          </DialogTrigger>
        </NewProjectDialog>
      </div>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2">
        {projects.map(({ uuid, name, description, status, documents }) => (
          <li key={uuid}>
            <Link
              to={`/projects/${uuid}`}
              className="flex h-full flex-col gap-1 rounded-xl border bg-card p-5 outline-none hover:border-ring focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                <span className="min-w-0 font-medium break-words">{name}</span>
                <ProjectStatusBadge status={status} />
              </span>
              <span className="text-muted-foreground">{description}</span>
              <span className="mt-2 text-sm text-muted-foreground">
                {documents.length} {documents.length === 1 ? 'document' : 'documents'}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
