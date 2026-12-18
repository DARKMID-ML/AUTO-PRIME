/**
 * Navigation principale du site, partagée par les trois compositions.
 *
 * Chaque composition (Signature, Éditorial, Catalogue) habille ces liens
 * différemment : pilule flottante, manchette de journal ou barre utilitaire.
 * Les liens des pages désactivées pour le client sont retirés du menu.
 */
import { usePages, type ClePage } from "@/config/pages";
import { usePagesPersonnalisees } from "@/config/pagesPersonnalisees";
import { useAdminServices } from "@/config/contenu";

export interface LienNavigation {
  name: string;
  to: string;
  /** Page à activer pour afficher le lien (absent = toujours affiché). */
  page?: ClePage;
  /** Pages de service regroupées sous le lien Services. */
  sousLiens?: LienNavigation[];
}

export const LIENS_NAVIGATION: LienNavigation[] = [
  { name: "Accueil", to: "/" },
  { name: "Vente", to: "/vente", page: "vente" },
  { name: "Location", to: "/location", page: "location" },
  { name: "Transit", to: "/transit", page: "transit" },
  { name: "Services", to: "/services", page: "services" },
  { name: "Contact", to: "/contact" },
];

/** Liens visibles pour le client courant (réactif). */
export function useNavLinks(): LienNavigation[] {
  const pages = usePages();
  const servicesData = useAdminServices();
  const pagesServices = servicesData
    .filter((service) => service.creerPage !== false && service.titre.trim().length > 0)
    .map((service) => ({ name: service.titre, to: `/services/${service.id}` }));
  const pagesLibres = usePagesPersonnalisees()
    .filter((page) => page.publiee && page.afficherDansMenu)
    .map((page) => ({ name: page.titre, to: `/page/${page.slug}` }));
  const liens = LIENS_NAVIGATION.filter((lien) => !lien.page || pages[lien.page]);
  const lienServices = liens.find((lien) => lien.to === "/services") ?? { name: "Services", to: "/services" };
  const navigation = liens.filter((lien) => lien.to !== "/services");
  const liensServices = pagesServices.length > 0 ? [{ ...lienServices, sousLiens: pagesServices }] :
    liens.some((lien) => lien.to === "/services") ? [lienServices] : [];
  const indexContact = navigation.findIndex((lien) => lien.to === "/contact");
  const indexInsertion = indexContact < 0 ? navigation.length : indexContact;
  return [
    ...navigation.slice(0, indexInsertion),
    ...liensServices,
    ...pagesLibres,
    ...navigation.slice(indexInsertion),
  ];
}

/** Bouton d'action affiché à droite de la barre de navigation. */
export const NAV_CTA: LienNavigation = { name: "Essai gratuit", to: "/contact" };
