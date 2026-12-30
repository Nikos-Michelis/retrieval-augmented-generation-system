import { LoaderCircleIcon, UploadIcon } from 'lucide-react'
import { Button } from '@/common/components/ui/button'
import type { useUpload } from '../../hooks/useUpload'

/** Uploads the file as soon as it is chosen. */
export function UploadButton({ upload: { selectFile, isUploading } }: { upload: ReturnType<typeof useUpload> }) {
  return (
    <Button
      asChild
      size="sm"
      className="w-fit has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50 has-disabled:opacity-50"
    >
      <label>
        {isUploading ? <LoaderCircleIcon className="animate-spin" /> : <UploadIcon />}
        {isUploading ? 'Uploading…' : 'Upload PDF'}
        <input
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          disabled={isUploading}
          onChange={selectFile}
        />
      </label>
    </Button>
  )
}
