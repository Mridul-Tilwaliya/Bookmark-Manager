'use client'

import { createClient } from '@/lib/supabase/client'
import { LogOut, User as UserIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import type { User } from '@supabase/supabase-js'

export default function Navbar({ user }: { user: User }) {
  const supabase = createClient()
  const router = useRouter()

  const handleSignOut = async () => {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      
      router.push('/')
      router.refresh()
      toast.success('Signed out successfully')
    } catch {
      toast.error('Error signing out')
    }
  }

  return (
    <nav className="border-b border-border bg-card/50 backdrop-blur-xl sticky top-0 z-50">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-2 font-bold text-foreground">
          <span className="bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-xl text-transparent">
            Smart Bookmarks
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-2 text-sm text-muted-foreground sm:flex">
            {user.user_metadata.avatar_url ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={user.user_metadata.avatar_url}
                alt="Avatar"
                className="h-8 w-8 rounded-full border border-border"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                <UserIcon className="h-4 w-4" />
              </div>
            )}
            <span>{user.email}</span>
          </div>

          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 rounded-md p-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            title="Sign out"
          >
            <LogOut className="h-4 w-4" />
            <span className="sr-only sm:not-sr-only sm:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </nav>
  )
}
