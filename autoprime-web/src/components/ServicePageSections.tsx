import { Link } from "react-router-dom";
import { largeurPageService } from "@/config/servicePageLayout";
import type { ServicePageLayout, ServicePageSection } from "@/types/admin";

const COLONNES: Record<1 | 2 | 3, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
};

function estSection(value: unknown): value is ServicePageSection {
  if (!value || typeof value !== "object") return false;
  const section = value as Record<string, unknown>;
  if (typeof section.id !== "string" || typeof section.title !== "string") return false;
  if (section.type === "text") {
    return typeof section.text === "string" && (section.alignment === "left" || section.alignment === "center");
  }
  if (section.type === "image") {
    return typeof section.text === "string" &&
      typeof section.imageUrl === "string" &&
      typeof section.imageAlt === "string" &&
      (section.imagePosition === "left" || section.imagePosition === "right");
  }
  if (section.type === "video") return typeof section.text === "string" && typeof section.videoUrl === "string";
  if (section.type === "list") {
    return Array.isArray(section.items) &&
      section.items.every((item) => typeof item === "string") &&
      (section.columns === 1 || section.columns === 2 || section.columns === 3);
  }
  if (section.type === "cta") {
    return typeof section.text === "string" &&
      typeof section.buttonLabel === "string" &&
      typeof section.href === "string";
  }
  return false;
}

function sourceImageValide(value: string): boolean {
  const source = value.trim();
  return (source.startsWith("/") && !source.startsWith("//")) || /^https:\/\//i.test(source);
}

function lienValide(value: string): string | null {
  const lien = value.trim();
  if (lien.startsWith("/") && !lien.startsWith("//")) return lien;
  if (/^https:\/\/\S+$/i.test(lien)) return lien;
  return null;
}

function SectionService({
  section,
  layout,
}: {
  section: ServicePageSection;
  layout: ServicePageLayout | undefined;
}) {
  const largeur = largeurPageService(layout);

  if (section.type === "text") {
    return (
      <section className="px-4 py-12 md:px-8 md:py-16">
        <article className={`mx-auto ${largeur} ${section.alignment === "center" ? "text-center" : "text-left"}`}>
          {section.title && <h2 className="font-heading text-2xl font-bold text-text-primary md:text-3xl">{section.title}</h2>}
          <p className="mt-4 whitespace-pre-line text-base leading-8 text-text-secondary md:text-lg">{section.text}</p>
        </article>
      </section>
    );
  }

  if (section.type === "image") {
    const imageValide = sourceImageValide(section.imageUrl);
    return (
      <section className="border-y border-border-light bg-white px-4 py-10 md:px-8 md:py-14">
        <div className={`mx-auto grid ${largeur} items-center gap-8 md:grid-cols-2 md:gap-12`}>
          {imageValide && (
            <img
              src={section.imageUrl.trim()}
              alt={section.imageAlt || ""}
              loading="lazy"
              className={`max-h-[28rem] w-full rounded-template bg-brand-light object-cover ${section.imagePosition === "right" ? "md:order-2" : ""}`}
            />
          )}
          <div className={!imageValide ? "md:col-span-2" : ""}>
            {section.title && <h2 className="font-heading text-2xl font-bold text-text-primary md:text-3xl">{section.title}</h2>}
            <p className="mt-4 whitespace-pre-line text-base leading-8 text-text-secondary">{section.text}</p>
          </div>
        </div>
      </section>
    );
  }

  if (section.type === "video") {
    const source = section.videoUrl.trim();
    const videoValide = (source.startsWith("/") && !source.startsWith("//")) || /^https:\/\//i.test(source);
    return (
      <section className="border-y border-border-light bg-brand-light px-4 py-10 md:px-8 md:py-14">
        <div className={`mx-auto grid ${largeur} items-center gap-8 md:grid-cols-2 md:gap-12`}>
          {videoValide && (
            <video controls preload="metadata" playsInline className="aspect-video w-full rounded-template bg-black">
              <source src={source} />
              Votre navigateur ne peut pas lire cette vidéo.
            </video>
          )}
          <div className={!videoValide ? "md:col-span-2" : ""}>
            {section.title && <h2 className="font-heading text-2xl font-bold text-text-primary md:text-3xl">{section.title}</h2>}
            <p className="mt-4 whitespace-pre-line text-base leading-8 text-text-secondary">{section.text}</p>
          </div>
        </div>
      </section>
    );
  }

  if (section.type === "list") {
    const colonnes = section.columns === 2 || section.columns === 3 ? section.columns : 1;
    const items = section.items.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
    return (
      <section className="px-4 py-12 md:px-8 md:py-16">
        <div className={`mx-auto ${largeur}`}>
          {section.title && <h2 className="font-heading text-2xl font-bold text-text-primary md:text-3xl">{section.title}</h2>}
          <ul className={`mt-6 grid ${COLONNES[colonnes]} gap-x-8 gap-y-3`}>
            {items.map((item, index) => (
              <li key={`${section.id}-${index}`} className="flex gap-3 border-b border-border-light py-3 text-text-secondary">
                <span className="material-symbols-outlined text-brand-red" aria-hidden="true">check_circle</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    );
  }

  const href = lienValide(section.href);
  return (
    <section className="bg-brand-blue-dark px-4 py-12 text-white md:px-8 md:py-16">
      <div className={`mx-auto flex ${largeur} flex-col items-start justify-between gap-6 md:flex-row md:items-center`}>
        <div>
          {section.title && <h2 className="font-heading text-2xl font-bold md:text-3xl">{section.title}</h2>}
          <p className="mt-3 max-w-2xl whitespace-pre-line leading-7 text-white/75">{section.text}</p>
        </div>
        {href && section.buttonLabel.trim() && (
          href.startsWith("/") ? (
            <Link to={href} className="inline-flex shrink-0 items-center gap-2 rounded-template bg-brand-red px-5 py-3 font-semibold text-white transition-colors hover:bg-brand-red-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              {section.buttonLabel}
              <span className="material-symbols-outlined text-lg" aria-hidden="true">arrow_forward</span>
            </Link>
          ) : (
            <a href={href} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center gap-2 rounded-template bg-brand-red px-5 py-3 font-semibold text-white transition-colors hover:bg-brand-red-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              {section.buttonLabel}
              <span className="material-symbols-outlined text-lg" aria-hidden="true">arrow_forward</span>
            </a>
          )
        )}
      </div>
    </section>
  );
}

export default function ServicePageSections({
  sections,
  layout,
}: {
  sections: ServicePageSection[] | undefined;
  layout: ServicePageLayout | undefined;
}) {
  const visibleSections = Array.isArray(sections)
    ? sections.filter(estSection).filter((section) => section.visible !== false)
    : [];

  return (
    <>
      {visibleSections.map((section) => (
        <SectionService key={section.id} section={section} layout={layout} />
      ))}
    </>
  );
}
