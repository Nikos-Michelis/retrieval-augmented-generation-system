import { UploadIcon } from 'lucide-react'
import { Button } from '@/common/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/common/components/ui/dialog'
import type { useUpload } from '../../hooks/useUpload'
import { useUploadDialog } from '../../hooks/useUploadForm'
import { UploadForm } from './UploadForm'

type Props = { upload: ReturnType<typeof useUpload>; label?: string; projectId?: string }

/** Asks for the project too, so it is only for data that has projects. */
export function UploadDialog({ upload, label = 'Upload PDF', projectId }: Props) {
  const { isOpen, changeOpen, close } = useUploadDialog(upload)

  return (
    <Dialog open={isOpen} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <UploadIcon />
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload a PDF</DialogTitle>
          <DialogDescription>Up to 50 MB. Every employee can read what you upload.</DialogDescription>
        </DialogHeader>
        <UploadForm upload={upload} projectId={projectId} onDone={close} />
      </DialogContent>
    </Dialog>
  )
}
