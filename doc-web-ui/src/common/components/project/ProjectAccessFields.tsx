import { useQuery } from '@tanstack/react-query'
import { departmentsQuery } from '@/common/api/projects'
import type { useProjectAccess } from '@/common/hooks/useProjectAccess'
import { NO_DEPARTMENT, noDepartmentLabel } from '@/common/utils/projectAccess'
import { Label } from '../ui/label'
import { Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from '../ui/select'
import { ClassificationBadge } from './ClassificationBadge'

export function ProjectAccessFields({ access }: { access: ReturnType<typeof useProjectAccess> }) {
  const { classification, changeClassification, department, setDepartment } = access
  // Does not suspend: that would close the dialog around the form.
  const { data: departments, isError } = useQuery(departmentsQuery)
  const placeholder = isError ? 'The departments could not be loaded' : 'Choose a department'

  return (
    <>
      <div className="grid gap-2">
        <Label htmlFor="classification">Classification</Label>
        <Select value={classification} onValueChange={changeClassification}>
          <SelectTrigger id="classification" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="INTERNAL">
              <ClassificationBadge classification="INTERNAL" />
            </SelectItem>
            <SelectItem value="CONFIDENTIAL">
              <ClassificationBadge classification="CONFIDENTIAL" />
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="department">Department</Label>
        <Select value={department} onValueChange={setDepartment} disabled={!departments}>
          <SelectTrigger id="department" className="w-full">
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {departments?.map(({ uuid, name }) => (
              <SelectItem key={uuid} value={uuid}>
                {name}
              </SelectItem>
            ))}
            <SelectSeparator />
            <SelectItem value={NO_DEPARTMENT}>{noDepartmentLabel(classification)}</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </>
  )
}
