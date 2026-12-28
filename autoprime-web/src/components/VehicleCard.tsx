import { Link } from "react-router-dom"
import { type Vehicule } from "@/types/vehicule"
import { useSiteLayout } from "@/hooks/useSiteLayout"
import { repliImage } from "@/utils/image"
import { useAfficherPrixVehicules } from "@/config/affichagePrix"

// Props du composant
interface VehicleCardProps {
  vehicule: Vehicule  // Le véhicule à afficher
  onVoirDetails: (vehicule: Vehicule) => void  // Fonction appelée au clic sur DÉTAILS
}

interface CarteProps extends VehicleCardProps {
  afficherPrix: boolean
}

// Couleur du badge de statut (compositions Signature et Catalogue)
const couleurStatut = (statut: string) => {
  switch (statut) {
    case "Disponible":
      return "bg-green-500"
    case "Réservé":
      return "bg-orange-500"
    case "Vendu":
      return "bg-red-500"
    case "Nouveau":
      return "bg-brand-red"
    default:
      return "bg-gray-500"
  }
}

/**
 * Carte d'un véhicule.
 *
 * La composition choisie dans l'administration change aussi la carte :
 * une carte showroom arrondie (Signature), une fiche horizontale à filets
 * (Atelier) ou une fiche d'inventaire dense (Catalogue). Toutes les pages
 * qui affichent des véhicules en profitent automatiquement.
 */
