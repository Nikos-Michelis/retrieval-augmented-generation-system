import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/common/components/ui/select'
import { useProjects } from '@/common/hooks/useProjects'
import { ALL_PROJECTS } from '../../hooks/useDocuments'

type Props = { value: string; onChange: (projectId: string) => void }

export function ProjectFilter({ value, onChange }: Props) {
  const projects = useProjects()

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label="Filter by project" className="max-w-full grow @2xl/main:grow-0">
        <SelectValue placeholder="Unknown project" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL_PROJECTS}>All projects</SelectItem>
        {projects.map(({ uuid, name }) => (
          <SelectItem key={uuid} value={uuid}>
            {name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
