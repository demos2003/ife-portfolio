"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, Phone, Download, Edit, Loader2 } from "lucide-react";
import { useAuthStore } from "@/lib/auth-store";
import { api } from "@/lib/api-client";

interface ContactContent {
  email: string;
  phone: string;
  rateCardNigeriaUrl?: string;
  rateCardNigeriaExtension?: string;
  rateCardInternationalUrl?: string;
  rateCardInternationalExtension?: string;
}

export function ContactSection() {
  const [content, setContent] = useState<ContactContent>({
    email: "",
    phone: "",
    rateCardNigeriaUrl: "",
    rateCardInternationalUrl: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isRateCardChoiceOpen, setIsRateCardChoiceOpen] = useState(false);
  const [editForm, setEditForm] = useState<ContactContent>({
    email: "",
    phone: "",
    rateCardNigeriaUrl: "",
    rateCardInternationalUrl: "",
  });

  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    loadContent();
  }, []);

  const loadContent = async () => {
    try {
      const data = await api.get<{ contact?: ContactContent }>(
        "/api/site-content"
      );
      if (data.contact) {
        setContent(data.contact);
      }
    } catch (error) {
      console.error("Failed to load contact content:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveContent = async (updatedContent: ContactContent) => {
    try {
      await api.put("/api/site-content", {
        type: "contact",
        content: updatedContent,
      });
      setContent(updatedContent);
      setIsEditing(false);
    } catch (error) {
      console.error("Failed to save contact content:", error);
    }
  };

  const handleDownloadRateCardNigeria = async () => {
    if (!content.rateCardNigeriaUrl) return;
    setIsRateCardChoiceOpen(false);

    try {
      const response = await fetch(content.rateCardNigeriaUrl);
      const blob = await response.blob();

      // Create a temporary anchor element
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.style.display = "none";
      a.href = url;
      const filename = `Ifeoluwa Okusanya Rate Card (Nigeria).${content.rateCardNigeriaExtension || 'pdf'}`;

      a.download = filename;
      document.body.appendChild(a);
      a.click();

      // Clean up
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Download failed:", error);
      alert("Failed to download rate card");
    }
  };

  const handleDownloadRateCardInternational = async () => {
    if (!content.rateCardInternationalUrl) return;
    setIsRateCardChoiceOpen(false);

    try {
      const response = await fetch(content.rateCardInternationalUrl);
      const blob = await response.blob();

      // Create a temporary anchor element
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.style.display = "none";
      a.href = url;
      const filename = `Ifeoluwa Okusanya Rate Card (International).${content.rateCardInternationalExtension || 'pdf'}`;

      a.download = filename;
      document.body.appendChild(a);
      a.click();

      // Clean up
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Download failed:", error);
      alert("Failed to download rate card");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveContent(editForm);
  };

  if (isLoading) {
    return (
      <section
        id="contact"
        className="relative py-20 md:py-32 overflow-hidden flex flex-col items-center"
      >
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2 text-muted-foreground">
            Loading contact info...
          </span>
        </div>
      </section>
    );
  }

  return (
    <section id="contact" className="relative overflow-hidden bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-24 sm:px-6 md:py-36 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-start justify-between gap-4">
            <h2 className="display text-[clamp(3.6rem,12vw,11rem)] text-balance">
              Let&apos;s work together
            </h2>
                {isAuthenticated && (
                  <Dialog open={isEditing} onOpenChange={setIsEditing}>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon"
                        className="border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10"
                        aria-label="Edit contact information"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Edit Contact Information</DialogTitle>
                      </DialogHeader>
                      <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid gap-4">
                          <div>
                            <Label htmlFor="email">Email Address</Label>
                            <Input
                              id="email"
                              type="email"
                              value={editForm.email}
                              onChange={(e) =>
                                setEditForm((prev) => ({
                                  ...prev,
                                  email: e.target.value,
                                }))
                              }
                              placeholder="your.email@example.com"
                              required
                            />
                          </div>
                          <div>
                            <Label htmlFor="phone">Phone Number</Label>
                            <Input
                              id="phone"
                              type="tel"
                              value={editForm.phone}
                              onChange={(e) =>
                                setEditForm((prev) => ({
                                  ...prev,
                                  phone: e.target.value,
                                }))
                              }
                              placeholder="+1 (555) 123-4567"
                              required
                            />
                          </div>
                        </div>

                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            onClick={() => setIsEditing(false)}
                          >
                            Cancel
                          </Button>
                          <Button type="submit">Save Changes</Button>
                        </div>
                      </form>
                    </DialogContent>
                  </Dialog>
                )}
          </div>
          <p className="mt-8 max-w-xl text-lg md:text-xl">
            Ready to bring your vision to life? Let&apos;s discuss your next project.
          </p>

          <div className="mt-14 grid gap-px overflow-hidden rounded-2xl bg-primary-foreground/25 md:grid-cols-[1.6fr_1fr_1fr]">
            <div className="bg-primary p-8 md:p-10">
              <p className="timecode text-xs uppercase text-primary-foreground/70">Email</p>
              {content.email ? (
                <a
                  href={`mailto:${content.email}`}
                  className="mt-3 block break-all text-2xl font-semibold underline decoration-primary-foreground/40 underline-offset-[6px] transition-[text-decoration-color] hover:decoration-primary-foreground md:text-3xl"
                >
                  {content.email}
                </a>
              ) : (
                <p className="mt-3 text-primary-foreground/70">Email not configured</p>
              )}
            </div>
            <div className="bg-primary p-8 md:p-10">
              <p className="timecode text-xs uppercase text-primary-foreground/70">WhatsApp</p>
              {content.phone ? (
                <a
                  href={`https://wa.me/${content.phone.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-2 text-2xl font-semibold underline decoration-primary-foreground/40 underline-offset-[6px] transition-[text-decoration-color] hover:decoration-primary-foreground"
                >
                  <Phone className="h-5 w-5" />
                  Message me
                </a>
              ) : (
                <p className="mt-3 text-primary-foreground/70">Phone not configured</p>
              )}
            </div>
            <div className="bg-primary p-8 md:p-10">
              <p className="timecode text-xs uppercase text-primary-foreground/70">Rate card</p>
              <div className="mt-3">
                {content.rateCardNigeriaUrl || content.rateCardInternationalUrl ? (
                  <Dialog open={isRateCardChoiceOpen} onOpenChange={setIsRateCardChoiceOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="h-12 rounded-full border-primary-foreground/40 bg-transparent px-6 text-base font-semibold text-primary-foreground hover:bg-primary-foreground hover:text-primary">
                        <Download className="h-4 w-4 mr-2" />
                        Download rate card
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-sm">
                      <DialogHeader>
                        <DialogTitle>Which rate card?</DialogTitle>
                      </DialogHeader>
                      <div className="flex flex-col gap-2">
                        {content.rateCardNigeriaUrl && (
                          <Button onClick={handleDownloadRateCardNigeria}>
                            <Download className="h-4 w-4 mr-2" />
                            Nigerian
                          </Button>
                        )}
                        {content.rateCardInternationalUrl && (
                          <Button onClick={handleDownloadRateCardInternational}>
                            <Download className="h-4 w-4 mr-2" />
                            International
                          </Button>
                        )}
                      </div>
                    </DialogContent>
                  </Dialog>
                ) : (
                  <p className="text-sm text-primary-foreground/70">Rate card coming soon</p>
                )}
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            {content.email && (
              <a
                href={`mailto:${content.email}`}
                className="inline-flex h-14 items-center gap-2 rounded-full bg-primary-foreground px-8 text-base font-semibold text-primary transition-[transform,filter] duration-200 hover:-translate-y-0.5 hover:brightness-125 active:translate-y-0 active:scale-[0.98]"
              >
                <Mail className="h-5 w-5" />
                Send a message
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
