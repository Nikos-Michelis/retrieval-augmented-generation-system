import { GENERAL_ID, MAX_PROJECT_NAME } from '@/common/api/projects'
import { NEW_PROJECT, type useProjectField } from '@/common/hooks/useProjectField'
import { ProjectAccessFields } from '../project/ProjectAccessFields'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from '../ui/select'

export function ProjectField({ field }: { field: ReturnType<typeof useProjectField> }) {
  const { options, choice, setChoice, newName, setNewName, access } = field

  return (
    <>
      <div className="grid gap-2">
        <Label htmlFor="belongs-to">Belongs to</Label>
        <Select value={choice} onValueChange={setChoice}>
          <SelectTrigger id="belongs-to" className="w-full">
            <SelectValue placeholder="Choose a project" />
          </SelectTrigger>
          <SelectContent>
            {options.map(({ uuid, name }) => (
              <SelectItem key={uuid} value={uuid}>
                {uuid === GENERAL_ID ? `${name} (all projects)` : name}
              </SelectItem>
            ))}
            <SelectSeparator />
            <SelectItem value={NEW_PROJECT}>New project…</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {choice === NEW_PROJECT ? (
        <>
          <div className="grid gap-2">
            <Label htmlFor="new-project">Name of the new project</Label>
            <Input
              id="new-project"
              maxLength={MAX_PROJECT_NAME}
              autoComplete="off"
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
            />
          </div>
          <ProjectAccessFields access={access} />
        </>
      ) : null}
    </>
  )
}
