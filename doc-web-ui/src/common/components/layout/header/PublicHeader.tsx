import { HomeLink } from '../HomeLink'
import { ThemeToggle } from '../ThemeToggle'

/** The header while nobody is signed in. */
export function PublicHeader() {
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4 lg:px-6">
      <HomeLink />
      <div className="ml-auto flex items-center gap-2">
        <ThemeToggle />
      </div>
    </header>
  )
}
