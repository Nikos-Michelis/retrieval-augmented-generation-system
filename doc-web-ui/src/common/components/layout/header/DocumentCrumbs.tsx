import { GENERAL_ID, hasProjects } from '@/common/api/projects'
import { ProjectName } from '@/common/components/document/ProjectName'
import { useDocument } from '@/common/hooks/useDocument'
import { CrumbLink } from './CrumbLink'
import { CurrentCrumb } from './CurrentCrumb'

export function DocumentCrumbs({ documentId }: { documentId: string }) {
  const { fileName, projectId } = useDocument(documentId)

  return (
    <>
      {hasProjects ? (
        <CrumbLink to={`/projects/${projectId ?? GENERAL_ID}`}>
          <ProjectName projectId={projectId} />
        </CrumbLink>
      ) : (
        <CrumbLink to="/documents">Documents</CrumbLink>
      )}
      <CurrentCrumb>{fileName}</CurrentCrumb>
    </>
  )
}
