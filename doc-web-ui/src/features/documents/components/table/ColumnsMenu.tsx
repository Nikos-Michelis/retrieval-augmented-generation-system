import { ChevronDownIcon, Columns3Icon } from 'lucide-react'
import { Button } from '@/common/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/common/components/ui/dropdown-menu'
import { COLUMNS, type useColumns } from '../../hooks/useColumns'

export function ColumnsMenu({ isVisible, setVisible }: ReturnType<typeof useColumns>) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm">
          <Columns3Icon aria-hidden="true" />
          Customize columns
          <ChevronDownIcon aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {COLUMNS.map(({ key, label }) => (
          <DropdownMenuCheckboxItem
            key={key}
            checked={isVisible(key)}
            onCheckedChange={(isChecked) => setVisible(key, isChecked)}
            onSelect={(event) => event.preventDefault()} // stay open for the next column
          >
            {label}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
