import { StaySearch, StayPortfolio } from "./stay-portfolio";
import { ContactForm } from "./contact-form";
import { PropertyGallery } from "./property-gallery";
import Image from "next/image";
import { siteImageSrc, type ImageSlot, type SiteContent } from "@/lib/site-content";

export function Website({
  content,
  imageOverrides,
  preview = false,
}: {
  preview?: boolean;
  content: SiteContent;
  imageOverrides?: Partial<Record<ImageSlot, string>>;
}) {
  const { copy, services } = content;
  const logo = imageOverrides?.logo ?? siteImageSrc(content, "logo");
  const hero = imageOverrides?.hero ?? siteImageSrc(content, "hero");

  return (
    <div className="neo-site">
      <header className="neo-island">
        <a className="neo-brand" href="#home" aria-label="Neo Apartments home">
          <Image src={logo} unoptimized={!logo.startsWith("/")} alt="Neo Apartments" width={170} height={70} priority />
        </a>
        <nav aria-label="Main navigation">
          <a href="#services">Services</a>
          <a className="neo-book-link" href="#booking">Booking</a>
          <a href="#properties">Apartments</a>
          <a href="#about">About us</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <section
        id="home"
        className="relative flex min-h-[620px] items-center justify-center overflow-hidden md:min-h-[720px]"
      >
        <Image
          src={hero}
          unoptimized={!hero.startsWith("/")}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-black/10" />
        <div className="absolute inset-0 neo-shade" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 text-left md:px-12">
          <p className="mb-7 text-xs uppercase tracking-[0.45em] text-[#92c6ff]">
            {copy.home.eyebrow}
          </p>
          <h1 className="whitespace-pre-line font-sans text-6xl font-semibold leading-[0.98] tracking-tight text-[#f6f8ff] sm:text-8xl md:text-9xl">
            {copy.home.heading}
          </h1>
          <div className="my-7 h-1 w-14 bg-[#76b5ff]" />
          <p className="max-w-xl text-sm leading-8 tracking-[0.12em] text-[#f4ede4] md:text-base">
            {copy.home.body}
          </p>
          <a
            href="#services"
            className="island-action mt-10 inline-block rounded-full bg-[#1967c8] border border-[#76b5ff] px-9 py-4 text-xs uppercase tracking-[0.25em] text-[#ffffff] transition hover:bg-[#76b5ff] hover:text-black"
          >
            {copy.home.action}
          </a>
        </div>
      </section>

      <section id="services" className="px-6 py-28 md:px-12">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs uppercase tracking-[0.35em] text-[#65a8ff]">
            {copy.services.eyebrow}
          </p>
          <h2 className="mt-5 font-sans text-4xl md:text-6xl">
            {copy.services.heading}
          </h2>
          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {services.map((service) => (
              <div
                key={service.id}
                className="border border-[#65a8ff]/20 bg-[#131e30] p-9"
              >
                <h3 className="font-sans text-2xl text-[#dceaff]">
                  {service.title}
                </h3>
                <p className="mt-5 whitespace-pre-line text-sm leading-8 text-[#b8c5d5]">
                  {service.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="booking" className="neo-booking"><StaySearch /></section>

      <section
        id="properties"
        className="border-y border-[#65a8ff]/15 bg-[#101a29] px-6 py-28 md:px-12"
      >
        <div className="mx-auto max-w-7xl">
          <p className="text-xs uppercase tracking-[0.35em] text-[#65a8ff]">
            {copy.properties.eyebrow}
          </p>
          <h2 className="mt-5 font-sans text-4xl md:text-6xl">
            {copy.properties.heading}
          </h2>
          <p className="mt-7 max-w-2xl text-base leading-8 text-[#b8c5d5]">
            {copy.properties.body}
          </p>
          <p className="mt-10 text-sm italic text-[#65a8ff]">
            {copy.properties.note}
          </p>
          <StayPortfolio />
          <PropertyGallery />
        </div>
      </section>

      <section id="about" className="px-6 py-28 md:px-12">
        <div className="mx-auto grid max-w-7xl gap-14 md:grid-cols-2 md:items-center">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-[#65a8ff]">
              {copy.about.eyebrow}
            </p>
            <h2 className="mt-5 font-sans text-4xl leading-tight md:text-6xl">
              {copy.about.heading}
            </h2>
          </div>
          <div className="space-y-6 text-base leading-9 text-[#b8c5d5]">
            <p className="whitespace-pre-line">{copy.about.body}</p>
          </div>
        </div>
      </section>

      <section
        id="contact"
        className="border-t border-[#65a8ff]/20 bg-[#0e192a] px-6 py-28 text-center"
      >
        <p className="text-xs uppercase tracking-[0.35em] text-[#65a8ff]">
          {copy.contact.eyebrow}
        </p>
        <h2 className="mt-6 font-sans text-4xl md:text-6xl">
          {copy.contact.heading}
        </h2>
        <p className="mx-auto mt-8 max-w-xl whitespace-pre-line text-sm leading-8 text-[#c9c0b5]">
          {copy.contact.body}
        </p>
        <ContactForm preview={preview} />
      </section>

      <footer className="border-t border-[#65a8ff]/15 bg-[#070c13] px-6 py-12">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 md:flex-row">
          <Image
            src={logo}
            unoptimized={!logo.startsWith("/")}
            alt="Neo Apartments"
            width={190}
            height={150}
            className="h-24 w-auto object-contain"
          />
          <p className="text-xs tracking-wider text-[#92887d]">
            {copy.footer.copyright}
          </p>
          <a
            href="/admin/login"
            className="text-xs text-[#92887d] hover:text-[#65a8ff]"
          >
            Administration
          </a>
        </div>
      </footer>
    </div>
  );
}
