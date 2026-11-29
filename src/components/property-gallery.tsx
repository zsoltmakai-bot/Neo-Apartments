"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { bucket, type PropertyData } from "@/lib/property-fields";
import { PropertyCard } from "./property-card";

export function PropertyGallery() {
  const [rows,setRows] = useState<{id:string; data:PropertyData}[]>([]);
  const [urls,setUrls] = useState<Record<string,string>>({});
  const [error,setError] = useState(false);
  const [retry,setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    async function load() {
      const {data,error} = await supabase.from("neo_property_listings").select("id,data").order("published_at",{ascending:false});
      if(error) throw error;
      const paths = data.flatMap(row => row.data.photos as string[]);
      const links = paths.length ? await supabase.storage.from(bucket).createSignedUrls(paths,3600) : null;
      if(links?.error) throw links.error;
      if(active) {
        setRows(data);
        setUrls(Object.fromEntries((links?.data ?? []).map(item => [item.path,item.signedUrl])));
        setError(false);
      }
    }
    void load().catch(() => { if(active) setError(true); });
    return () => { active = false; };
  },[retry]);
  if(error) return <button type="button" className="mt-5 underline" onClick={() => setRetry(retry+1)}>Reload properties</button>;
  return <>{rows.map(row => (
    <div className="uploaded-stay" key={row.id} data-capacity={row.data.fields.Guests}>
      <PropertyCard data={row.data} urls={urls} />
    </div>
  ))}</>;
}
