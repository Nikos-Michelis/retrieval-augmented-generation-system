import { FormFooter } from '@/common/components/document/FormFooter'
import { ProjectField } from '@/common/components/document/ProjectField'
import { Input } from '@/common/components/ui/input'
import { Label } from '@/common/components/ui/label'
import type { useUpload } from '../../hooks/useUpload'
import { useUploadForm } from '../../hooks/useUploadForm'

type Props = { upload: ReturnType<typeof useUpload>; projectId?: string; onDone: () => void }

export function UploadForm({ upload, projectId, onDone }: Props) {
  const { field, submit } = useUploadForm(upload, projectId, onDone)

  return (
    <form onSubmit={submit} className="grid gap-5">
      <div className="grid gap-2">
        <Label htmlFor="file">PDF file</Label>
        <Input id="file" name="file" type="file" accept="application/pdf,.pdf" />
      </div>
      <ProjectField field={field} />
      <FormFooter error={upload.error} isPending={upload.isUploading} label="Upload" pendingLabel="Uploading…" />
    </form>
  )
}
