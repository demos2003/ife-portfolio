import Link from "next/link"

export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="container mx-auto px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="display text-[clamp(2.5rem,7vw,5.5rem)]">
              Ife&apos;s <span className="text-primary">EditRoom</span>
            </p>
            <p className="mt-4 max-w-md text-muted-foreground">
              Video Editor &amp; Content Strategist creating engaging content that tells your story.
            </p>
          </div>
          <nav aria-label="Footer" className="flex gap-8 text-sm font-medium">
            <Link href="/" className="transition-colors hover:text-primary">
              Home
            </Link>
            <Link href="/work" className="transition-colors hover:text-primary">
              Work
            </Link>
            <a
              href="https://www.instagram.com/ifeseditroom?igsh=eGxuMWk0NzdkN3N5&utm_source=qr"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-primary"
            >
              Instagram
            </a>
          </nav>
        </div>
        <div className="timecode mt-12 flex flex-wrap justify-between gap-2 border-t border-border pt-6 text-xs text-muted-foreground">
          <span>© {new Date().getFullYear()} Ife&apos;s EditRoom. All rights reserved.</span>
          <span>End of timeline</span>
        </div>
      </div>
    </footer>
  )
}
