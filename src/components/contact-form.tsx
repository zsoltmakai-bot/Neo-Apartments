"use client";
import { useRef, useState, type FormEvent } from "react";
const input="mt-2 block w-full rounded border border-[#65a8ff]/35 bg-[#151515] px-4 py-3 text-white";
export function ContactForm({preview=false}:{preview?:boolean}) {
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  const attempt=useRef({body:"",id:""});
  async function send(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(preview || busy) return;
    const form=event.currentTarget;
    const fields=Object.fromEntries(new FormData(form));
    const body=JSON.stringify(fields);
    if(attempt.current.body!==body) attempt.current={body,id:crypto.randomUUID()};
    setBusy(true);setNotice("");
    try {
      const res=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...fields,submission:attempt.current.id})});
      const data=await res.json();
      if(!res.ok) throw new Error(data.message || "Please try again.");
      form.reset();attempt.current={body:"",id:""};setNotice("Thank you. Your enquiry has been sent.");
    } catch(e) { setNotice(e instanceof Error?e.message:"Please try again."); } finally { setBusy(false); }
  }
  return <form onSubmit={send} className="mx-auto mt-10 max-w-2xl text-left">
    <fieldset disabled={busy || preview} className="grid gap-5 sm:grid-cols-2">
      {([["name","Your name","text",100],["phone","Phone number","tel",50],["email","Email address","email",254],["topic","Subject","text",120]] as const).map(([key,label,type,max])=>
        <label key={key}>{label}<input required type={type} name={key} maxLength={max} className={input}/></label>)}
      <label className="sm:col-span-2">Message<textarea className={input} required rows={5} maxLength={5000} name="message"/></label>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden"/>
      <button className="justify-self-start rounded bg-[#65a8ff] px-6 py-3 text-black disabled:opacity-50">{busy?"Sending…":"Send message"}</button>
    </fieldset><p role="status" className="mt-3">{notice}</p>
  </form>;
}
