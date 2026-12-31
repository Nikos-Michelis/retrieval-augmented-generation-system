import { MoonIcon, SunIcon } from 'lucide-react'
import { useTheme } from '@/common/hooks/useTheme'
import { Button } from '../ui/button'

export function ThemeToggle({ className }: { className?: string }) {
  const [theme, setTheme] = useTheme()

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      className={className}
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
    >
      {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
    </Button>
  )
}
