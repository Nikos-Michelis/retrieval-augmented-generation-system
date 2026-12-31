import { hasProjects } from '@/common/api/projects'
import { Checkbox } from '@/common/components/ui/checkbox'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/common/components/ui/table'
import { Tabs, TabsContent } from '@/common/components/ui/tabs'
import { cn } from '@/common/utils/cn'
import { useColumns } from '../../hooks/useColumns'
import { useDocuments } from '../../hooks/useDocuments'
import { BulkActions } from './BulkActions'
import { ColumnsMenu } from './ColumnsMenu'
import { DocumentRow } from './DocumentRow'
import { Pagination } from './Pagination'
import { ProjectFilter } from './ProjectFilter'
import { StatusSelect } from './StatusSelect'
import { StatusTabs } from './StatusTabs'
import { Upload } from './Upload'

export function DocumentsTable() {
  const { documents, counts, pagination, selection, isEmpty, status, setStatus, projectId, setProjectId } =
    useDocuments()
  const columns = useColumns()
  const hasSelection = selection.selected.length > 0

  return (
    <Tabs value={status} onValueChange={setStatus} className="gap-4">
      {/* On a narrow page the upload stands above the filters, so that the filters are next to the table. */}
      <div className="flex flex-col gap-4 @2xl/main:flex-row @2xl/main:flex-wrap @2xl/main:items-start @2xl/main:justify-between">
        <div className="flex max-w-full flex-wrap items-center gap-2">
          <StatusSelect value={status} onChange={setStatus} counts={counts} />
          <StatusTabs counts={counts} />
          {hasProjects ? <ProjectFilter value={projectId} onChange={setProjectId} /> : null}
          <div className="@min-[58rem]/main:hidden">
            <ColumnsMenu {...columns} isIcon />
          </div>
        </div>
        {hasSelection ? <BulkActions selected={selection.selected} onClear={selection.clear} /> : null}
        {/* Hidden and not removed, so that a running upload can still report its result. */}
        <div className={cn('order-first @2xl/main:order-none', hasSelection && 'hidden')}>
          <Upload>
            <div className="hidden @min-[58rem]/main:block">
              <ColumnsMenu {...columns} />
            </div>
          </Upload>
        </div>
      </div>
      <TabsContent value={status} className="flex flex-col gap-4">
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader className="bg-muted">
              <TableRow>
                <TableHead className="w-0 pr-2 pl-4">
                  <div className="flex">
                    <Checkbox
                      className="relative after:absolute after:-inset-3.5"
                      aria-label="Select all rows on this page"
                      checked={selection.pageState}
                      disabled={documents.length === 0}
                      onCheckedChange={(checked) => selection.togglePage(checked === true)}
                    />
                  </div>
                </TableHead>
                <TableHead>File name</TableHead>
                {columns.isVisible('project') ? <TableHead>Project</TableHead> : null}
                {columns.isVisible('status') ? <TableHead>Status</TableHead> : null}
                {columns.isVisible('size') ? <TableHead className="text-right">Size</TableHead> : null}
                {columns.isVisible('uploaded') ? <TableHead className="text-right">Uploaded</TableHead> : null}
                <TableHead className="w-0 pr-4">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {documents.map((document) => (
                <DocumentRow
                  key={document.id}
                  document={document}
                  isVisible={columns.isVisible}
                  isSelected={selection.isSelected(document)}
                  onSelect={(isSelected) => selection.toggle(document, isSelected)}
                />
              ))}
              {documents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                    {isEmpty
                      ? 'There are no documents yet. Upload a PDF to start.'
                      : 'No documents match these filters.'}
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>
        </div>
        <Pagination {...pagination} selectedCount={selection.selected.length} total={selection.total} />
      </TabsContent>
    </Tabs>
  )
}
