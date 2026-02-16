'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import AddBookmarkForm from './AddBookmarkForm'
import BookmarkCard from './BookmarkCard'
import type { Bookmark } from '@/types'
import { toast } from 'sonner'

export default function BookmarkManager({
  initialBookmarks,
}: {
  initialBookmarks: Bookmark[]
}) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(initialBookmarks)
  const supabase = createClient()

  useEffect(() => {
    setBookmarks(initialBookmarks)

    const channel = supabase
      .channel('bookmarks-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookmarks',
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const newBookmark = payload.new as Bookmark
            setBookmarks((prev) => {
              if (prev.some((b) => b.id === newBookmark.id)) return prev
              return [newBookmark, ...prev]
            })
          } else if (payload.eventType === 'DELETE') {
            setBookmarks((prev) =>
              prev.filter((bookmark) => bookmark.id !== payload.old.id)
            )
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase, initialBookmarks])

  const handleDelete = async (id: string) => {
    // Optimistic update
    const previousBookmarks = bookmarks
    setBookmarks((prev) => prev.filter((b) => b.id !== id))

    try {
      const { error } = await supabase.from('bookmarks').delete().eq('id', id)
      if (error) throw error
      toast.success('Bookmark deleted')
    } catch {
      setBookmarks(previousBookmarks)
      toast.error('Failed to delete bookmark')
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 animate-in fade-in duration-500">
      <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <h2 className="mb-4 text-xl font-semibold text-foreground">
          Add New Bookmark
        </h2>
        <AddBookmarkForm />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {bookmarks.map((bookmark) => (
          <BookmarkCard
            key={bookmark.id}
            bookmark={bookmark}
            onDelete={() => handleDelete(bookmark.id)}
          />
        ))}
        {bookmarks.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-12 text-center text-muted-foreground border border-dashed border-border rounded-lg">
            <p>No bookmarks yet.</p>
            <p className="text-sm">Add one above to get started!</p>
          </div>
        )}
      </div>
    </div>
  )
}
