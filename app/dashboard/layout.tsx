import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getSession } from '@/lib/auth'
import { logoutAction } from './actions'
import { Building2, PlusCircle, LogOut } from 'lucide-react'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()
  if (!session) redirect('/login')

  return (
    <div className="min-h-screen bg-bg">
      {/* Top navigation */}
      <nav className="bg-brand border-b border-slate-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <Building2 className="w-5 h-5 text-white" />
            <span className="text-white font-semibold text-sm tracking-tight">
              Tactful AI Portal
            </span>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <Link
              href="/leads/new"
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-accent text-white text-xs font-semibold rounded-lg hover:bg-emerald-600 transition-colors"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              New Lead
            </Link>

            <div className="flex items-center gap-2 text-slate-300">
              <span className="text-xs">{session.name}</span>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="flex items-center gap-1 text-slate-400 hover:text-white transition-colors text-xs"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Logout
                </button>
              </form>
            </div>
          </div>
        </div>
      </nav>

      {/* Page content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {children}
      </main>
    </div>
  )
}
