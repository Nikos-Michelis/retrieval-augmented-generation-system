import { Link } from 'react-router'
import { hasProjects } from '@/common/api/projects'
import { AsyncBoundary } from '@/common/components/feedback/AsyncBoundary'
import { PageLoader } from '@/common/components/feedback/PageLoader'
import { Button } from '@/common/components/ui/button'
import { APP_NAME } from '@/common/utils/appName'
import { AI_DISCLAIMER } from '@/common/utils/disclaimer'
import { StarterQuestions } from '@/features/conversations/components/chat/StarterQuestions'
import { useHomeQuestion } from '../hooks/useHomeQuestion'
import { ProjectList } from './ProjectList'
import { ProjectSelect } from './ProjectSelect'
import { QuestionBox } from './QuestionBox'
import { Sketch } from './Sketch'

const STARTERS = ['How do I run it locally?', 'How do we deploy?', 'How do I get access?']

export function AskHome() {
  const { projectId, setProjectId, ask, submit } = useHomeQuestion()

  return (
    <div className="flex flex-1 flex-col items-center gap-14 py-2 lg:py-4">
      <div className="flex w-full max-w-2xl flex-col gap-6">
        <div className="text-center">
          <Sketch className="h-32 sm:h-48" />
          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            New on a project? Start here.
          </h1>
          <p className="mt-3 text-lg text-pretty text-muted-foreground">
            Ask what you would ask a colleague. {APP_NAME} looks it up in the project guides and shows you the page.
          </p>
        </div>
        <QuestionBox onSubmit={submit}>
          {hasProjects ? (
            <AsyncBoundary fallback={null}>
              <ProjectSelect value={projectId} onChange={setProjectId} />
            </AsyncBoundary>
          ) : null}
        </QuestionBox>
        <StarterQuestions questions={STARTERS} onAsk={ask} />
        <p className="text-center text-sm text-pretty text-muted-foreground">{AI_DISCLAIMER}</p>
      </div>
      {hasProjects ? (
        <AsyncBoundary fallback={<PageLoader />}>
          <ProjectList />
        </AsyncBoundary>
      ) : null}
      <Button variant="link" asChild>
        <Link to="/documents">See all documents</Link>
      </Button>
    </div>
  )
}
