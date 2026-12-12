"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ArrowRight, Loader2, Play, Youtube, Smartphone, FileVideo, RefreshCw} from "lucide-react"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import { type WorkItem } from "@/lib/types"
import { api } from "@/lib/api-client"

const filterOptions = [
  { value: "all", label: "All Work" },
  { value: "youtube", label: "YouTube" },
  { value: "short-form", label: "Short Form" },
  { value: "other", label: "Other" },
  { value: "carousel", label: "Carousel" },
]

export function WorkShowcase() {
  const [workItems, setWorkItems] = useState<WorkItem[]>([])
  const [filter, setFilter] = useState<string>("all")
  const [isLoaded, setIsLoaded] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [previewItem, setPreviewItem] = useState<WorkItem | null>(null)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)

  const loadWorkItems = async (showRefreshing = false) => {
    if (showRefreshing) {
      setIsRefreshing(true)
    }

    try {
      // Add timestamp to force cache busting
      const timestamp = new Date().getTime()
      const items = await api.get<WorkItem[]>(`/api/work?t=${timestamp}`)
      setWorkItems(items)
      setIsLoaded(true)
    } catch (error) {
      console.error('Failed to load work items:', error)
      setIsLoaded(true)
    } finally {
      if (showRefreshing) {
        setIsRefreshing(false)
      }
    }
  }

  useEffect(() => {
    loadWorkItems()
  }, [])

  const filteredItems = filter === "all"
    ? workItems
    : workItems.filter((item) => item.type === filter)

  const getIcon = (type: string) => {
    switch (type) {
      case "youtube":
        return Youtube
      case "short-form":
        return Smartphone
      default:
        return FileVideo
    }
  }

  const handleVideoPreview = (item: WorkItem) => {
    setPreviewItem(item)
    setIsPreviewOpen(true)
  }

  const getVideoEmbedUrl = (url: string, type: string) => {
    if (type === "youtube" && url.includes("youtube.com") || url.includes("youtu.be")) {
      // Extract YouTube video ID
      const videoId = url.includes("youtube.com/watch?v=")
        ? url.split("v=")[1]?.split("&")[0]
        : url.split("youtu.be/")[1]?.split("?")[0]
      return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`
    }
    return url
  }

  return (
    <section id="work" className="relative border-t border-border py-24 md:py-36">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="display text-[clamp(3.5rem,11vw,10rem)]">My work</h2>
              <p className="mt-5 max-w-lg text-lg text-muted-foreground">
                A collection of video projects showcasing creative storytelling and strategic content.
              </p>
            </div>
            <div className="timecode text-sm text-muted-foreground" aria-live="polite">
              {isLoaded ? String(filteredItems.length).padStart(2, "0") : "--"} clips
            </div>
          </div>

          {/* Filter tracks */}
          <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-2 border-b border-border" role="tablist" aria-label="Filter work by type">
            {filterOptions.map((option) => (
              <button
                key={option.value}
                role="tab"
                aria-selected={filter === option.value}
                onClick={() => setFilter(option.value)}
                className={`relative -mb-px h-12 border-b-2 text-sm font-semibold transition-colors ${
                  filter === option.value
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {option.label}
              </button>
            ))}
            <button
              onClick={() => loadWorkItems(true)}
              disabled={isRefreshing}
              className="ml-auto inline-flex h-12 w-10 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
              title="Refresh work items"
              aria-label="Refresh work items"
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
            </button>
          </div>

          {!isLoaded ? (
            <div className="grid gap-5 pt-10 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
              {[0, 1, 2].map((n) => (
                <div key={n} className="aspect-video animate-pulse rounded-xl bg-muted" />
              ))}
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="py-24">
              <p className="display text-5xl text-muted-foreground md:text-7xl">Nothing on the timeline yet</p>
              <p className="mt-4 text-muted-foreground">
                {filter === "all"
                  ? "No visible projects yet. Check back soon for new content."
                  : `No visible ${filter} projects found. Try a different filter.`}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-x-5 gap-y-12 pt-10 md:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((item, index) => {
                const Icon = getIcon(item.type)
                const isShortForm = item.type === "short-form" && !!item.url
                const hasEmbed = !!item.thumbnailUrl && (item.thumbnailUrl.includes("embed") || item.thumbnailUrl.includes("instagram.com"))
                const featured = index === 0 && filteredItems.length > 2
                const open = () => (isShortForm ? window.open(item.url as string, "_blank", "noopener,noreferrer") : handleVideoPreview(item))
                return (
                  <article key={item.id} className={`group ${featured ? "md:col-span-2 lg:col-span-2" : ""}`}>
                    <div
                      className="relative aspect-video w-full cursor-pointer overflow-hidden rounded-xl bg-muted"
                      onClick={hasEmbed ? undefined : open}
                    >
                      {item.type === "carousel" && Array.isArray(item.images) && item.images.length > 0 ? (
                        <Image src={item.images[0]} alt={item.title} fill sizes="(min-width: 1024px) 40vw, 90vw" className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]" />
                      ) : hasEmbed ? (
                        <iframe
                          src={item.thumbnailUrl as string}
                          title={item.title}
                          className="h-full w-full"
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        />
                      ) : item.thumbnailUrl ? (
                        <Image src={item.thumbnailUrl} alt={item.title} fill sizes="(min-width: 1024px) 40vw, 90vw" className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-secondary">
                          <Icon className="h-10 w-10 text-primary" />
                        </div>
                      )}

                      {!hasEmbed && (
                        <div className="pointer-events-none absolute inset-0 flex items-end justify-between bg-gradient-to-t from-black/55 via-transparent to-transparent p-4">
                          <span className="timecode rounded bg-black/60 px-2 py-1 text-xs text-white">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground opacity-0 transition-[opacity,transform] duration-300 group-hover:scale-100 group-hover:opacity-100 scale-90 max-md:opacity-100">
                            <Play className="ml-0.5 h-5 w-5 fill-current" />
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="timecode flex items-center gap-1.5 text-xs uppercase text-primary">
                          <Icon className="h-3.5 w-3.5" />
                          {item.type === "youtube" ? "YouTube" : item.type === "short-form" ? "Short form" : item.type === "carousel" ? "Carousel" : "Other"}
                        </p>
                        <h3 className="mt-1.5 text-xl font-semibold leading-snug">{item.title}</h3>
                        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                      </div>
                      <button
                        onClick={open}
                        className="mt-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border transition-[transform,background-color,border-color,color] duration-200 hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-primary-foreground"
                        aria-label={`${isShortForm ? "Open" : "View"} ${item.title}`}
                      >
                        <ArrowRight className="h-4 w-4 -rotate-45" />
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Video Preview Modal */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="w-full max-h-[96vh] sm:max-w-[95vw] md:max-w-5xl lg:max-w-6xl xl:max-w-7xl 2xl:max-w-[80vw]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Play className="h-5 w-5" />
              {previewItem?.title}
            </DialogTitle>
          </DialogHeader>
          {previewItem && (
            <div className="w-full">
              {previewItem.images && previewItem.images.length > 0 ? (
                <div className="relative">
                  <Carousel className="w-full">
                    <CarouselContent>
                      {previewItem.images.map((imgUrl, idx) => (
                        <CarouselItem key={`${previewItem.id}-img-${idx}`} className="">
                          <div className="relative w-full h-[75vh] flex items-center justify-center bg-black/5 rounded-lg">
                            <Image
                              src={imgUrl}
                              alt={`${previewItem.title} ${idx + 1}`}
                              fill
                              className="object-contain"
                            />
                          </div>
                        </CarouselItem>
                      ))}
                    </CarouselContent>
                    <CarouselPrevious className="-left-4 md:-left-8" />
                    <CarouselNext className="-right-4 md:-right-8" />
                  </Carousel>
                </div>
              ) : (previewItem.url || previewItem.thumbnailUrl) ? (
                <div className="w-full max-h-[75vh] flex items-center justify-center">
                  {previewItem.thumbnailUrl && (previewItem.thumbnailUrl.includes('embed') || previewItem.thumbnailUrl.includes('instagram.com')) ? (
                    <iframe
                      src={previewItem.thumbnailUrl}
                      className="w-full max-h-[75vh] aspect-video rounded-lg"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    />
                  ) : previewItem.type === "youtube" && previewItem.url ? (
                    <iframe
                      src={getVideoEmbedUrl(previewItem.url, previewItem.type)}
                      className="w-full max-h-[75vh] aspect-video rounded-lg"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : previewItem.url ? (
                    <video
                      src={previewItem.url}
                      controls
                      className="max-h-[75vh] w-auto h-auto rounded-lg"
                      preload="metadata"
                    >
                      Your browser does not support the video tag.
                    </video>
                  ) : previewItem.thumbnailUrl ? (
                    <div className="relative w-full h-[75vh]">
                      <Image
                        src={previewItem.thumbnailUrl}
                        alt={previewItem.title}
                        fill
                        className="object-contain rounded-lg bg-black/5"
                      />
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  )
}
