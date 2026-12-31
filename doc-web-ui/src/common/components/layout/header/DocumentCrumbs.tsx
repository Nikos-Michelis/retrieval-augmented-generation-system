import { GENERAL_ID, hasProjects } from '@/common/api/projects'
import { ProjectName } from '@/common/components/document/ProjectName'
import { useDocument } from '@/common/hooks/useDocument'
import { CrumbLink } from './CrumbLink'
import { CurrentCrumb } from './CurrentCrumb'

/** On a small screen only the name: the menu and the details lead to the project. */
export function DocumentCrumbs({ documentId }: { documentId: string }) {
  const { fileName, projectId } = useDocument(documentId)

  return (
    <>
      {hasProjects ? (
        <CrumbLink to={`/projects/${projectId ?? GENERAL_ID}`} className="max-lg:hidden">
          <ProjectName projectId={projectId} />
        </CrumbLink>
      ) : (
        <CrumbLink to="/documents" className="max-lg:hidden">
          Documents
        </CrumbLink>
      )}
      <CurrentCrumb title={fileName} />
    </>
  )
}
