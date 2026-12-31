import type { ReactNode } from 'react'
import { hasProjects } from '@/common/api/projects'
import { useUpload } from '../../hooks/useUpload'
import { UploadButton } from './UploadButton'
import { UploadDialog } from './UploadDialog'

/** The children stand beside the button. */
export function Upload({ children }: { children: ReactNode }) {
  const upload = useUpload()

  return (
    <div className="flex max-w-sm flex-col gap-1.5 @2xl/main:items-end @2xl/main:text-right">
      <div className="flex flex-wrap gap-2">
        {children}
        {hasProjects ? <UploadDialog upload={upload} /> : <UploadButton upload={upload} />}
      </div>
      <p className="text-xs text-muted-foreground">Up to 50 MB. Every employee can read what you upload.</p>
      {/* The dialog shows its own error. */}
      {upload.error && !hasProjects ? (
        <p role="alert" className="text-sm font-medium">
          {upload.error}
        </p>
      ) : null}
      {upload.uploadedName ? (
        <p role="status" className="text-sm break-all">
          {upload.uploadedName} was uploaded.
        </p>
      ) : null}
    </div>
  )
}
