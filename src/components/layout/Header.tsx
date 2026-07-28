import { LogOut } from 'lucide-react'
import { useAuth } from '@/features/auth/auth'
import { Button } from '@/components/ui'

export function Header({ title }: { title?: string }) {
  const { session, logout } = useAuth()
  const user = session?.user

  return (
    <header className="flex h-14 items-center justify-between border-b border-zinc-800 bg-zinc-950/70 px-6 backdrop-blur">
      <div>
        <p className="text-sm font-medium text-zinc-200">{title ?? 'Operations Center'}</p>
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-medium text-zinc-200">
            {user?.firstName}
            {user?.lastName ? ` ${user.lastName}` : ''}
          </p>
          <p className="text-xs text-zinc-500">{user?.email}</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void logout()}>
          <LogOut className="size-3.5" />
          Sign out
        </Button>
      </div>
    </header>
  )
}
