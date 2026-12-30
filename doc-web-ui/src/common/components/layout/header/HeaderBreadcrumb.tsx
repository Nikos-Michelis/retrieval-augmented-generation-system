import { Suspense } from 'react'
import { ErrorBoundary } from 'react-error-boundary'
import { useLocation, useMatch } from 'react-router'
import { Breadcrumb, BreadcrumbList } from '@/common/components/ui/breadcrumb'
import { isCurrent, MORE_ITEMS, NAV_ITEMS } from '../navItems'
import { CrumbLink } from './CrumbLink'
import { CurrentCrumb } from './CurrentCrumb'
import { DocumentCrumbs } from './DocumentCrumbs'
import { ProjectTitle } from './ProjectTitle'

/** Where the user is: Home, then the project, then the document. */
export function HeaderBreadcrumb() {
  const { pathname } = useLocation()
  const projectId = useMatch('/projects/:projectId')?.params.projectId
  const documentId = useMatch('/documents/:documentId')?.params.documentId
  const title = [...NAV_ITEMS, ...MORE_ITEMS].find((item) => isCurrent(item, pathname))?.label

  return (
    <Breadcrumb className="min-w-0">
      <BreadcrumbList className="flex-nowrap">
        {/* On a phone there is no room for it, and the logo in the menu leads there too. */}
        <CrumbLink to="/" className="max-sm:hidden">
          Home
        </CrumbLink>
        <ErrorBoundary key={pathname} fallback={<CurrentCrumb>{documentId ? 'Document' : 'Project'}</CurrentCrumb>}>
          <Suspense>
            {documentId ? <DocumentCrumbs documentId={documentId} /> : null}
            {projectId ? (
              <CurrentCrumb>
                <ProjectTitle projectId={projectId} />
              </CurrentCrumb>
            ) : null}
            {title ? <CurrentCrumb>{title}</CurrentCrumb> : null}
          </Suspense>
        </ErrorBoundary>
      </BreadcrumbList>
    </Breadcrumb>
  )
}
