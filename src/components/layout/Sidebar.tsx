import { NavLink } from 'react-router-dom'
import { NAV_ITEMS } from '@/components/layout/nav-config'
import { cn } from '@/lib/utils'

export function Sidebar() {
  return (
    <aside className="flex h-full w-[var(--sidebar-width)] shrink-0 flex-col border-r border-zinc-800 bg-[var(--sidebar)]">
      <div className="border-b border-zinc-800 px-5 py-5">
        <p className="font-display text-lg font-semibold tracking-tight text-zinc-50">
          FlowLedger <span className="text-sky-400">Ops</span>
        </p>
        <p className="mt-1 text-[11px] font-medium tracking-[0.14em] text-zinc-500 uppercase">Platform control</p>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition',
                      isActive
                        ? 'bg-zinc-800 text-sky-300'
                        : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100',
                    )
                  }
                >
                  <Icon className="size-4 shrink-0 opacity-80" />
                  <span className="truncate">{item.label}</span>
                  {!item.live ? (
                    <span className="ml-auto rounded bg-zinc-800 px-1.5 py-0.5 text-[9px] font-semibold tracking-wide text-zinc-500 uppercase">
                      Soon
                    </span>
                  ) : null}
                </NavLink>
              </li>
            )
          })}
        </ul>
      </nav>
    </aside>
  )
}
