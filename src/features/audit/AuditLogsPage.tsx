import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { auditApi } from '@/services/api'
import { Badge, Button, LoadingBlock, PageHeader, TableShell, Td, Th } from '@/components/ui'
import { formatDate } from '@/lib/utils'

function toneForStatus(status?: string) {
  const s = (status || '').toUpperCase()
  if (s === 'SUCCESS' || s === 'OK') return 'success' as const
  if (s === 'FAILURE' || s === 'ERROR' || s === 'FAILED') return 'danger' as const
  return 'neutral' as const
}

export function AuditLogsPage() {
  const [page, setPage] = useState(0)
  const size = 25

  const query = useQuery({
    queryKey: ['audit', page, size],
    queryFn: () => auditApi.list({ page, size }),
  })

  const rows = query.data?.content ?? []
  const totalPages = query.data?.totalPages ?? 0

  return (
    <div>
      <PageHeader title="Audit Logs" description="Append-only trail of platform operator actions." />

      {query.isLoading ? <LoadingBlock /> : null}

      {!query.isLoading ? (
        <>
          <TableShell>
            <thead>
              <tr>
                <Th>When</Th>
                <Th>Actor</Th>
                <Th>Action</Th>
                <Th>Target</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800 bg-zinc-950/40">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-zinc-500">
                    No audit entries yet.
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.id} className="hover:bg-zinc-900/60">
                    <Td className="whitespace-nowrap">{formatDate(row.createdAt)}</Td>
                    <Td>
                      <div>{row.actorEmail || row.actorUserId || '—'}</div>
                      {row.actorRole ? <div className="text-xs text-zinc-500">{row.actorRole}</div> : null}
                    </Td>
                    <Td className="font-medium">{row.action}</Td>
                    <Td>
                      <div>{row.targetType || '—'}</div>
                      <div className="text-xs text-zinc-500">{row.targetId || row.organizationId || ''}</div>
                    </Td>
                    <Td>
                      <Badge tone={toneForStatus(row.status)}>{row.status || '—'}</Badge>
                    </Td>
                  </tr>
                ))
              )}
            </tbody>
          </TableShell>

          <div className="mt-4 flex items-center justify-between text-sm text-zinc-400">
            <span>
              Page {page + 1}
              {totalPages ? ` of ${totalPages}` : ''}
            </span>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" disabled={page <= 0} onClick={() => setPage((p) => p - 1)}>
                Previous
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={page + 1 >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      ) : null}
    </div>
  )
}
