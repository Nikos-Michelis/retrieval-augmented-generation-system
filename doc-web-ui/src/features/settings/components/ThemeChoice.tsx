import { MoonIcon, SunIcon } from 'lucide-react'
import { ToggleGroup, ToggleGroupItem } from '@/common/components/ui/toggle-group'
import { useTheme } from '@/common/hooks/useTheme'

export function ThemeChoice({ labelledBy }: { labelledBy: string }) {
  const [theme, setTheme] = useTheme()

  return (
    <ToggleGroup
      type="single"
      variant="outline"
      size="sm"
      aria-labelledby={labelledBy}
      value={theme}
      onValueChange={(value) => {
        // Empty when the chosen one is pressed again.
        if (value === 'light' || value === 'dark') setTheme(value)
      }}
    >
      <ToggleGroupItem value="light" className="px-3">
        <SunIcon />
        Light
      </ToggleGroupItem>
      <ToggleGroupItem value="dark" className="px-3">
        <MoonIcon />
        Dark
      </ToggleGroupItem>
    </ToggleGroup>
  )
}
