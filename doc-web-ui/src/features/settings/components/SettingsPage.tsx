import { NavLink, Outlet } from 'react-router'

const SECTIONS = [
  { to: '/settings/account', label: 'Account' },
  { to: '/settings/notifications', label: 'Notifications' },
]

export function SettingsPage() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-8">
      <nav aria-label="Settings" className="flex flex-wrap gap-1 border-b">
        {SECTIONS.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            className="-mb-px rounded-t-md border-b-2 border-transparent px-3 py-2 touch:py-3 text-sm font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:border-foreground aria-[current=page]:text-foreground"
          >
            {label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </div>
  )
}
