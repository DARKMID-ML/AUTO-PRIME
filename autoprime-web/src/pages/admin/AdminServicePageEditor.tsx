import { useState, type FormEvent } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { useAdminServices } from "@/config/contenu"
import { enregistrerParametreSite } from "@/config/parametresSite"
import { cheminPageService } from "@/config/servicePages"
import ServicePageEditor from "@/pages/admin/ServicePageEditor"
import type { ServiceItem } from "@/types/admin"

const CLE_SERVICES = "admin:services"

export default function AdminServicePageEditor() {
  const { serviceId } = useParams()
  const services = useAdminServices()
  const id = Number(serviceId)
  const service = Number.isSafeInteger(id) ? services.find((item) => item.id === id) : undefined

  if (!service) {
    return (
      <section className="mx-auto max-w-3xl border border-border-light bg-white p-6 sm:p-8">
        <h1 className="font-heading text-2xl font-bold text-text-primary">Service introuvable</h1>
        <p className="mt-2 text-sm text-text-secondary">Ce service a peut-être été supprimé. Retourne aux pages du site pour choisir un service existant.</p>
        <Link to="/admin/site?vue=pages" className="mt-5 inline-flex items-center gap-2 font-semibold text-brand-red hover:underline">
          <span className="material-symbols-outlined text-lg" aria-hidden="true">arrow_back</span>
          Retour aux pages du site
        </Link>
      </section>
    )
  }

  return <EditeurPageService key={service.id} service={service} services={services} />
}

function EditeurPageService({ service, services }: { service: ServiceItem; services: ServiceItem[] }) {
  const navigate = useNavigate()
  const [brouillon, setBrouillon] = useState<ServiceItem>(() => ({
    ...service,
    descriptionDetaillee: service.descriptionDetaillee ?? "",
    pageLayout: service.pageLayout ?? "standard",
    pageSections: service.pageSections ?? [],
    detailPosition: service.detailPosition ?? "before",
  }))
  const [erreur, setErreur] = useState("")
  const [enregistrement, setEnregistrement] = useState(false)

  async function enregistrer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const serviceMisAJour: ServiceItem = {
      ...service,
      descriptionDetaillee: brouillon.descriptionDetaillee,
      pageLayout: brouillon.pageLayout,
      pageSections: brouillon.pageSections,
      detailPosition: brouillon.detailPosition,
    }
    const suivants = services.map((item) => item.id === service.id ? serviceMisAJour : item)
    setEnregistrement(true)
    setErreur("")

    try {
      window.localStorage.setItem(CLE_SERVICES, JSON.stringify(suivants))
      window.dispatchEvent(new CustomEvent("autoprime:services-updated", { detail: suivants }))
      const confirme = await enregistrerParametreSite("services", suivants.length > 0 ? suivants : null)
      if (!confirme) {
        setErreur("Le contenu est gardé sur cet appareil, mais le serveur n’a pas confirmé la sauvegarde. Vérifie la connexion et réessaie.")
        return
      }
      navigate("/admin/site?vue=pages")
    } catch {
      setErreur("La sauvegarde a échoué. Vérifie que le stockage et le serveur sont disponibles, puis réessaie.")
    } finally {
      setEnregistrement(false)
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link to="/admin/site?vue=pages" className="inline-flex items-center gap-2 text-sm font-semibold text-text-secondary hover:text-brand-red focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red">
        <span className="material-symbols-outlined text-lg" aria-hidden="true">arrow_back</span>
        Pages du site
      </Link>

      <header className="border-b border-border-light pb-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-brand-red">Page de service</p>
            <h1 className="mt-1 font-heading text-2xl font-extrabold text-text-primary md:text-3xl">{service.titre}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
              Modifie le contenu de cette page sans changer les informations principales du service.
            </p>
          </div>
          {service.creerPage !== false && (
            <Link to={cheminPageService(service.id)} target="_blank" rel="noreferrer" className="inline-flex w-fit items-center gap-2 rounded-template border border-border-standard bg-white px-4 py-2.5 text-sm font-semibold text-text-primary hover:bg-brand-light">
              <span className="material-symbols-outlined text-lg" aria-hidden="true">open_in_new</span>
              Voir la page
            </Link>
          )}
        </div>
      </header>

      {service.creerPage === false && (
        <p className="border-l-4 border-amber-500 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          La page est désactivée pour les visiteurs. Tu peux modifier son contenu ici et l’activer depuis l’onglet Services.
        </p>
      )}

      <form onSubmit={enregistrer} className="space-y-6">
        <section className="space-y-3 border border-border-light bg-white p-4 sm:p-6">
          <div>
            <h2 className="font-heading text-lg font-bold text-text-primary">Introduction détaillée</h2>
            <p className="mt-1 text-sm text-text-secondary">Présente les prestations et les informations utiles aux visiteurs.</p>
          </div>
          <textarea
            rows={5}
            className="w-full rounded-lg border border-border-standard bg-white px-3 py-2.5 text-sm leading-6 text-text-primary focus:border-brand-red focus:outline-none focus:ring-2 focus:ring-brand-red/30"
            value={brouillon.descriptionDetaillee ?? ""}
            onChange={(event) => setBrouillon({ ...brouillon, descriptionDetaillee: event.target.value })}
            placeholder="Décris les prestations et les informations utiles aux visiteurs."
          />
        </section>

        <section className="border border-border-light bg-white p-4 sm:p-6">
          <ServicePageEditor
            sections={brouillon.pageSections ?? []}
            layout={brouillon.pageLayout ?? "standard"}
            detailPosition={brouillon.detailPosition ?? "before"}
            pageActive={service.creerPage !== false}
            onSectionsChange={(pageSections) => setBrouillon((courant) => courant ? { ...courant, pageSections } : courant)}
            onLayoutChange={(pageLayout) => setBrouillon((courant) => courant ? { ...courant, pageLayout } : courant)}
            onDetailPositionChange={(detailPosition) => setBrouillon((courant) => courant ? { ...courant, detailPosition } : courant)}
          />
        </section>

        {erreur && <p role="alert" className="border-l-4 border-brand-red bg-red-50 px-4 py-3 text-sm font-medium text-red-800">{erreur}</p>}

        <footer className="sticky bottom-0 flex flex-col-reverse gap-3 border-t border-border-light bg-brand-light/95 py-4 backdrop-blur sm:flex-row sm:justify-end">
          <Link to="/admin/site?vue=pages" className="rounded-template border border-border-standard bg-white px-5 py-2.5 text-center text-sm font-semibold text-text-secondary hover:bg-brand-light">
            Annuler
          </Link>
          <button type="submit" disabled={enregistrement} className="rounded-template bg-brand-red px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-red-dark disabled:cursor-wait disabled:opacity-70">
            {enregistrement ? "Enregistrement…" : "Enregistrer la page"}
          </button>
        </footer>
      </form>
    </div>
  )
}
