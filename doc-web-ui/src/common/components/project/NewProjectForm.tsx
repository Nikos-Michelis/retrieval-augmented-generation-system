import { MAX_PROJECT_NAME } from '@/common/api/projects'
import { FormFooter } from '../document/FormFooter'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { useNewProject } from '@/common/hooks/useNewProject'
import { ProjectAccessFields } from './ProjectAccessFields'

export function NewProjectForm({ onCreated }: { onCreated: () => void }) {
  const { access, submit, isPending, error } = useNewProject(onCreated)

  return (
    <form onSubmit={submit} className="grid gap-5">
      <div className="grid gap-2">
        <Label htmlFor="project-name">Name</Label>
        <Input id="project-name" name="name" maxLength={MAX_PROJECT_NAME} autoComplete="off" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="project-description">Description (optional)</Label>
        <Input
          id="project-description"
          name="description"
          maxLength={120}
          autoComplete="off"
          placeholder="What it is, in one line"
        />
      </div>
      <ProjectAccessFields access={access} />
      <FormFooter error={error} isPending={isPending} label="Create project" pendingLabel="Creating…" />
    </form>
  )
}
