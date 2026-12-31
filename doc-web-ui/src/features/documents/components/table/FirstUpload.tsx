import { useUpload } from '../../hooks/useUpload'
import { UploadDialog } from './UploadDialog'

/** For a project without documents. The form has the project already chosen. */
export function FirstUpload({ projectId }: { projectId: string }) {
  const upload = useUpload()
  return <UploadDialog upload={upload} label="Upload the first guide" projectId={projectId} />
}
