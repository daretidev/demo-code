import { ReactNode } from 'react'
import Topbar from './Topbar'
import SidebarTree from './SidebarTree'

interface AppShellProps {
  children: ReactNode
}

export default function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      <Topbar />
      <div className="flex flex-1 overflow-hidden">
        <SidebarTree />
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}


