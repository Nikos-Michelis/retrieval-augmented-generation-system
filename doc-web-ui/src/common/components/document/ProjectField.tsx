import { GENERAL_ID } from '@/common/api/projects'
import { NEW_PROJECT, type useProjectField } from '@/common/hooks/useProjectField'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from '../ui/select'

export function ProjectField({ field }: { field: ReturnType<typeof useProjectField> }) {
  const { projects, choice, setChoice, newName, setNewName } = field

  return (
    <>
      <div className="grid gap-2">
        <Label htmlFor="belongs-to">Belongs to</Label>
        <Select value={choice} onValueChange={setChoice}>
          <SelectTrigger id="belongs-to" className="w-full">
            <SelectValue placeholder="Choose a project" />
          </SelectTrigger>
          <SelectContent>
            {projects.map(({ id, name }) => (
              <SelectItem key={id} value={id}>
                {id === GENERAL_ID ? `${name} (all projects)` : name}
              </SelectItem>
            ))}
            <SelectSeparator />
            <SelectItem value={NEW_PROJECT}>New project…</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {choice === NEW_PROJECT ? (
        <div className="grid gap-2">
          <Label htmlFor="new-project">Name of the new project</Label>
          <Input
            id="new-project"
            maxLength={60}
            autoComplete="off"
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
          />
        </div>
      ) : null}
    </>
  )
}
