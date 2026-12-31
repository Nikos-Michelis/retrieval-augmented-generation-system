import type { ReactNode } from 'react'
import { EmptyDeskSketch } from './EmptyDeskSketch'
import { SignpostSketch } from './SignpostSketch'
import { VersionsSketch } from './VersionsSketch'

/** The first weeks on a project without the app. */
export function Problem() {
  return (
    <section aria-labelledby="problem">
      <h2 id="problem" className="text-2xl font-semibold tracking-tight">
        You join a project. The answer is written down somewhere.
      </h2>
      <ul className="mt-8 grid gap-10 md:grid-cols-3 md:gap-8">
        <Trouble title="It could be anywhere" text="So you search every place, one after the other.">
          <SignpostSketch />
        </Trouble>
        <Trouble title="The one who knows has left" text="Or is in a meeting until Thursday.">
          <EmptyDeskSketch />
        </Trouble>
        <Trouble title="You find it three times" text="And each file says that it is the final one.">
          <VersionsSketch />
        </Trouble>
      </ul>
    </section>
  )
}

function Trouble({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <li>
      {children}
      <h3 className="mt-4 font-medium">{title}</h3>
      <p className="mt-1 text-pretty text-muted-foreground">{text}</p>
    </li>
  )
}
