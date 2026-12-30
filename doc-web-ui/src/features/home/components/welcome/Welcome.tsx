import { APP_NAME } from '@/common/utils/appName'
import { SignInButton } from '@/features/auth/components/SignInButton'
import { Sketch } from '../Sketch'
import { Examples } from './Examples'
import { Limits } from './Limits'
import { Steps } from './Steps'

export function Welcome() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-20 py-6 lg:gap-28 lg:py-10">
      <div className="flex flex-col items-center gap-6 text-center">
        <Sketch className="w-full max-w-3xl" />
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          New on a project? Start here.
        </h1>
        <p className="max-w-xl text-lg text-pretty text-muted-foreground">
          The answer is somewhere in the documents. Ask {APP_NAME} what you would ask a colleague, and it finds the page
          for you.
        </p>
        <SignInButton />
      </div>
      <Steps />
      <Examples />
      <Limits />
    </div>
  )
}
