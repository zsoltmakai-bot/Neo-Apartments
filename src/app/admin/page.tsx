"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { ContactInbox } from "@/components/contact-inbox";
import { Website } from "@/components/website";
import { supabase } from "@/lib/supabase";
import {
  copyFields,
  imageTypes,
  maxImageBytes,
  mediaBucket,
  readSiteContent,
  siteImageSrc,
  type ImageSlot,
  type Section,
  type Service,
  type SiteContent,
} from "@/lib/site-content";

const sections: { id: Section; label: string }[] = [
  { id: "home", label: "Homepage & branding" },
  { id: "services", label: "Services" },
  { id: "properties", label: "Properties" },
  { id: "about", label: "About Us" },
  { id: "contact", label: "Contact" },
  { id: "footer", label: "Footer" },
];

const imageSlots = [
  { id: "logo", label: "Logo" },
  { id: "hero", label: "Homepage image" },
] as const;

const inputClass = "mt-2 block w-full rounded-md border border-[#65a8ff]/25 bg-[#111111] px-4 py-3 text-[#f5ede1] focus:border-[#65a8ff] focus:outline-none";
const secondaryButton = "rounded-md border border-[#65a8ff]/40 px-4 py-2 text-sm text-[#9bc7ff] hover:bg-[#2e261e] disabled:opacity-50";

type Draft = { content: SiteContent; revision: string };
type Notice = { kind: "success" | "error"; message: string };

