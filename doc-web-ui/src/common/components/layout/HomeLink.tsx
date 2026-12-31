import { Link } from 'react-router'
import { APP_NAME } from '@/common/utils/appName'
import { Logo } from './Logo'

/** The logo and the app name, as a link to the home page. */
export function HomeLink({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      to="/"
      onClick={onClick}
      className="flex w-fit items-center touch:min-h-11 gap-2 rounded-md p-1.5 font-semibold outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <Logo className="size-7" />
      {APP_NAME}
    </Link>
  )
}
