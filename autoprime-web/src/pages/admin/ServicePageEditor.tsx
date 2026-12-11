import { useEffect, useRef } from "react";
import type { ServicePageLayout, ServicePageSection } from "@/types/admin";
import MediaFilePicker from "@/pages/admin/MediaFilePicker";

const inputCls = "w-full rounded-lg border border-border-standard bg-white px-3 py-2 text-sm text-text-primary focus:border-brand-red focus:outline-none focus:ring-2 focus:ring-brand-red/30";

function nouvelId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function nouveauBloc(type: ServicePageSection["type"]): ServicePageSection {
  const id = nouvelId();
  if (type === "text") return { id, type, title: "", text: "", alignment: "left" };
  if (type === "image") return { id, type, title: "", text: "", imageUrl: "", imageAlt: "", imagePosition: "left" };
  if (type === "video") return { id, type, title: "", text: "", videoUrl: "" };
  if (type === "list") return { id, type, title: "", items: [], columns: 2 };
  return { id, type, title: "", text: "", buttonLabel: "Nous contacter", href: "/contact" };
}

const nomsBlocs: Record<ServicePageSection["type"], string> = {
  text: "Texte",
  image: "Image et texte",
  video: "Vidéo et texte",
  list: "Liste d’avantages",
  cta: "Appel à l’action",
};

