import { Avatar, AvatarFallback } from '../ui/avatar'

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export function UserAvatar({ name, className }: { name: string; className?: string }) {
  return (
    <Avatar className={className ?? 'rounded-lg'}>
      <AvatarFallback className="rounded-lg">{initials(name)}</AvatarFallback>
    </Avatar>
  )
}
