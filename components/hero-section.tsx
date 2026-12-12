"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowDownRight, Instagram } from "lucide-react"
import { api } from "@/lib/api-client"
import type { WorkItem } from "@/lib/types"

const LOOP_MS = 12000
const FPS = 25

// Decorative edit timeline: [start %, width %, tone]
const TRACKS: { label: string; video?: boolean; clips: [number, number, "pink" | "ink" | "dim"][] }[] = [
  { label: "V2", video: true, clips: [[6, 14, "dim"], [26, 9, "pink"], [52, 18, "dim"], [78, 12, "ink"]] },
  { label: "V1", video: true, clips: [[0, 22, "ink"], [23, 17, "dim"], [41, 26, "ink"], [68, 10, "pink"], [79, 21, "dim"]] },
  { label: "A1", clips: [[0, 38, "dim"], [40, 31, "dim"], [72, 28, "dim"]] },
]

const toneClass = {
  pink: "bg-primary text-primary-foreground",
  ink: "bg-foreground/90 text-background",
  dim: "bg-foreground/10 text-foreground/50",
}

function pad(n: number) {
  return String(n).padStart(2, "0")
}

export function HeroSection() {
  const headRef = useRef<HTMLDivElement>(null)
  const timeRef = useRef<HTMLSpanElement>(null)
  const tracksRef = useRef<HTMLDivElement>(null)
  const [thumbs, setThumbs] = useState<string[]>([])

  // Real thumbnails from the portfolio feed the timeline clips
  useEffect(() => {
    api
      .get<WorkItem[]>("/api/work")
      .then((items) => {
        const urls = items
          .map((i) => (i.type === "carousel" ? i.images?.[0] : i.thumbnailUrl))
          .filter((u): u is string => !!u && !u.includes("embed") && !u.includes("instagram.com"))
        setThumbs(Array.from(new Set(urls)).slice(0, 12))
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let raf = 0
    const start = performance.now()

    const tick = (now: number) => {
      const t = reduce ? 0 : (now - start) % LOOP_MS
      const pct = (t / LOOP_MS) * 100
      if (headRef.current) headRef.current.style.left = `${pct}%`
      // Light up the video clips the playhead is currently over
      tracksRef.current?.querySelectorAll<HTMLElement>("[data-clip]").forEach((el) => {
        const l = parseFloat(el.dataset.l ?? "0")
        const w = parseFloat(el.dataset.w ?? "0")
        const on = pct >= l && pct < l + w ? "true" : "false"
        if (el.dataset.active !== on) el.dataset.active = on
      })
      if (timeRef.current) {
        const secs = Math.floor(t / 1000)
        const frames = Math.floor(((t % 1000) / 1000) * FPS)
        timeRef.current.textContent = `00:00:${pad(secs)}:${pad(frames)}`
      }
      if (!reduce) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const scrollToWork = () => document.getElementById("work")?.scrollIntoView({ behavior: "smooth" })

  return (
    <section id="hero" className="relative flex min-h-[100svh] flex-col overflow-hidden pt-24 md:pt-28">
      <div className="frame-grid pointer-events-none absolute inset-0" aria-hidden />

      <div className="container mx-auto relative z-10 flex flex-1 flex-col justify-center px-4 sm:px-6 lg:px-8">
        <div className="rise mb-6 flex items-center gap-3 text-xs text-muted-foreground md:text-sm" style={{ ["--i" as string]: 0 }}>
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-primary" aria-hidden />
          <span className="timecode uppercase">Rec · Video editor &amp; content strategist</span>
        </div>

        <h1 className="display text-[clamp(3.4rem,13.5vw,12rem)] text-balance">
          <span className="rise block" style={{ ["--i" as string]: 1 }}>
            Crafting stories
          </span>
          <span className="rise block" style={{ ["--i" as string]: 2 }}>
            through <span className="text-primary">video</span>
          </span>
        </h1>

        <div className="rise mt-8 grid gap-8 md:mt-12 md:grid-cols-[1fr_auto] md:items-end" style={{ ["--i" as string]: 3 }}>
          <p className="max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl">
            Video Editor &amp; Content Strategist specializing in creating engaging content that resonates and converts.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={scrollToWork}
              className="group inline-flex h-12 items-center gap-2 rounded-full bg-primary px-7 text-base font-semibold text-primary-foreground transition-[transform,filter] duration-200 hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 active:scale-[0.98]"
            >
              View my work
              <ArrowDownRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </button>
            <a
              href="https://www.instagram.com/ifeseditroom?igsh=eGxuMWk0NzdkN3N5&utm_source=qr"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-foreground/25 px-7 text-base font-semibold transition-[transform,background-color,border-color] duration-200 hover:-translate-y-0.5 hover:border-foreground/60 hover:bg-foreground/5 active:translate-y-0 active:scale-[0.98]"
            >
              <Instagram className="h-5 w-5" />
              View my IG
            </a>
          </div>
        </div>
      </div>

      {/* Timeline: the edit room, always rolling */}
      <div className="relative z-10 mt-10 border-t border-border bg-background/60 md:mt-14" aria-hidden>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="timecode flex items-center justify-between py-3 text-xs text-muted-foreground">
            <span ref={timeRef}>00:00:00:00</span>
            <span>25 fps</span>
          </div>
          <div className="relative pb-6">
            <div ref={tracksRef} className="space-y-1.5">
              {TRACKS.map((track, ti) => (
                <div key={track.label} className="flex items-center gap-3">
                  <span className="timecode w-6 shrink-0 text-[10px] text-muted-foreground">{track.label}</span>
                  <div className={`relative flex-1 ${track.video && thumbs.length ? "h-14 md:h-20" : "h-7 md:h-9"}`}>
                    {track.clips.map(([left, width, tone], i) => {
                      const img = track.video && thumbs.length ? thumbs[(TRACKS.slice(0, ti).reduce((n, t) => n + (t.video ? t.clips.length : 0), 0) + i) % thumbs.length] : null
                      return (
                        <div
                          key={i}
                          {...(track.video ? { "data-clip": "", "data-l": left, "data-w": width - 0.6, "data-active": "false" } : {})}
                          className={`absolute top-0 h-full overflow-hidden rounded-[3px] ${img ? "bg-secondary" : toneClass[tone]} ${
                            track.video
                              ? "transition-[filter,box-shadow] duration-200 [filter:brightness(0.5)_saturate(0.6)] data-[active=true]:z-10 data-[active=true]:[filter:none] data-[active=true]:ring-2 data-[active=true]:ring-primary"
                              : ""
                          }`}
                          style={{
                            left: `${left}%`,
                            width: `${width - 0.6}%`,
                            ...(img ? { backgroundImage: `url("${img}")`, backgroundSize: "cover", backgroundPosition: "center" } : {}),
                          }}
                        />
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div className="pointer-events-none absolute inset-y-0 left-9 right-0 z-20">
              <div ref={headRef} className="absolute -top-1 bottom-5 w-px bg-primary">
                <span className="absolute -left-[5px] -top-1 h-2.5 w-[11px] bg-primary [clip-path:polygon(0_0,100%_0,50%_100%)]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
