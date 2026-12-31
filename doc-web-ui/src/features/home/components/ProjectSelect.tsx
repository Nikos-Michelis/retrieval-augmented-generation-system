import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/common/components/ui/select'
import { useProjects } from '@/common/hooks/useProjects'
import { ALL_PROJECTS } from '../hooks/useHomeQuestion'

type Props = { value: string; onChange: (projectId: string) => void }

export function ProjectSelect({ value, onChange }: Props) {
  const projects = useProjects()

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger size="sm" aria-label="Project">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL_PROJECTS}>All documents</SelectItem>
        {projects.map(({ uuid, name }) => (
          <SelectItem key={uuid} value={uuid}>
            {name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
