import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Plus, Search } from 'lucide-react'
import { organizationsApi } from '@/services/api'
import { getApiErrorMessage } from '@/lib/api-error'
import { formatDate } from '@/lib/utils'
import {
  Badge,
  Button,
  Input,
  LoadingBlock,
  PageHeader,
  TableShell,
  Td,
  Th,
} from '@/components/ui'
import type { OrgLifecycleStatus } from '@/types/api'

function statusOf(row: { lifecycleStatus?: string; status?: string }): OrgLifecycleStatus {
  return (row.lifecycleStatus || row.status || 'ACTIVE') as OrgLifecycleStatus
}

function statusTone(status: string) {
  const s = status.toUpperCase()
  if (s === 'ACTIVE') return 'success' as const
  if (s === 'SUSPENDED') return 'warning' as const
  if (s === 'ARCHIVED') return 'neutral' as const
  return 'info' as const
}

export function OrganizationsPage() {
  const queryClient = useQueryClient()
  const [q, setQ] = useState('')
  const [page, setPage] = useState(0)
  const size = 20
  const [searchInput, setSearchInput] = useState('')

  const query = useQuery({
    queryKey: ['organizations', page, size, q],
    queryFn: () => organizationsApi.list({ page, size, q: q || undefined }),
  })

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrgLifecycleStatus }) =>
      organizationsApi.updateStatus(id, status),
    onSuccess: () => {
      toast.success('Organization status updated')
      void queryClient.invalidateQueries({ queryKey: ['organizations'] })
    },
    onError: (error) => toast.error(getApiErrorMessage(error, 'Failed to update status')),
  })

  const purgeMutation = useMutation({
    mutationFn: ({ id, confirmName }: { id: string; confirmName: string }) =>
      organizationsApi.purge(id, confirmName),
    onSuccess: (result) => {
      toast.success(`Deleted ${result.name} and cascaded tenant data`)
      void queryClient.invalidateQueries({ queryKey: ['organizations'] })
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
    onError: (error) => toast.error(getApiErrorMessage(error, 'Failed to delete organization')),
  })

  const rows = query.data?.content ?? []
  const totalPages = query.data?.totalPages ?? 0

  const canPrev = page > 0
  const canNext = page + 1 < totalPages

  const subtitle = useMemo(() => {
    const total = query.data?.totalElements
    return total != null
      ? `${total} organizations`
      : 'Search, suspend, resume, or permanently delete tenant organizations.'
  }, [query.data?.totalElements])

  const requestPurge = (id: string, name: string) => {
    const typed = window.prompt(
      `Permanently delete "${name}" and all its DB data?\n\nType the exact organization name to confirm:`,
    )
    if (typed == null) return
    if (typed.trim() !== name) {
      toast.error('Name did not match — delete cancelled')
      return
    }
    purgeMutation.mutate({ id, confirmName: typed.trim() })
  }

  return (
    <div>
      <PageHeader
        title="Organizations"
        description={subtitle}
        actions={
          <Link
            to="/organizations/new"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-sky-500 px-4 text-sm font-semibold text-zinc-950 transition hover:bg-sky-400"
          >
            <Plus className="size-4" />
            New organization
          </Link>
        }
      />

      <form
        className="mb-4 flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          setPage(0)
          setQ(searchInput.trim())
        }}
      >
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-500" />
          <Input
            className="pl-9"
            placeholder="Search by name…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>
        <Button type="submit" variant="secondary">
          Search
        </Button>
      </form>

      {query.isLoading ? <LoadingBlock /> : null}

      {!query.isLoading ? (
        <>
          <TableShell>
            <thead>
              <tr>
                <Th>Name</Th>
                <Th>Status</Th>
                <Th>Plan</Th>
                <Th>Country</Th>
                <Th>Created</Th>
                <Th>Actions</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800 bg-zinc-950/40">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-zinc-500">
                    No organizations found.
                  </td>
                </tr>
              ) : (
                rows.map((row) => {
                  const status = statusOf(row)
                  const suspended = status.toUpperCase() === 'SUSPENDED'
                  const busy =
                    (statusMutation.isPending && statusMutation.variables?.id === row.id) ||
                    (purgeMutation.isPending && purgeMutation.variables?.id === row.id)
                  return (
                    <tr key={row.id} className="hover:bg-zinc-900/60">
                      <Td>
                        <Link to={`/organizations/${row.id}`} className="hover:text-sky-400">
                          <div className="font-medium text-zinc-100">{row.name}</div>
                          <div className="text-xs text-zinc-500">{row.slug || row.id}</div>
                        </Link>
                      </Td>
                      <Td>
                        <Badge tone={statusTone(status)}>{status}</Badge>
                      </Td>
                      <Td>{row.planName || row.planCode || '—'}</Td>
                      <Td>{row.country || '—'}</Td>
                      <Td>{formatDate(row.createdAt)}</Td>
                      <Td>
                        <div className="flex flex-wrap gap-2">
                          <Link
                            to={`/organizations/${row.id}`}
                            className="inline-flex h-8 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-900/60 px-3 text-xs font-semibold text-zinc-200 transition hover:border-zinc-500 hover:bg-zinc-800"
                          >
                            View
                          </Link>
                          <Button
                            size="sm"
                            variant={suspended ? 'default' : 'outline'}
                            loading={statusMutation.isPending && statusMutation.variables?.id === row.id}
                            disabled={busy}
                            onClick={() =>
                              statusMutation.mutate({
                                id: row.id,
                                status: suspended ? 'ACTIVE' : 'SUSPENDED',
                              })
                            }
                          >
                            {suspended ? 'Resume' : 'Suspend'}
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            loading={purgeMutation.isPending && purgeMutation.variables?.id === row.id}
                            disabled={busy}
                            onClick={() => requestPurge(row.id, row.name)}
                          >
                            Delete
                          </Button>
                        </div>
                      </Td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </TableShell>

          <div className="mt-4 flex items-center justify-between text-sm text-zinc-400">
            <span>
              Page {page + 1}
              {totalPages ? ` of ${totalPages}` : ''}
            </span>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" disabled={!canPrev} onClick={() => setPage((p) => p - 1)}>
                Previous
              </Button>
              <Button size="sm" variant="outline" disabled={!canNext} onClick={() => setPage((p) => p + 1)}>
                Next
              </Button>
            </div>
          </div>
        </>
      ) : null}
    </div>
  )
}
