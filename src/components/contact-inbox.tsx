"use client";
import { useEffect,useState,type FormEvent } from "react";
import { supabase } from "@/lib/supabase";
export function ContactInbox() {
  const [email,setEmail]=useState("");
  const [busy,setBusy]=useState(true);
  const [notice,setNotice]=useState("");
  useEffect(()=>{
    let active=true;
    async function load() {
      const {data,error}=await supabase.from("neo_contact_settings").select("recipient").eq("id",1).single();
      if(!active) return;
      if(error) setNotice(error.message); else setEmail(data.recipient);
      setBusy(false);
    }
    void load();return ()=>{active=false;};
  },[]);
  async function save(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();setBusy(true);
    try {
      const {error}=await supabase.from("neo_contact_settings").update({recipient:email.trim()}).eq("id",1).select("id").single();
      setNotice(error?error.message:"Contact inbox saved.");
    } finally {setBusy(false);}
  }
  return <form onSubmit={save} className="mt-6 rounded border border-[#65a8ff]/25 p-5">
    <label className="block">Forward website enquiries to
      <input type="email" required maxLength={254} value={email} disabled={busy} onChange={e=>setEmail(e.target.value)} className="mt-2 block w-full max-w-md rounded bg-[#202020] p-3"/>
    </label><button disabled={busy} className="mt-3 rounded border border-[#65a8ff]/50 px-4 py-2">Save contact inbox</button>
    <p role="status">{notice}</p>
  </form>;
}
