import { FormFooter } from '../document/FormFooter'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { useNewProject } from '@/common/hooks/useNewProject'

export function NewProjectForm({ onCreated }: { onCreated: () => void }) {
  const { submit, isPending, error } = useNewProject(onCreated)

  return (
    <form onSubmit={submit} className="grid gap-5">
      <div className="grid gap-2">
        <Label htmlFor="project-name">Name</Label>
        <Input id="project-name" name="name" maxLength={60} autoComplete="off" />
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
      <FormFooter error={error} isPending={isPending} label="Create project" pendingLabel="Creating…" />
    </form>
  )
}