export default function AdminPage() {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [files, setFiles] = useState<Partial<Record<ImageSlot, File>>>({});
  const [loading, setLoading] = useState(true);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [publishing, setPublishing] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [previewImages, setPreviewImages] = useState<Partial<Record<ImageSlot, string>> | null>(null);
  const previewDialog = useRef<HTMLDialogElement>(null);
  const editorForm = useRef<HTMLFormElement>(null);
  const uploaded = useRef(new WeakMap<File, Partial<Record<ImageSlot, string>>>());
  const imageInputs = useRef<Partial<Record<ImageSlot, HTMLInputElement | null>>>({});

  useEffect(() => {
    const controller = new AbortController();

    async function loadContent() {
      try {
        const { data, error } = await supabase
          .from("neo_site_content")
          .select("content, revision")
          .eq("id", 1)
          .abortSignal(controller.signal)
          .single();

        if (error) throw error;
        if (!controller.signal.aborted) {
          setDraft({ content: readSiteContent(data.content), revision: data.revision });
        }
      } catch {
        if (!controller.signal.aborted) {
          setNotice({ kind: "error", message: "Could not load website content. Check the Supabase setup and try again." });
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadContent();
    return () => controller.abort();
  }, [loadAttempt]);

  useEffect(() => {
    if (!previewImages) return;
    return () => {
      for (const url of Object.values(previewImages)) {
        if (typeof url === "string") URL.revokeObjectURL(url);
      }
    };
  }, [previewImages]);

  function openPreview() {
    const dialog = previewDialog.current;
    if (!dialog || dialog.open) return;

    const images: Partial<Record<ImageSlot, string>> = {};
    for (const { id } of imageSlots) {
      const file = files[id];
      if (file) images[id] = URL.createObjectURL(file);
    }
    setPreviewImages(images);
    dialog.showModal();
  }

  function closePreview() {
    setPreviewImages(null);
  }

  function navigatePreview(event: MouseEvent<HTMLDivElement>) {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest("a");
    if (!link) return;

    event.preventDefault();
    const href = link.getAttribute("href");
    if (href?.startsWith("#")) {
      event.currentTarget.querySelector(href)?.scrollIntoView({ block: "start" });
    }
  }

  function changeCopy(section: Section, field: string, value: string) {
    setDraft((current) => current && ({
      ...current,
      content: {
        ...current.content,
        copy: {
          ...current.content.copy,
          [section]: { ...current.content.copy[section], [field]: value },
        },
      },
    }));
  }

  function changeServices(update: (services: Service[]) => Service[]) {
    setDraft((current) => current && ({
      ...current,
      content: { ...current.content, services: update(current.content.services) },
    }));
  }

  function editService(id: string, field: "title" | "description", value: string) {
    changeServices((services) => services.map((service) => (
      service.id === id ? { ...service, [field]: value } : service
    )));
  }

  function selectImage(slot: ImageSlot, input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file) return;

    if (!Object.hasOwn(imageTypes, file.type) || file.size === 0 || file.size > maxImageBytes) {
      input.value = "";
      setFiles((current) => ({ ...current, [slot]: undefined }));
      setNotice({ kind: "error", message: "Choose a JPG, PNG, WebP or AVIF image up to 8 MB." });
      return;
    }

    setFiles((current) => ({ ...current, [slot]: file }));
    setNotice(null);
  }

  async function uploadImage(slot: ImageSlot, file: File) {
    const existingPaths = uploaded.current.get(file) ?? {};
    const existing = existingPaths[slot];
    if (existing) return existing;

    const path = `${slot}/${crypto.randomUUID()}.${imageTypes[file.type]}`;
    const { error } = await supabase.storage.from(mediaBucket).upload(path, file, {
      contentType: file.type,
      cacheControl: "31536000",
      upsert: false,
    });

    if (error) throw new Error(`Could not upload the ${slot === "logo" ? "logo" : "homepage image"}. ${error.message}`);
    uploaded.current.set(file, { ...existingPaths, [slot]: path });
    return path;
  }

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft || publishing) return;

    const services = draft.content.services.map((service) => ({
      ...service,
      title: service.title.trim(),
      description: service.description.trim(),
    }));

    if (services.some(({ title, description }) => !title || !description)) {
      setNotice({ kind: "error", message: "Give every service a title and description, or remove the empty card." });
      return;
    }

    setPublishing(true);
    setNotice(null);
    try {
      const images = { ...draft.content.images };
      for (const { id } of imageSlots) {
        const file = files[id];
        if (file) images[id] = await uploadImage(id, file);
      }

      const content = { ...draft.content, services, images };
      const revision = crypto.randomUUID();
      const { data, error } = await supabase
        .from("neo_site_content")
        .update({ content, revision })
        .eq("id", 1)
        .eq("revision", draft.revision)
        .select("revision")
        .maybeSingle();

      if (error) throw new Error(error.message);
      if (!data) {
        throw new Error("The published version changed or your admin access expired. Copy any unsaved edits before refreshing the page.");
      }

      setDraft({ content, revision: data.revision });
      setFiles({});
      for (const { id } of imageSlots) {
        const input = imageInputs.current[id];
        if (input) input.value = "";
      }
      setNotice({ kind: "success", message: "Published. Your changes are live on the website." });
    } catch (error) {
      setNotice({ kind: "error", message: error instanceof Error ? error.message : "Publishing failed. Try again." });
    } finally {
      setPublishing(false);
    }
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) {
      setNotice({ kind: "error", message: "Could not sign out. Try again." });
      return;
    }
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-[#0b1019] text-[#f5ede1]">
      <header className="border-b border-[#65a8ff]/20 bg-[#101a29]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4 md:px-8">
          <span className="font-sans text-xl text-[#9bc7ff]">Neo Apartments</span>
          <div className="flex items-center gap-4">
            <a href="/admin/properties" className="text-sm text-[#9bc7ff] underline">Manage properties</a>
            <a href="/" target="_blank" rel="noopener noreferrer" className="text-sm text-[#9bc7ff] hover:underline">View website</a>
            <button type="button" className={secondaryButton} disabled={publishing} onClick={signOut}>Sign out</button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-10 md:px-8">
        <h1 className="font-sans text-4xl sm:text-5xl">Website editor</h1>
        <p className="mt-3 text-sm text-[#c8bbaa]">Edit your website here, then publish to make the changes live.</p>

        <ContactInbox />
        {loading && <p className="mt-8" role="status">Loading website content…</p>}
        {!loading && !draft && (
          <div className="mt-8 space-y-4">
            <p role="alert">{notice?.message}</p>
            <button
              type="button"
              className={secondaryButton}
              onClick={() => {
                setNotice(null);
                setLoading(true);
                setLoadAttempt((attempt) => attempt + 1);
              }}
            >
              Try again
            </button>
          </div>
        )}

        {draft && (
          <div className="mt-9 grid items-start gap-8 md:grid-cols-[12rem_minmax(0,1fr)]">
            <nav aria-label="Editor sections" className="flex flex-wrap gap-x-4 gap-y-3 border-b border-[#65a8ff]/20 pb-4 md:sticky md:top-8 md:flex-col md:border-b-0">
              {sections.map(({ id, label }) => (
                <a key={id} href={`#edit-${id}`} className="text-sm text-[#9bc7ff] hover:underline">{label}</a>
              ))}
            </nav>

            <form ref={editorForm} onSubmit={publish}>
              <fieldset disabled={publishing} className="min-w-0 space-y-6">
                {sections.map(({ id, label }) => (
                  <section key={id} id={`edit-${id}`} className="scroll-mt-6 rounded-lg border border-[#65a8ff]/20 bg-[#1a1a1a] p-5 sm:p-7">
                    <h2 className="font-sans text-2xl text-[#9bc7ff]">{label}</h2>
                    <div className="mt-5 grid gap-4">
                      {Object.entries(copyFields[id]).map(([field, [fieldLabel]]) => {
                        const values: Record<string, string> = draft.content.copy[id];
                        const multiline = field === "body" || (id === "home" && field === "heading");
                        return (
                          <label key={field} className="block text-sm">
                            {fieldLabel}
                            {multiline ? (
                              <textarea className={inputClass} rows={field === "body" ? 4 : 2} maxLength={field === "body" ? 8000 : 250} value={values[field]} onChange={(event) => changeCopy(id, field, event.target.value)} />
                            ) : (
                              <input className={inputClass} maxLength={250} value={values[field]} onChange={(event) => changeCopy(id, field, event.target.value)} />
                            )}
                          </label>
                        );
                      })}
                    </div>

                    {id === "home" && (
                      <div className="mt-7 grid gap-5 border-t border-[#65a8ff]/20 pt-6 sm:grid-cols-2">
                        {imageSlots.map(({ id: slot, label: imageLabel }) => (
                          <div key={slot} className="min-w-0">
                            <label className="block text-sm">
                              {imageLabel}
                              <input
                                ref={(input) => { imageInputs.current[slot] = input; }}
                                type="file"
                                accept={Object.keys(imageTypes).join(",")}
                                onChange={(event) => selectImage(slot, event.currentTarget)}
                                className={`${inputClass} file:mr-3 file:rounded file:border-0 file:bg-[#9bc7ff] file:px-3 file:py-1 file:text-black`}
                              />
                            </label>
                            <Image
                              src={siteImageSrc(draft.content, slot)}
                              unoptimized={Boolean(draft.content.images[slot])}
                              alt={`Published ${imageLabel.toLowerCase()}`}
                              width={320}
                              height={160}
                              className="mt-3 h-28 w-full rounded bg-[#111111] object-contain"
                            />
                          </div>
                        ))}
                        <p className="text-xs text-[#c8bbaa] sm:col-span-2">JPG, PNG, WebP or AVIF, up to 8 MB per image. Selected files replace the published images when you publish.</p>
                      </div>
                    )}

                    {id === "services" && (
                      <div className="mt-7 space-y-4 border-t border-[#65a8ff]/20 pt-6">
                        {draft.content.services.map((service, index) => (
                          <div key={service.id} className="grid gap-4 rounded-md border border-[#65a8ff]/20 p-4">
                            <div className="flex items-center justify-between gap-3">
                              <h3 className="text-sm font-semibold">Service {index + 1}</h3>
                              <button
                                type="button"
                                className={secondaryButton}
                                aria-label={`Remove service ${index + 1}`}
                                onClick={() => changeServices((services) => services.filter(({ id }) => id !== service.id))}
                              >
                                Remove
                              </button>
                            </div>
                            <label className="text-sm">
                              Title
                              <input required maxLength={160} className={inputClass} value={service.title} onChange={(event) => editService(service.id, "title", event.target.value)} />
                            </label>
                            <label className="text-sm">
                              Description
                              <textarea required rows={3} maxLength={2000} className={inputClass} value={service.description} onChange={(event) => editService(service.id, "description", event.target.value)} />
                            </label>
                          </div>
                        ))}
                        <button
                          type="button"
                          className={secondaryButton}
                          onClick={() => {
                            const service = { id: crypto.randomUUID(), title: "", description: "" };
                            changeServices((services) => [...services, service]);
                          }}
                        >
                          Add service
                        </button>
                      </div>
                    )}
                  </section>
                ))}
              </fieldset>

              <div className="sticky bottom-0 mt-5 flex flex-wrap items-center gap-3 border-t border-[#65a8ff]/20 bg-[#0b1019] py-4">
                <button type="button" className={secondaryButton} disabled={publishing} onClick={openPreview}>
                  Preview
                </button>
                <button type="submit" disabled={publishing} className="rounded-md bg-[#9bc7ff] px-5 py-3 text-sm font-semibold text-black hover:bg-[#f8e2c2] disabled:opacity-60">
                  {publishing ? "Publishing…" : "Publish changes"}
                </button>
                {notice && (
                  <p role={notice.kind === "error" ? "alert" : "status"} className={`text-sm ${notice.kind === "error" ? "text-red-300" : "text-green-300"}`}>
                    {notice.message}
                  </p>
                )}
              </div>
            </form>
          </div>
        )}
      </div>
      <dialog
        ref={previewDialog}
        aria-labelledby="website-preview-heading"
        onClose={closePreview}
        className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-[#0b1019] text-[#f5ede1]"
      >
        <div className="flex h-full flex-col">
          <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#65a8ff]/30 bg-[#1a1a1a] px-5 py-3">
            <div>
              <h2 id="website-preview-heading" className="font-sans text-xl">Website preview</h2>
              <p className="text-xs text-[#c8bbaa]">This is a private preview of your draft.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={secondaryButton} onClick={() => previewDialog.current?.close()}>
                Back to editor
              </button>
              <button
                type="button"
                className="rounded-md bg-[#9bc7ff] px-4 py-2 text-sm font-semibold text-black hover:bg-[#f8e2c2]"
                onClick={() => {
                  previewDialog.current?.close();
                  editorForm.current?.requestSubmit();
                }}
              >
                Publish changes
              </button>
            </div>
          </header>
          {draft && previewImages && (
            <div className="min-h-0 flex-1 overflow-auto overscroll-contain [&_section]:scroll-mt-28" onClick={navigatePreview}>
              <Website preview content={draft.content} imageOverrides={previewImages} />
            </div>
          )}
        </div>
      </dialog>
    </main>
  );
}
