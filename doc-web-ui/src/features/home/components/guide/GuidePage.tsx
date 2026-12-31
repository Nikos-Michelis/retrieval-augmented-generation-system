import { hasProjects } from '@/common/api/projects'
import { APP_NAME } from '@/common/utils/appName'
import { AskSketch } from './AskSketch'
import { CheckSketch } from './CheckSketch'
import { GuideStep } from './GuideStep'
import { Problem } from './Problem'
import { ProjectSketch } from './ProjectSketch'
import { UploadSketch } from './UploadSketch'

/** Explains the app to someone who has just signed in. The header has the title. */
export function GuidePage() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-20 py-4 lg:py-8">
      <Problem />
      <section aria-labelledby="steps">
        <h2 id="steps" className="text-2xl font-semibold tracking-tight">
          With {APP_NAME}, you ask once
        </h2>
        <ol className="mt-8 grid gap-x-12 gap-y-16 md:grid-cols-2">
          <GuideStep
            title="Feed it your guides"
            text="Upload a PDF. When its status is Ready, you can ask about it."
            action={{ to: '/documents', label: 'Upload a guide' }}
          >
            <UploadSketch />
          </GuideStep>
          {hasProjects ? (
            <GuideStep
              title="Give each guide a home"
              text="Choose its project when you upload it, or General when it counts for every project."
              action={{ to: '/', label: 'See the projects' }}
            >
              <ProjectSketch />
            </GuideStep>
          ) : null}
          <GuideStep
            title="Ask what you would ask a colleague"
            text="Use your own words. You do not need to know which file has the answer."
            action={{ to: '/search', label: 'Ask a question' }}
          >
            <AskSketch />
          </GuideStep>
          <GuideStep
            title="Check what it tells you"
            text="An AI model writes the answer and can be wrong. Open the source under it, which names the file and the page."
            action={{ to: '/documents', label: 'See the documents' }}
          >
            <CheckSketch />
          </GuideStep>
        </ol>
      </section>
    </div>
  )
}
