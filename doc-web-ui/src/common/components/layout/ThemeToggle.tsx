import { MoonIcon, SunIcon } from 'lucide-react'
import { useTheme } from '@/common/hooks/useTheme'
import { Button } from '../ui/button'

export function ThemeToggle() {
  const [theme, setTheme] = useTheme()

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
    >
      {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
    </Button>
  )
}
