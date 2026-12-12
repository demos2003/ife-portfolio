"use client"
import { useState, useEffect } from "react"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { Menu, X } from "lucide-react"

const links = [
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "contact", label: "Rate card" },
]

export function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 20)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const go = (id: string) => {
    setIsOpen(false)
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: "smooth" })
    else router.push(`/#${id}`)
  }

  const linkCls =
    "relative text-sm font-medium text-foreground/75 transition-colors hover:text-foreground after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-300 hover:after:scale-x-100"

  return (
    <nav
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300 ${
        isScrolled || isOpen ? "border-b border-border bg-background/85 backdrop-blur-md" : "border-b border-transparent"
      }`}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between md:h-20">
          <button
            onClick={() => (pathname === "/" ? window.scrollTo({ top: 0, behavior: "smooth" }) : router.push("/"))}
            className="flex items-center"
            aria-label="Ife's EditRoom, back to top"
          >
            <Image src="/ifes-editroom.png" alt="Ife's EditRoom" width={200} height={80} className="h-12 w-auto md:h-14" priority />
          </button>

          <div className="hidden items-center gap-9 md:flex">
            {links.map((l) => (
              <button key={l.id} onClick={() => go(l.id)} className={linkCls}>
                {l.label}
              </button>
            ))}
            <button
              onClick={() => go("contact")}
              className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-[transform,filter] duration-200 hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 active:scale-[0.98]"
            >
              Hire me
            </button>
          </div>

          <button
            className="inline-flex h-11 w-11 items-center justify-center rounded-full md:hidden"
            onClick={() => setIsOpen(!isOpen)}
            aria-expanded={isOpen}
            aria-label={isOpen ? "Close menu" : "Open menu"}
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {isOpen && (
          <div className="animate-fade-in pb-8 pt-2 md:hidden">
            <div className="flex flex-col">
              {[...links, { id: "contact", label: "Hire me" }].map((l, i) => (
                <button
                  key={l.label}
                  onClick={() => go(l.id)}
                  className="display border-b border-border py-4 text-left text-5xl transition-colors hover:text-primary"
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
