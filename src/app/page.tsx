import Script from "next/script";
import { Suspense } from "react";
import { connection } from "next/server";
import { readSiteContent } from "@/lib/site-content";
import { Website } from "@/components/website";

export default function HomePage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#0b1019]" aria-busy="true" />}>
      <PublishedWebsite />
    </Suspense>
  );
}

async function PublishedWebsite() {
  await connection();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  let content = readSiteContent();
  if (url && key) {
    try {
      const response = await fetch(
        `${url}/rest/v1/neo_site_content?select=content&id=eq.1`,
        { headers: { apikey: key }, cache: "no-store", signal: AbortSignal.timeout(5000) },
      );
      if (response.ok) {
        const [row] = await response.json();
        content = readSiteContent(row?.content);
      }
    } catch {
      // Keep the default site available if the content service is unreachable.
    }
  }

  return (
    <main>
      <link rel="stylesheet" href="/island.css" />
      <Website content={content} />
      <Script src="/island.js" strategy="afterInteractive" />
    </main>
  );
}
