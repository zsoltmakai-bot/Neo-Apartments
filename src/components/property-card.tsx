import Image from "next/image";
import { publicFields, type PropertyData } from "@/lib/property-fields";

export function PropertyCard({ data, urls }: { data: PropertyData; urls: Record<string,string> }) {
  const fields = publicFields(data.fields);
  const [cover, ...gallery] = data.photos;
  return <article className="overflow-hidden rounded-lg border border-[#65a8ff]/30 bg-[#131e30] text-left text-[#f5ede1]">
    {urls[cover] && <Image unoptimized width={900} height={550} src={urls[cover]} alt={fields.Title || "Property"} className="aspect-[16/10] w-full object-cover" />}
    <div className="space-y-3 p-6">
      <p className="text-xs uppercase tracking-widest text-[#65a8ff]">{[fields.Offer,fields["Property type"],fields.City].filter(Boolean).join(" · ")}</p>
      <h3 className="font-sans text-2xl">{fields.Title || "Untitled property"}</h3>
      <p>{[fields.Price && Number(fields.Price).toLocaleString("en-GB"), fields.Currency, fields["Price basis"]].filter(Boolean).join(" ")}</p>
      <details><summary className="cursor-pointer text-[#76b5ff]">Property details &amp; photos</summary>
        <p className="my-5 whitespace-pre-line">{fields.Description}</p>
        <dl className="divide-y divide-white/10">{Object.entries(fields).filter(([k,v]) => v && !["Title","Description","Price","Currency","Price basis"].includes(k)).map(([key,value]) =>
          <div key={key} className="grid grid-cols-2 gap-3 py-2 text-sm"><dt className="text-[#b8c5d5]">{key}</dt><dd className="break-words whitespace-pre-line">{key.endsWith(" URL") && /^https?:\/\//i.test(value) ? <a href={value} target="_blank" rel="noreferrer" className="underline">Open {key.replace(" URL","").toLowerCase()}</a> : value}</dd></div>)}</dl>
        {gallery.map((path,index) => urls[path] && <Image key={path} unoptimized width={900} height={600} src={urls[path]} alt={`Property photo ${index+2}`} className="mt-3 h-auto w-full" />)}
      </details>
    </div>
  </article>;
}
