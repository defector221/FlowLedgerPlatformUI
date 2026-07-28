import { EmptyState } from '@/components/ui'

export function StubPage({ title }: { title: string }) {
  return (
    <EmptyState
      title="Coming in Phase 2"
      description={`${title} will ship in a later phase of the Platform Operations Center.`}
    />
  )
}