export default function ServicePageEditor({
  sections,
  layout,
  detailPosition,
  pageActive,
  description = "Compose la page de ce service avec du texte, des images, des vidéos, des listes et des appels à l’action. Les sections peuvent être réordonnées.",
  messagePageInactive = "La page est désactivée. Active « Créer une page dédiée » pour la rendre visible aux visiteurs.",
  afficherPositionDetail = true,
  onSectionsChange,
  onLayoutChange,
  onDetailPositionChange,
}: {
  sections: ServicePageSection[];
  layout: ServicePageLayout;
  detailPosition: "before" | "after";
  pageActive: boolean;
  description?: string;
  messagePageInactive?: string;
  afficherPositionDetail?: boolean;
  onSectionsChange: (sections: ServicePageSection[]) => void;
  onLayoutChange: (layout: ServicePageLayout) => void;
  onDetailPositionChange: (position: "before" | "after") => void;
}) {
  const sectionsCourantes = useRef(sections);
  useEffect(() => {
    sectionsCourantes.current = sections;
  }, [sections]);

  function modifier(index: number, patch: Partial<ServicePageSection>) {
    onSectionsChange(sections.map((section, i) => i === index ? { ...section, ...patch } as ServicePageSection : section));
  }

  function deplacer(index: number, delta: number) {
    const destination = index + delta;
    if (destination < 0 || destination >= sections.length) return;
    const suivante = [...sections];
    [suivante[index], suivante[destination]] = [suivante[destination], suivante[index]];
    onSectionsChange(suivante);
  }

  function ajouter(type: ServicePageSection["type"]) {
    onSectionsChange([...sections, nouveauBloc(type)]);
  }

  function supprimer(index: number) {
    onSectionsChange(sections.filter((_, i) => i !== index));
  }

  return (
    <section className="space-y-4 border-t border-border-light pt-5">
      <div>
        <h3 className="font-heading text-lg font-bold text-text-primary">Contenu et agencement de la page</h3>
        <p className="mt-1 text-sm leading-6 text-text-secondary">{description}</p>
      </div>

      {!pageActive && (
        <p className="border-l-4 border-brand-red bg-brand-light px-4 py-3 text-sm text-text-secondary">
          {messagePageInactive}
        </p>
      )}

      <div className={`grid gap-4 ${afficherPositionDetail ? "sm:grid-cols-2" : "sm:grid-cols-1"}`}>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-text-primary">Largeur du contenu</span>
          <select className={inputCls} value={layout} onChange={(event) => onLayoutChange(event.target.value as ServicePageLayout)}>
            <option value="narrow">Lecture étroite</option>
            <option value="standard">Classique</option>
            <option value="wide">Grand format</option>
          </select>
        </label>
        {afficherPositionDetail && (
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-text-primary">Présentation détaillée</span>
            <select className={inputCls} value={detailPosition} onChange={(event) => onDetailPositionChange(event.target.value as "before" | "after")}>
              <option value="before">Avant les sections</option>
              <option value="after">Après les sections</option>
            </select>
          </label>
        )}
      </div>

      <div className="flex flex-wrap gap-2" aria-label="Ajouter une section">
        {(Object.keys(nomsBlocs) as ServicePageSection["type"][]).map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => ajouter(type)}
            className="inline-flex items-center gap-1.5 rounded-template border border-border-standard bg-white px-3 py-2 text-sm font-semibold text-text-primary transition-colors hover:border-brand-red hover:text-brand-red focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">add</span>
            {nomsBlocs[type]}
          </button>
        ))}
      </div>

      {sections.length === 0 ? (
        <div className="border border-dashed border-border-standard px-4 py-6 text-center">
          <p className="font-semibold text-text-primary">Aucune section personnalisée</p>
          <p className="mt-1 text-sm text-text-muted">Ajoute un bloc pour compléter la présentation détaillée du service.</p>
        </div>
      ) : (
        <ol className="space-y-3">
          {sections.map((section, index) => (
            <li key={section.id} className={`border ${section.visible === false ? "border-border-light bg-brand-surface" : "border-border-standard bg-white"}`}>
              <div className="flex items-center justify-between gap-3 border-b border-border-light px-3 py-2.5">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="material-symbols-outlined text-brand-red" aria-hidden="true">
                    {section.type === "image" ? "image" : section.type === "video" ? "movie" : section.type === "list" ? "format_list_bulleted" : section.type === "cta" ? "ads_click" : "notes"}
                  </span>
                  <p className="truncate text-sm font-semibold text-text-primary">
                    {index + 1}. {section.title || nomsBlocs[section.type]}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button type="button" onClick={() => deplacer(index, -1)} disabled={index === 0} className="flex h-8 w-8 items-center justify-center rounded text-text-secondary hover:bg-brand-light disabled:opacity-30" aria-label={`Monter ${nomsBlocs[section.type]}`}>
                    <span className="material-symbols-outlined text-lg" aria-hidden="true">arrow_upward</span>
                  </button>
                  <button type="button" onClick={() => deplacer(index, 1)} disabled={index === sections.length - 1} className="flex h-8 w-8 items-center justify-center rounded text-text-secondary hover:bg-brand-light disabled:opacity-30" aria-label={`Descendre ${nomsBlocs[section.type]}`}>
                    <span className="material-symbols-outlined text-lg" aria-hidden="true">arrow_downward</span>
                  </button>
                  <label className="flex h-8 items-center gap-1 px-1 text-xs text-text-secondary">
                    <input type="checkbox" checked={section.visible !== false} onChange={(event) => modifier(index, { visible: event.target.checked })} className="accent-[#C41E3A]" />
                    Afficher
                  </label>
                  <button type="button" onClick={() => supprimer(index)} className="flex h-8 w-8 items-center justify-center rounded text-brand-red hover:bg-brand-red/10" aria-label={`Supprimer ${nomsBlocs[section.type]}`}>
                    <span className="material-symbols-outlined text-lg" aria-hidden="true">delete</span>
                  </button>
                </div>
              </div>

                <div className="grid gap-3 p-3 sm:grid-cols-2">
                <label className="block sm:col-span-2">
                  <span className="mb-1 block text-sm font-medium text-text-primary">Titre de la section</span>
                  <input className={inputCls} value={section.title} onChange={(event) => modifier(index, { title: event.target.value })} />
                </label>

                {section.type === "text" && (
                  <>
                    <label className="block sm:col-span-2">
                      <span className="mb-1 block text-sm font-medium text-text-primary">Texte</span>
                      <textarea rows={4} className={inputCls} value={section.text} onChange={(event) => modifier(index, { text: event.target.value })} />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-sm font-medium text-text-primary">Alignement</span>
                      <select className={inputCls} value={section.alignment} onChange={(event) => modifier(index, { alignment: event.target.value as "left" | "center" })}>
                        <option value="left">À gauche</option>
                        <option value="center">Centré</option>
                      </select>
                    </label>
                  </>
                )}

                {section.type === "image" && (
                  <>
                    <label className="block sm:col-span-2">
                      <span className="mb-1 block text-sm font-medium text-text-primary">Adresse de l’image</span>
                      <input className={inputCls} value={section.imageUrl} onChange={(event) => modifier(index, { imageUrl: event.target.value })} placeholder="/api/site/media/mon-image.jpg" />
                    </label>
                    <div className="sm:col-span-2">
                      <MediaFilePicker type="image" onUploaded={(imageUrl) => {
                        onSectionsChange(sectionsCourantes.current.map((courante) => courante.id === section.id ? { ...courante, imageUrl } as ServicePageSection : courante));
                      }} />
                    </div>
                    <label className="block">
                      <span className="mb-1 block text-sm font-medium text-text-primary">Description de l’image</span>
                      <input className={inputCls} value={section.imageAlt} onChange={(event) => modifier(index, { imageAlt: event.target.value })} />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-sm font-medium text-text-primary">Image placée</span>
                      <select className={inputCls} value={section.imagePosition} onChange={(event) => modifier(index, { imagePosition: event.target.value as "left" | "right" })}>
                        <option value="left">À gauche</option>
                        <option value="right">À droite</option>
                      </select>
                    </label>
                    <label className="block sm:col-span-2">
                      <span className="mb-1 block text-sm font-medium text-text-primary">Texte</span>
                      <textarea rows={3} className={inputCls} value={section.text} onChange={(event) => modifier(index, { text: event.target.value })} />
                    </label>
                  </>
                )}

                {section.type === "video" && (
                  <>
                    <label className="block sm:col-span-2">
                      <span className="mb-1 block text-sm font-medium text-text-primary">Adresse de la vidéo</span>
                      <input className={inputCls} value={section.videoUrl} onChange={(event) => modifier(index, { videoUrl: event.target.value })} placeholder="/api/site/media/ma-video.mp4" />
                    </label>
                    <div className="sm:col-span-2">
                      <MediaFilePicker type="video" onUploaded={(videoUrl) => {
                        onSectionsChange(sectionsCourantes.current.map((courante) => courante.id === section.id ? { ...courante, videoUrl } as ServicePageSection : courante));
                      }} />
                    </div>
                    <label className="block sm:col-span-2">
                      <span className="mb-1 block text-sm font-medium text-text-primary">Texte de présentation</span>
                      <textarea rows={4} className={inputCls} value={section.text} onChange={(event) => modifier(index, { text: event.target.value })} placeholder="Présente cette vidéo et ce que le visiteur va découvrir." />
                    </label>
                    {section.videoUrl && (
                      <video controls preload="metadata" playsInline className="aspect-video w-full rounded-template bg-black sm:col-span-2">
                        <source src={section.videoUrl} />
                        Votre navigateur ne peut pas lire cette vidéo.
                      </video>
                    )}
                  </>
                )}

                {section.type === "list" && (
                  <>
                    <label className="block sm:col-span-2">
                      <span className="mb-1 block text-sm font-medium text-text-primary">Éléments (un par ligne)</span>
                      <textarea rows={4} className={inputCls} value={section.items.join("\n")} onChange={(event) => modifier(index, { items: event.target.value.split("\n") })} />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-sm font-medium text-text-primary">Colonnes</span>
                      <select className={inputCls} value={section.columns} onChange={(event) => modifier(index, { columns: Number(event.target.value) as 1 | 2 | 3 })}>
                        <option value={1}>1 colonne</option>
                        <option value={2}>2 colonnes</option>
                        <option value={3}>3 colonnes</option>
                      </select>
                    </label>
                  </>
                )}

                {section.type === "cta" && (
                  <>
                    <label className="block sm:col-span-2">
                      <span className="mb-1 block text-sm font-medium text-text-primary">Texte</span>
                      <textarea rows={3} className={inputCls} value={section.text} onChange={(event) => modifier(index, { text: event.target.value })} />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-sm font-medium text-text-primary">Texte du bouton</span>
                      <input className={inputCls} value={section.buttonLabel} onChange={(event) => modifier(index, { buttonLabel: event.target.value })} />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-sm font-medium text-text-primary">Lien (chemin interne ou HTTPS)</span>
                      <input className={inputCls} value={section.href} onChange={(event) => modifier(index, { href: event.target.value })} placeholder="/contact" />
                    </label>
                  </>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
