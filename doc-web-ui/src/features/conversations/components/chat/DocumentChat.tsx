import { Link } from 'react-router'
import type { Document } from '@/common/api/documents'
import { Button } from '@/common/components/ui/button'
import { canLimitQuestions, type Citation } from '../../api/answer'
import { Notice } from '../shared/Notice'
import { Chat } from './Chat'

type Props = { document: Document; onOpenSource: (citation: Citation) => void }

export function DocumentChat({ document: { id, fileName, status }, onOpenSource }: Props) {
  if (status === 'FAILED') {
    return (
      <Notice
        title="This document could not be processed"
        text="You cannot ask questions about it. A scanned PDF without text is a common reason."
      />
    )
  }
  if (status !== 'READY') {
    return (
      <Notice
        title={status === 'PENDING' ? 'This document is waiting to be processed' : 'This document is being processed'}
        text="You can ask questions as soon as it is ready. This page updates by itself."
      />
    )
  }
  if (!canLimitQuestions) {
    return (
      <Notice
        title="Questions about one document are not available yet"
        text="The API always searches all documents, so an answer here could come from another file."
      >
        <Button asChild>
          <Link to="/search">Ask all documents</Link>
        </Button>
      </Notice>
    )
  }
  return (
    <Chat
      topic={id}
      title={fileName}
      greeting={`What do you want to know about ${fileName}?`}
      showFileNames={false}
      onOpenSource={onOpenSource}
    />
  )
}
