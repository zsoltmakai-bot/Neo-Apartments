"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import { imageTypes, maxImageBytes } from "@/lib/site-content";
import { bucket, groups, dates, numbers, options, type PropertyRow } from "@/lib/property-fields";
import { PropertyCard } from "@/components/property-card";

const button = "rounded border border-[#65a8ff]/50 px-4 py-2 text-sm text-[#efcfaa] disabled:opacity-45";
const input = "mt-1 block w-full rounded border border-white/20 bg-[#121212] p-3";
const empty = (): PropertyRow => ({
  id: crypto.randomUUID(), draft: {fields: {Offer:"For rent","Property type":"Apartment",Currency:"HUF"},photos:[]},
  status:"Draft",revision:"",
});

export default function PropertiesAdmin() {
  const [rows,setRows] = useState<PropertyRow[]>([]);
  const [row,setRow] = useState<PropertyRow|null>(null);
  const [urls,setUrls] = useState<Record<string,string>>({});
  const [preview,setPreview] = useState(false);
  const [dirty,setDirty] = useState(false);
  const [busy,setBusy] = useState(true);
  const [message,setMessage] = useState("");
  useEffect(() => {
    let active = true;
    async function load() {
      const {data,error} = await supabase.from("neo_property_drafts").select("id,draft,status,revision").order("id");
      if(error) throw new Error(error.message);
      if(active) setRows(data);
    }
    void load().catch(e => { if(active) setMessage(String(e)); }).finally(() => { if(active) setBusy(false); });
    return () => { active=false; };
  },[]);

  async function edit(next:PropertyRow) {
    if(dirty && !window.confirm("Discard unsaved changes?")) return;
    setPreview(false); setDirty(false); setRow(next); setBusy(true); setUrls({}); setMessage("");
    try {
      if(next.draft.photos.length) {
        const {data,error} = await supabase.storage.from(bucket).createSignedUrls(next.draft.photos,7200);
        if(error) throw new Error(error.message);
        setUrls(Object.fromEntries(data.map(link => [link.path,link.signedUrl])));
      }
    } catch(e) { setMessage(String(e)); } finally { setBusy(false); }
  }

  function photos(paths:string[]) {
    if(!row) return;
    setRow({...row,draft:{...row.draft,photos:paths}}); setDirty(true);
  }

  async function upload(files:File[]) {
    if(!row || !files.length) return;
    if(files.some(f => !imageTypes[f.type] || !f.size || f.size>maxImageBytes)) {
      setMessage("Choose JPG, PNG, WebP or AVIF files up to 8 MB each."); return;
    }
    setBusy(true); setMessage("");
    const paths = [...row.draft.photos];
    try {
      for(const file of files) {
        const path = row.id+"/"+crypto.randomUUID()+"."+imageTypes[file.type];
        const storage = supabase.storage.from(bucket);
        const {error} = await storage.upload(path,file,{contentType:file.type});
        if(error) throw new Error(error.message);
        const signed = await storage.createSignedUrl(path,7200);
        if(signed.error) throw new Error(signed.error.message);
        paths.push(path);
        setUrls(old => ({...old,[path]:signed.data.signedUrl}));
      }
    } catch(e) { setMessage(String(e)); } finally { photos(paths); setBusy(false); }
  }

  async function save(action:"save"|"publish"|"deactivate") {
    if(!row) return;
    const {fields,photos} = row.draft;
    if(action==="publish" && (!["Title","City","Price","Description"].every(k=>fields[k]?.trim()) || !photos.length)) {
      setPreview(false); setMessage("Complete title, city, price and description, and add a cover photo."); return;
    }
    setBusy(true); setMessage("");
    try {
      const table = supabase.from("neo_property_drafts");
      const query = row.revision
        ? table.update({draft:row.draft,action}).eq("id",row.id).eq("revision",row.revision)
        : table.insert({id:row.id,draft:row.draft,action,status:"Draft"});
      const {data,error} = await query.select("id,draft,status,revision").maybeSingle();
      if(error) throw new Error(error.message);
      if(!data) throw new Error("This listing changed. Reload the page before editing it again.");
      setRows(old=>[data,...old.filter(p=>p.id!==data.id)]); setRow(data); setDirty(false); setPreview(false);
      setMessage(action==="save" ? "Draft saved." : action==="publish" ? "Property published." : "Property deactivated.");
    } catch(e) { setMessage(String(e)); } finally { setBusy(false); }
  }

  return <main className="min-h-screen bg-[#0b1019] p-5 text-[#f5ede1] sm:p-10">
    <div className="mx-auto max-w-6xl">
      <a href="/admin" className="text-sm text-[#65a8ff]">← Website editor</a>
      <h1 className="my-6 font-sans text-4xl">Property listings</h1>
      <div className="grid items-start gap-7 md:grid-cols-[15rem_1fr]">
        <fieldset disabled={busy} className="grid gap-3"><button className={button} onClick={()=>edit(empty())}>Add property</button>
          {rows.map(p=><button className={button+" text-left"} key={p.id} onClick={()=>edit(p)}>{p.draft.fields.Title || "Untitled property"}<small className="block text-white/60">{p.status}</small></button>)}
        </fieldset>
        <div>{row && <fieldset disabled={busy} className="min-w-0 space-y-4">
          {preview ? <PropertyCard data={row.draft} urls={urls}/> : <>
            {Object.entries(groups).map(([group,fields])=><details open={group==="Listing" || undefined} key={group} className="rounded border border-white/15 p-5">
              <summary className="cursor-pointer font-sans text-xl text-[#9bc7ff]">{group}</summary>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">{fields.map(key=>{
                const value = row.draft.fields[key] || "";
                function change(v:string) {
                  setRow(old=>old && ({...old,draft:{...old.draft,fields:{...old.draft.fields,[key]:v}}})); setDirty(true);
                }
                return <label className="text-sm" key={key}>{key}
                  {options[key] ? <select className={input} value={value} onChange={e=>change(e.target.value)}><option value="">Select…</option>{options[key].map(o=><option key={o}>{o}</option>)}</select>
                  : key.startsWith("Description") ? <textarea className={input} rows={5} value={value} onChange={e=>change(e.target.value)}/>
                  : <input className={input} type={dates.includes(key)?"date":numbers.includes(key)?"number":"text"} min="0" step="any" value={value} onChange={e=>change(e.target.value)}/>}
                </label>;
              })}</div></details>)}
            <label className="block rounded border border-white/15 p-5">Photos and floor plans (first image is the cover)
              <input className={input} type="file" multiple accept={Object.keys(imageTypes).join(",")} onChange={e=>{const files=Array.from(e.target.files||[]);e.target.value="";void upload(files);}}/>
            </label>
            <div className="grid gap-3 sm:grid-cols-3">{row.draft.photos.map((path,i)=><div key={path}>
              {urls[path] && <Image unoptimized src={urls[path]} alt={`Property image ${i+1}`} width={320} height={220} className="h-32 w-full object-cover"/>}
              {i>0 && <button className={button} onClick={()=>photos([path,...row.draft.photos.filter(p=>p!==path)])}>Make cover</button>}
              <button className={button} onClick={()=>photos(row.draft.photos.filter(p=>p!==path))}>Remove</button>
            </div>)}</div>
          </>}
          <div className="sticky bottom-0 flex flex-wrap gap-2 bg-[#0b1019] py-3">
            <button className={button} onClick={()=>setPreview(!preview)}>{preview?"Back to form":"Preview"}</button>
            <button className={button} onClick={()=>save("save")}>Save draft</button>
            <button className={button+" bg-[#392f23]"} onClick={()=>save("publish")}>{row.status==="Inactive"?"Reactivate & publish":"Publish"}</button>
            {row.status==="Published" && <button className={button} onClick={()=>save("deactivate")}>Deactivate</button>}
          </div>
        </fieldset>}
          <p role="status" className="my-3">{busy?"Working…":message}</p>
        </div>
      </div>
    </div>
  </main>;
}
