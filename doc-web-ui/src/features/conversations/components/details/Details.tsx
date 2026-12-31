import type { Document } from '@/common/api/documents'
import { DocumentActions } from '@/common/components/document/DocumentActions'
import { DetailList } from './DetailList'
import { DetailsPanel } from './DetailsPanel'

type Props = { document: Document; isInFront: boolean }

export function Details({ document, isInFront }: Props) {
  return (
    <DetailsPanel name={document.fileName} isInFront={isInFront}>
      <DetailList document={document} />
      <DocumentActions document={document} />
    </DetailsPanel>
  )
}