export default function VehicleCard({ vehicule, onVoirDetails }: VehicleCardProps) {
  const layout = useSiteLayout()
  const afficherPrix = useAfficherPrixVehicules()
  const props: CarteProps = { vehicule, onVoirDetails, afficherPrix }

  if (layout === "atelier") return <CarteAtelier {...props} />
  if (layout === "catalogue") return <CarteCatalogue {...props} />

  return (
    <div className="vehicle-card vehicle-card--signature group bg-white rounded-2xl shadow-card hover:shadow-premium transition-all duration-300 overflow-hidden border border-border-light hover:-translate-y-1.5">
      <div className="vehicle-card-media relative overflow-hidden card-shine">
        <img
          src={vehicule.image}
          alt={`${vehicule.marque} ${vehicule.model}`}
          className="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
          onError={repliImage}
        />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/40 to-transparent" aria-hidden="true" />
        <span className={`absolute top-3 right-3 ${couleurStatut(vehicule.statut)} text-white text-xs font-semibold pl-2.5 pr-3 py-1 rounded-full shadow-md inline-flex items-center gap-1.5`}>
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse-dot" aria-hidden="true" />
          {vehicule.statut}
        </span>
      </div>

      <div className="vehicle-card-content p-5">
        <p className="vehicle-card-brand text-brand-blue text-xs font-bold uppercase tracking-widest mb-1">{vehicule.marque}</p>
        <h3 className="vehicle-card-title text-text-primary text-lg font-bold mb-2 group-hover:text-brand-red transition-colors">{vehicule.model}</h3>

        <div className="vehicle-card-meta flex items-center text-text-muted text-sm mb-3">
          <span className="vehicle-card-meta-item inline-flex items-center">
            <span className="material-symbols-outlined text-sm mr-1" aria-hidden="true">calendar_today</span>
            <span>{vehicule.annee}</span>
          </span>
          <span className="vehicle-card-divider mx-2" aria-hidden="true">•</span>
          <span className="vehicle-card-meta-item inline-flex items-center">
            <span className="material-symbols-outlined text-sm mr-1" aria-hidden="true">location_on</span>
            <span>{vehicule.localisation}</span>
          </span>
        </div>

        {vehicule.service === "Location" ? (
          <div className="vehicle-card-meta vehicle-card-specs flex items-center text-text-muted text-sm mb-4">
            <span className="vehicle-card-meta-item inline-flex items-center">
              <span className="material-symbols-outlined text-sm mr-1" aria-hidden="true">event_seat</span>
              <span>{vehicule.places}</span>
            </span>
            <span className="vehicle-card-divider mx-2" aria-hidden="true">•</span>
            <span className="vehicle-card-meta-item inline-flex items-center">
              <span className="material-symbols-outlined text-sm mr-1" aria-hidden="true">ac_unit</span>
              <span>Clim. : {vehicule.climatisation}</span>
            </span>
          </div>
        ) : (
          <div className="vehicle-card-meta vehicle-card-specs flex items-center text-text-muted text-sm mb-4">
            <span className="vehicle-card-meta-item inline-flex items-center">
              <span className="material-symbols-outlined text-sm mr-1" aria-hidden="true">speed</span>
              <span>{vehicule.km}</span>
            </span>
            <span className="vehicle-card-divider mx-2" aria-hidden="true">•</span>
            <span className="vehicle-card-meta-item inline-flex items-center">
              <span className="material-symbols-outlined text-sm mr-1" aria-hidden="true">local_gas_station</span>
              <span>{vehicule.carburant}</span>
            </span>
          </div>
        )}

        <div className="vehicle-card-actions flex items-center justify-between gap-3 border-t border-border-light pt-4">
          {afficherPrix && (
            <div className="vehicle-card-price">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                {vehicule.service === "Location" ? "Tarif journalier" : "Prix"}
              </p>
              <p className="text-brand-red font-extrabold text-lg leading-tight">{vehicule.prix}</p>
            </div>
          )}
          <div className="flex items-center gap-2">
            <button onClick={() => onVoirDetails(vehicule)} className="btn-premium text-white text-sm font-bold py-2.5 px-5 rounded-full">
              DÉTAILS
            </button>
            <Link
              to={`/vehicule/${vehicule.id}`}
              aria-label="Fiche complète en page entière"
              className="w-9 h-9 rounded-full border border-border-standard flex items-center justify-center text-text-muted hover:text-white hover:bg-brand-red hover:border-brand-red transition-colors"
            >
              <span className="material-symbols-outlined text-lg">arrow_forward</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

/** Composition « Atelier » — fiche d'inventaire ample, une voiture par rangée. */
function CarteAtelier({ vehicule, onVoirDetails, afficherPrix }: CarteProps) {
  const encre = "text-[color:var(--at-ink,#171a1c)]"
  const regle = "border-[color:var(--at-line,rgba(23,26,28,.2))]"

  const caracteristiques: [string, string][] =
    vehicule.service === "Location"
      ? [
          ["Places", vehicule.places],
          ["Climatisation", vehicule.climatisation],
          ["Transmission", vehicule.transmission],
          ["Ville", vehicule.localisation],
        ]
      : [
          ["Année", String(vehicule.annee)],
          ["Kilométrage", vehicule.km],
          ["Carburant", vehicule.carburant],
          ["Ville", vehicule.localisation],
        ]

  return (
    <article className={`vehicle-card vehicle-card--atelier flex h-full flex-col overflow-hidden rounded-template border ${regle} border-t-2 border-t-[color:var(--at-ink,#171a1c)] bg-[color:var(--at-paper,#ece7dd)] ${encre}`}>
      <figure className={`vehicle-card-media relative aspect-[16/10] min-w-0 bg-white ${regle}`}>
          <Link
            to={`/vehicule/${vehicule.id}`}
            aria-label={`Ouvrir la fiche complète du ${vehicule.marque} ${vehicule.model}`}
            className="absolute inset-0 block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[color:var(--at-ink,#171a1c)]"
          >
            <img
              src={vehicule.image}
              alt={`${vehicule.marque} ${vehicule.model}`}
              className="h-full w-full object-contain p-2 transition-opacity hover:opacity-90 sm:p-4"
              loading="lazy"
              onError={repliImage}
            />
          </Link>
          <span className="absolute left-4 top-4 rounded-template bg-[color:var(--at-ink,#171a1c)] px-3 py-1.5 text-xs font-semibold text-white">
            {vehicule.statut}
          </span>
      </figure>

      <div className="vehicle-card-content flex min-w-0 flex-1 flex-col justify-between p-5 sm:p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] opacity-80">
              {vehicule.marque} <span aria-hidden="true">/</span> {vehicule.type}
            </p>
            <h3 className="mt-2 font-heading text-3xl leading-tight tracking-[-0.01em] sm:text-4xl">
              {vehicule.marque} {vehicule.model}
            </h3>
            <p className="vehicle-card-description mt-4 max-w-2xl text-base leading-7 opacity-75">{vehicule.description}</p>

            <dl className={`vehicle-card-specs mt-6 grid grid-cols-1 gap-x-8 gap-y-3 border-y ${regle} py-4 text-sm sm:grid-cols-2 sm:text-base`}>
              {caracteristiques.map(([libelle, valeur]) => (
                <div key={libelle} className="flex min-w-0 items-baseline justify-between gap-3">
                  <dt className="shrink-0 opacity-70">{libelle}</dt>
                  <dd className="min-w-0 text-right font-semibold tabular-nums">{valeur}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className={`vehicle-card-actions mt-6 flex flex-wrap items-end justify-between gap-4 border-t ${regle} pt-5`}>
            {afficherPrix && (
              <div className="vehicle-card-price">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] opacity-70">
                  {vehicule.service === "Location" ? "Tarif journalier" : "Prix"}
                </p>
                <p className="mt-1 font-heading text-2xl leading-tight tabular-nums sm:text-3xl">{vehicule.prix}</p>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onVoirDetails(vehicule)}
                className={`min-h-11 rounded-template border ${regle} px-4 py-2 text-sm font-semibold transition-colors hover:border-brand-red focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--at-ink,#171a1c)]`}
              >
                Aperçu rapide
              </button>
              <Link
                to={`/vehicule/${vehicule.id}`}
                className="inline-flex min-h-11 items-center rounded-template bg-[color:var(--at-ink,#171a1c)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-red focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--at-ink,#171a1c)]"
              >
                Fiche complète
              </Link>
            </div>
          </div>
      </div>
    </article>
  )
}

/** Composition « Catalogue » — fiche d'inventaire dense, chiffres alignés. */
function CarteCatalogue({ vehicule, onVoirDetails, afficherPrix }: CarteProps) {
  const lignes: [string, string][] =
    vehicule.service === "Location"
      ? [
          ["Places", vehicule.places],
          ["Climatisation", vehicule.climatisation],
          ["Boîte", vehicule.transmission],
          ["Agence", vehicule.localisation],
        ]
      : [
          ["Année", String(vehicule.annee)],
          ["Kilométrage", vehicule.km],
          ["Carburant", vehicule.carburant],
          ["Agence", vehicule.localisation],
        ]

  return (
    <article className="vehicle-card vehicle-card--catalogue group flex h-full flex-col rounded-template border border-black/10 bg-white transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-brand-red/50 hover:shadow-[0_18px_40px_-30px_rgba(15,23,42,0.45)]">
      <div className="vehicle-card-media catalogue-card-media relative overflow-hidden">
        <img
          src={vehicule.image}
          alt={`${vehicule.marque} ${vehicule.model}`}
          className="h-44 w-full object-cover transition-transform duration-700 will-change-transform group-hover:scale-[1.05]"
          loading="lazy"
          onError={repliImage}
        />
        <span className={`catalogue-card-status absolute left-0 top-0 ${couleurStatut(vehicule.statut)} px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-white`}>
          {vehicule.statut}
        </span>
        <span className="catalogue-card-service absolute right-0 top-0 bg-white/90 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-text-primary">
          {vehicule.service}
        </span>
      </div>

      <div className="vehicle-card-content flex flex-1 flex-col p-4">
        <p className="vehicle-card-brand text-[11px] font-bold uppercase tracking-[0.16em] text-brand-red">{vehicule.marque}</p>
        <h3 className="vehicle-card-title mt-1 text-xl font-bold leading-tight text-text-primary transition-colors duration-200 group-hover:text-brand-red">{vehicule.model}</h3>

        <dl className="vehicle-card-specs mt-3 divide-y divide-black/5 border-y border-black/10 text-[13px]">
          {lignes.map(([libelle, valeur]) => (
            <div key={libelle} className="flex items-center justify-between py-1.5">
              <dt className="text-text-muted">{libelle}</dt>
              <dd className="font-semibold tabular-nums text-text-primary">{valeur}</dd>
            </div>
          ))}
        </dl>

        <div className="vehicle-card-actions mt-auto flex items-end justify-between gap-3 pt-4">
          {afficherPrix && (
            <div className="vehicle-card-price">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-text-muted">
                {vehicule.service === "Location" ? "Tarif / jour" : "Prix TTC"}
              </p>
              <p className="text-2xl font-bold tabular-nums text-text-primary">{vehicule.prix}</p>
            </div>
          )}
          <div className="flex items-center gap-2">
            <button
              onClick={() => onVoirDetails(vehicule)}
              aria-label="Aperçu rapide"
              title="Aperçu rapide"
              className="rounded-template border border-black/15 px-2.5 py-2.5 text-text-muted hover:text-brand-red hover:border-brand-red/60 transition-colors"
            >
              <span className="material-symbols-outlined text-lg align-middle">visibility</span>
            </button>
            <Link
              to={`/vehicule/${vehicule.id}`}
              className="rounded-template bg-brand-red px-4 py-2.5 text-[12px] font-bold uppercase tracking-wide text-white hover:bg-brand-red-dark transition-colors inline-block"
            >
              Voir la fiche
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
