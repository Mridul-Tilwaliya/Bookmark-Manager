import Link from 'next/link'

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4 text-center">
      <div className="space-y-6 animate-in fade-in zoom-in duration-500">
        <h1 className="bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-6xl font-bold text-transparent sm:text-7xl">
          Smart Bookmarks
        </h1>
        <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
          A minimal, real-time bookmark manager for your digital life.
          Syncs instantly across all your devices.
        </p>
        <div className="mt-8">
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-full bg-primary px-8 py-3 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/20"
          >
            Get Started
          </Link>
        </div>
      </div>
    </div>
  )
}
