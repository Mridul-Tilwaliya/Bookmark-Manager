import { createClient } from '@/lib/supabase/server'
import BookmarkManager from '@/components/BookmarkManager'
import type { Bookmark } from '@/types'

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data: bookmarks } = await supabase
    .from('bookmarks')
    .select('*')
    .order('created_at', { ascending: false })

  const initialBookmarks = (bookmarks as Bookmark[]) || []

  return <BookmarkManager initialBookmarks={initialBookmarks} />
}
