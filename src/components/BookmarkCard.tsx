'use client'

import type { Bookmark } from '@/types'
import { ExternalLink, Trash2 } from 'lucide-react'
import { useState } from 'react'

export default function BookmarkCard({
  bookmark,
  onDelete,
}: {
  bookmark: Bookmark
  onDelete: () => void
}) {
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this bookmark?')) {
      setIsDeleting(true)
      onDelete()
    }
  }

  return (
    <div className="group relative flex flex-col justify-between rounded-lg border border-border bg-card p-4 transition-all hover:shadow-md hover:shadow-primary/5 hover:border-primary/50">
      <div className="space-y-2">
        <h3 className="font-semibold text-foreground line-clamp-1" title={bookmark.title}>
          {bookmark.title}
        </h3>
        <a
          href={bookmark.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-muted-foreground hover:text-primary hover:underline line-clamp-1 flex items-center gap-1 w-fit"
        >
          {bookmark.url}
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>
      
      <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground pt-4 border-t border-border/50">
        <span>
          {new Date(bookmark.created_at).toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })}
        </span>
        <button
          onClick={handleDelete}
          disabled={isDeleting}
          className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50 opacity-0 group-hover:opacity-100 focus:opacity-100"
          title="Delete"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
