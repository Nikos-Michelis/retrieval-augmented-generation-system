import {
  CircleQuestionMarkIcon,
  FilesIcon,
  HouseIcon,
  MessagesSquareIcon,
  SettingsIcon,
  type LucideIcon,
} from 'lucide-react'

export type NavItem = { to: string; label: string; Icon: LucideIcon }

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Home', Icon: HouseIcon },
  { to: '/documents', label: 'Documents', Icon: FilesIcon },
  { to: '/search', label: 'Ask', Icon: MessagesSquareIcon },
]

/** At the bottom of the sidebar, above the user. */
export const MORE_ITEMS: NavItem[] = [
  { to: '/settings', label: 'Settings', Icon: SettingsIcon },
  { to: '/how-it-works', label: 'How it works', Icon: CircleQuestionMarkIcon },
]

/** The pages of the settings count as one. A document does not count as the list of documents. */
export function isCurrent({ to }: NavItem, pathname: string) {
  return to === pathname || (to === '/settings' && pathname.startsWith('/settings/'))
}
