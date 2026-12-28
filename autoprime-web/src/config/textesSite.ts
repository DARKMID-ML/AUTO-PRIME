import { useSyncExternalStore } from "react";
import { chargerParametresSite, enregistrerParametreSite, parametreSitePresent } from "@/config/parametresSite";

export const TEXTES_SITE_PAR_DEFAUT = {
  "signature.hero.titre": "Votre projet automobile, bien accompagné.",
  "signature.hero.titreMobile": "Votre prochain véhicule, en toute confiance.",
  "signature.hero.description": "Vente, location ou importation : comparez les possibilités, précisez vos critères et échangez avec notre équipe avant de choisir.",
  "signature.hero.services": "Découvrir nos services",
  "signature.hero.catalogue": "Explorer nos véhicules",
  "signature.expertise.kicker": "Notre expertise",
  "signature.expertise.titre": "Un accompagnement pour chaque projet auto",
  "signature.expertise.description": "Achat, vente, location ou importation : repérez les solutions qui correspondent à votre besoin.",
  "signature.expertise.lien": "En savoir plus",
  "signature.vedettes.kicker": "Catalogue",
  "signature.vedettes.titre": "Les véhicules du moment",
  "signature.vedettes.description": "Parcourez les véhicules actuellement publiés à la vente ou à la location, puis consultez chaque fiche pour comparer les informations disponibles.",
  "signature.vedettes.tous": "Tous",
  "signature.vedettes.vente": "Vente",
  "signature.vedettes.location": "Location",
  "signature.vedettes.venteLien": "Voir tous les véhicules à vendre",
  "signature.vedettes.locationLien": "Voir les véhicules en location",
  "signature.engagements.kicker": "Nos engagements",
  "signature.engagements.titre": "Un accompagnement qui fait la différence",
  "signature.engagements.description": "Depuis {anciennete}, nous mettons notre connaissance du secteur au service de votre projet automobile.",
  "signature.temoignages.kicker": "Ils nous font confiance",
  "signature.temoignages.titre": "Leurs retours d’expérience",
  "signature.temoignages.description": "Découvrez les retours partagés par les clients qui ont fait appel à AutoPrime.",
  "signature.temoignages.verifie": "Témoignage client",
  "signature.cta.titre": "Parlons de votre projet automobile.",
  "signature.cta.description": "Vous hésitez entre achat, location ou importation ? Décrivez votre besoin : nous vous aiderons à identifier la prochaine étape.",
  "signature.cta.contact": "Contacter un expert",
  "signature.cta.catalogue": "Voir le catalogue",

  "atelier.hero.kicker": "Concession & atelier",
  "atelier.hero.titre": "Bien choisir. Avancer en confiance.",
  "atelier.hero.titreMobile": "Un projet auto ? Avançons ensemble.",
  "atelier.hero.description": "Vente, location ou importation : comparez les options et échangez avec notre équipe avant de prendre votre décision.",
  "atelier.hero.descriptionMobile": "Parlons de vos critères et des solutions disponibles pour votre projet.",
  "atelier.hero.catalogue": "Voir le catalogue",
  "atelier.hero.rendezVous": "Prendre rendez-vous",
  "atelier.hero.legende": "Concession AutoPrime",
  "atelier.hero.activites": "Vente · Location · Transit",
  "atelier.hero.promesse": "Clarifions votre besoin et la prochaine étape de votre projet.",
  "atelier.stats.experience": "Expérience",
  "atelier.stats.vehicules": "Véhicules",
  "atelier.stats.ville": "Ville",
  "atelier.services.kicker": "Nos établis",
  "atelier.services.titre": "Ce qu'on sait faire",
  "atelier.services.lien": "Tous les services",
  "atelier.services.plus": "En savoir plus",
  "atelier.parc.kicker": "Parc disponible",
  "atelier.parc.titre": "Sur le parc",
  "atelier.parc.vide": "Aucun véhicule dans cette catégorie pour le moment.",
  "atelier.parc.tarifLocation": "Tarif journalier",
  "atelier.parc.prix": "Prix affiché",
  "atelier.parc.fiche": "Voir la fiche",
  "atelier.parc.venteLien": "Tous les véhicules à vendre",
  "atelier.parc.locationLien": "La flotte de location",
  "atelier.methode.kicker": "La méthode atelier",
  "atelier.methode.titre": "Du premier échange à la prochaine étape",
  "atelier.methode.description": "Nous clarifions votre besoin, présentons les options disponibles et vous indiquons comment avancer.",
  "atelier.temoignages.kicker": "Carnet de route",
  "atelier.temoignages.titre": "Ils sont repartis avec.",
  "atelier.temoignages.verifie": "Témoignage client",
  "atelier.cta.kicker": "Prochaine étape",
  "atelier.cta.titre": "Votre prochain pas commence par un échange.",
  "atelier.cta.description": "Parlez-nous du véhicule recherché, de votre budget ou de votre projet d’importation. Nous vous aiderons à faire le point sur les options.",
  "atelier.cta.contact": "Nous contacter",
  "atelier.cta.services": "Nos services",

  "catalogue.hero.titre": "Votre prochain véhicule commence par le bon choix.",
  "catalogue.hero.titreMobile": "Trouvez le véhicule qui vous correspond.",
  "catalogue.hero.description": "Parcourez les véhicules publiés par AutoPrime par service, marque ou modèle. Consultez les fiches et contactez-nous pour faire le point sur les informations disponibles.",
  "catalogue.hero.descriptionMobile": "Parcourez les offres et comparez les informations de chaque véhicule.",
  "catalogue.hero.typeTous": "Achat & location",
  "catalogue.hero.typeTousMobile": "Tous",
  "catalogue.hero.typeVente": "Achat",
  "catalogue.hero.typeLocation": "Location",
  "catalogue.hero.recherche": "Marque, modèle, année…",
  "catalogue.hero.rechercheMobile": "Marque ou modèle",
  "catalogue.hero.rechercher": "Rechercher",
  "catalogue.hero.louer": "Louer pour un week-end",
  "catalogue.hero.importer": "Importer un véhicule",
  "catalogue.hero.suivre": "Suivre ma demande",
  "catalogue.rayons.titre": "Nos rayons",
  "catalogue.rayons.lien": "Tous nos services",
  "catalogue.inventaire.titre": "Inventaire disponible",
  "catalogue.inventaire.lien": "Catalogue complet",
  "catalogue.inventaire.videTitre": "Aucun véhicule ne correspond à ces filtres.",
  "catalogue.inventaire.videDescription": "Élargissez la recherche ou dites-nous ce que vous cherchez : nous le trouvons pour vous.",
  "catalogue.inventaire.reinitialiser": "Réinitialiser les filtres",
  "catalogue.inventaire.demander": "Demander une recherche",
  "catalogue.temoignages.titre": "Ce qu’en disent nos clients",
  "catalogue.temoignages.stats": "{taux} de satisfaction sur {ventes} ventes",
  "catalogue.cta.description": "Vous recherchez un modèle précis ? Indiquez-nous vos critères et votre budget pour échanger sur les possibilités.",
  "catalogue.cta.demander": "Demander une recherche",

  "commun.chiffres.titre": "L'agence en chiffres",
  "commun.chiffres.experience": "années d'expérience",
  "commun.chiffres.vehicules": "véhicules au catalogue",
  "commun.chiffres.continents": "continents d'importation",
  "commun.chiffres.clients": "clients accompagnés",

  "transit.etape1.titre": "Demande de devis",
  "transit.etape1.description": "Indiquez le modèle ou le type de véhicule recherché, votre budget et vos critères prioritaires.",
  "transit.etape2.titre": "Étudions les options",
  "transit.etape2.description": "Nous échangeons sur les véhicules envisageables et les informations disponibles avant votre décision.",
  "transit.etape3.titre": "Budget et formalités",
  "transit.etape3.description": "Les éléments de coût et les démarches sont précisés pour vous aider à décider en connaissance de cause.",
  "transit.etape4.titre": "Organisation du transport",
  "transit.etape4.description": "Après accord sur le véhicule et les modalités, nous préparons son expédition vers le Mali.",
  "transit.etape5.titre": "Préparer la réception",
  "transit.etape5.description": "Nous faisons le point sur les étapes d’arrivée et convenons avec vous des modalités de remise.",
  "transit.avantage1.titre": "Clarté du devis",
  "transit.avantage1.description": "Les postes connus et les modalités sont expliqués avant validation pour vous permettre d’avancer sereinement.",
  "transit.avantage2.titre": "Suivi du dossier",
  "transit.avantage2.description": "Vous savez où en est votre demande et quelle est la prochaine étape à prévoir.",
  "transit.avantage3.titre": "Étapes expliquées",
  "transit.avantage3.description": "Le délai dépend du véhicule, du transport et des formalités ; les étapes sont précisées au fil du dossier.",
  "transit.devis.titre": "Parlons de votre projet d’importation",
  "transit.devis.description": "Décrivez le véhicule souhaité, votre budget et votre destination. L’équipe vous recontactera pour préciser les options et les prochaines étapes, sans engagement.",
  "transit.devis.confirmation": "Votre demande est bien envoyée. L’équipe AutoPrime reviendra vers vous pour préciser la suite.",
  "transit.devis.autre": "Envoyer une autre demande",
  "transit.visuel.kicker": "Importation automobile",
  "transit.visuel.legende": "Un projet clair, de la recherche à la réception.",
} as const;

export type CleTexteSite = keyof typeof TEXTES_SITE_PAR_DEFAUT;
export type TextesSite = Record<CleTexteSite, string>;

const ANCIENS_TEXTES_PAR_DEFAUT: Partial<Record<CleTexteSite, string>> = {
  "signature.hero.titre": "Votre partenaire automobile de confiance",
  "signature.hero.titreMobile": "Votre prochain véhicule.",
  "signature.hero.description": "Achat, vente, location et importation de véhicules — une expertise complète au service de votre projet.",
  "signature.expertise.titre": "Nos Domaines d'Expertise",
  "signature.expertise.description": "Découvrez notre expertise dans différents domaines de l'industrie automobile.",
  "signature.vedettes.titre": "Véhicules en Vedette",
  "signature.vedettes.description": "Une sélection de nos véhicules disponibles à la vente et à la location.",
  "signature.engagements.titre": "Pourquoi Nous Choisir",
  "signature.engagements.description": "Quatre raisons qui font la confiance de nos clients {anciennete}.",
  "signature.temoignages.titre": "Témoignages Clients",
  "signature.temoignages.description": "L'avis de nos clients est notre meilleure réputation.",
  "signature.temoignages.verifie": "Client vérifié",
  "signature.cta.titre": "Prêt à trouver votre prochain véhicule ?",
  "signature.cta.description": "Notre équipe est à votre écoute pour concrétiser votre projet — achat, location ou importation.",
  "atelier.hero.titre": "La mécanique du choix.",
  "atelier.hero.titreMobile": "Choisissez bien. Roulez serein.",
  "atelier.hero.description": "Des véhicules sélectionnés, un atelier qui les connaît, et un interlocuteur unique du premier essai à la livraison.",
  "atelier.hero.descriptionMobile": "Une sélection rigoureuse, un atelier maîtrisé, un seul interlocuteur.",
  "atelier.hero.promesse": "Un seul interlocuteur, du choix à la livraison.",
  "atelier.methode.titre": "On regarde sous le capot.",
  "atelier.methode.description": "Pas de mauvaise surprise : chaque véhicule est contrôlé, chaque dossier suivi, chaque promesse tenue.",
  "atelier.temoignages.verifie": "Client vérifié",
  "atelier.cta.titre": "Venez voir. On vous attend à l'atelier.",
  "atelier.cta.description": "Un essai, une estimation, une question sur un import : appelez ou passez, on s'occupe du reste.",
  "catalogue.hero.titre": "Trouvez le véhicule qui vous correspond",
  "catalogue.hero.titreMobile": "Votre prochain véhicule.",
  "catalogue.hero.description": "Filtrez l'inventaire par service, marque ou mot-clé. Chaque véhicule est inspecté et documenté avant sa mise en ligne.",
  "catalogue.hero.descriptionMobile": "Une sélection vérifiée, et une équipe à vos côtés pour choisir.",
  "catalogue.temoignages.titre": "Avis clients vérifiés",
  "catalogue.cta.description": "Un véhicule précis en tête ? Nous le cherchons pour vous.",
  "transit.etape1.description": "Vous nous indiquez le véhicule recherché et votre budget.",
  "transit.etape2.titre": "Sélection du véhicule",
  "transit.etape2.description": "Nous trouvons le meilleur véhicule en Europe, USA ou Dubaï.",
  "transit.etape3.titre": "Achat et formalités",
  "transit.etape3.description": "Nous achetons le véhicule et gérons toutes les formalités.",
  "transit.etape4.titre": "Transport maritime",
  "transit.etape4.description": "Votre véhicule est expédié par voie maritime jusqu'au Mali.",
  "transit.etape5.titre": "Livraison à Bamako",
  "transit.etape5.description": "Dédouanement effectué et livraison de votre véhicule à Bamako.",
  "transit.avantage1.titre": "Transparence",
  "transit.avantage1.description": "Un devis clair, sans frais cachés, communiqué dès le départ.",
  "transit.avantage2.titre": "Sécurité",
  "transit.avantage2.description": "Votre véhicule est assuré et suivi pendant tout le transport.",
  "transit.avantage3.titre": "Délai rapide",
  "transit.avantage3.description": "Une livraison en moyenne en 6 à 8 semaines après l'achat.",
  "transit.devis.titre": "Demander un Devis Personnalisé",
  "transit.devis.description": "Expliquez-nous le véhicule que vous souhaitez importer : notre équipe établit un devis détaillé sous 24 heures, sans engagement.",
  "transit.devis.confirmation": "Demande envoyée ! Notre équipe vous contactera sous 24 heures.",
};

export const GROUPES_TEXTES_SITE: {
  titre: string;
  champs: { cle: CleTexteSite; libelle: string }[];
}[] = [
  {
    titre: "Accueil — Signature",
    champs: [
      ["signature.hero.titre", "Titre principal (ordinateur)"], ["signature.hero.titreMobile", "Titre principal (mobile)"],
      ["signature.hero.description", "Introduction"], ["signature.hero.services", "Bouton services"], ["signature.hero.catalogue", "Bouton véhicules"],
      ["signature.expertise.kicker", "Rubrique expertise"], ["signature.expertise.titre", "Titre expertise"], ["signature.expertise.description", "Introduction expertise"], ["signature.expertise.lien", "Lien des cartes expertise"],
      ["signature.vedettes.kicker", "Rubrique véhicules"], ["signature.vedettes.titre", "Titre véhicules"], ["signature.vedettes.description", "Introduction véhicules"],
      ["signature.vedettes.tous", "Filtre tous"], ["signature.vedettes.vente", "Filtre vente"], ["signature.vedettes.location", "Filtre location"], ["signature.vedettes.venteLien", "Lien vente"], ["signature.vedettes.locationLien", "Lien location"],
      ["signature.engagements.kicker", "Rubrique engagements"], ["signature.engagements.titre", "Titre engagements"], ["signature.engagements.description", "Introduction engagements ({anciennete} est remplacé par l’ancienneté)"],
      ["signature.temoignages.kicker", "Rubrique témoignages"], ["signature.temoignages.titre", "Titre témoignages"], ["signature.temoignages.description", "Introduction témoignages"], ["signature.temoignages.verifie", "Mention sous le nom du client"],
      ["signature.cta.titre", "Titre appel à l'action"], ["signature.cta.description", "Texte appel à l'action"], ["signature.cta.contact", "Bouton contact"], ["signature.cta.catalogue", "Bouton catalogue"],
    ].map(([cle, libelle]) => ({ cle: cle as CleTexteSite, libelle: libelle as string })),
  },
  {
    titre: "Accueil — Atelier",
    champs: [
      ["atelier.hero.kicker", "Rubrique principale"], ["atelier.hero.titre", "Titre principal (ordinateur)"], ["atelier.hero.titreMobile", "Titre principal (mobile)"],
      ["atelier.hero.description", "Introduction (ordinateur)"], ["atelier.hero.descriptionMobile", "Introduction (mobile)"], ["atelier.hero.catalogue", "Bouton catalogue"], ["atelier.hero.rendezVous", "Bouton rendez-vous"],
      ["atelier.hero.legende", "Légende du visuel"], ["atelier.hero.activites", "Activités affichées"], ["atelier.hero.promesse", "Promesse du visuel"],
      ["atelier.stats.experience", "Libellé expérience"], ["atelier.stats.vehicules", "Libellé véhicules"], ["atelier.stats.ville", "Libellé ville"],
      ["atelier.services.kicker", "Rubrique services"], ["atelier.services.titre", "Titre services"], ["atelier.services.lien", "Lien services"], ["atelier.services.plus", "Lien des cartes"],
      ["atelier.parc.kicker", "Rubrique véhicules"], ["atelier.parc.titre", "Titre véhicules"], ["atelier.parc.vide", "Message sans véhicule"], ["atelier.parc.tarifLocation", "Libellé tarif location"], ["atelier.parc.prix", "Libellé prix"], ["atelier.parc.fiche", "Bouton fiche véhicule"], ["atelier.parc.venteLien", "Lien vente"], ["atelier.parc.locationLien", "Lien location"],
      ["atelier.methode.kicker", "Rubrique méthode"], ["atelier.methode.titre", "Titre méthode"], ["atelier.methode.description", "Description méthode"],
      ["atelier.temoignages.kicker", "Rubrique témoignages"], ["atelier.temoignages.titre", "Titre témoignages"], ["atelier.temoignages.verifie", "Mention sous le nom du client"],
      ["atelier.cta.kicker", "Rubrique appel à l'action"], ["atelier.cta.titre", "Titre appel à l'action"], ["atelier.cta.description", "Texte appel à l'action"], ["atelier.cta.contact", "Bouton contact"], ["atelier.cta.services", "Bouton services"],
    ].map(([cle, libelle]) => ({ cle: cle as CleTexteSite, libelle: libelle as string })),
  },
  {
    titre: "Accueil — Catalogue",
    champs: [
      ["catalogue.hero.titre", "Titre principal (ordinateur)"], ["catalogue.hero.titreMobile", "Titre principal (mobile)"], ["catalogue.hero.description", "Introduction (ordinateur)"], ["catalogue.hero.descriptionMobile", "Introduction (mobile)"],
      ["catalogue.hero.typeTous", "Option achat et location"], ["catalogue.hero.typeTousMobile", "Option tous (mobile)"], ["catalogue.hero.typeVente", "Option achat"], ["catalogue.hero.typeLocation", "Option location"], ["catalogue.hero.recherche", "Exemple recherche (ordinateur)"], ["catalogue.hero.rechercheMobile", "Exemple recherche (mobile)"], ["catalogue.hero.rechercher", "Bouton recherche"],
      ["catalogue.hero.louer", "Lien location"], ["catalogue.hero.importer", "Lien importation"], ["catalogue.hero.suivre", "Lien suivi demande"],
      ["catalogue.rayons.titre", "Titre des services"], ["catalogue.rayons.lien", "Lien services"], ["catalogue.inventaire.titre", "Titre inventaire"], ["catalogue.inventaire.lien", "Lien catalogue"],
      ["catalogue.inventaire.videTitre", "Titre sans résultat"], ["catalogue.inventaire.videDescription", "Texte sans résultat"], ["catalogue.inventaire.reinitialiser", "Bouton réinitialisation"], ["catalogue.inventaire.demander", "Bouton demande"],
      ["catalogue.temoignages.titre", "Titre témoignages"], ["catalogue.temoignages.stats", "Statistique témoignages ({taux} et {ventes} sont remplacés automatiquement)"], ["catalogue.cta.description", "Texte appel à l'action"], ["catalogue.cta.demander", "Bouton appel à l'action"],
    ].map(([cle, libelle]) => ({ cle: cle as CleTexteSite, libelle: libelle as string })),
  },
  {
    titre: "Repères communs",
    champs: [
      ["commun.chiffres.titre", "Titre des chiffres clés"], ["commun.chiffres.experience", "Libellé expérience"],
      ["commun.chiffres.vehicules", "Libellé catalogue"], ["commun.chiffres.continents", "Libellé importation"],
      ["commun.chiffres.clients", "Libellé clients"],
    ].map(([cle, libelle]) => ({ cle: cle as CleTexteSite, libelle: libelle as string })),
  },
  {
    titre: "Page Transit — étapes et engagements",
    champs: [
      ["transit.etape1.titre", "Étape 1 — titre"], ["transit.etape1.description", "Étape 1 — description"], ["transit.etape2.titre", "Étape 2 — titre"], ["transit.etape2.description", "Étape 2 — description"],
      ["transit.etape3.titre", "Étape 3 — titre"], ["transit.etape3.description", "Étape 3 — description"], ["transit.etape4.titre", "Étape 4 — titre"], ["transit.etape4.description", "Étape 4 — description"],
      ["transit.etape5.titre", "Étape 5 — titre"], ["transit.etape5.description", "Étape 5 — description"], ["transit.avantage1.titre", "Atout 1 — titre"], ["transit.avantage1.description", "Atout 1 — description"],
      ["transit.avantage2.titre", "Atout 2 — titre"], ["transit.avantage2.description", "Atout 2 — description"], ["transit.avantage3.titre", "Atout 3 — titre"], ["transit.avantage3.description", "Atout 3 — description"],
      ["transit.visuel.kicker", "Rubrique sur le visuel"], ["transit.visuel.legende", "Légende du visuel"],
      ["transit.devis.titre", "Titre de la demande de devis"], ["transit.devis.description", "Introduction de la demande de devis"],
      ["transit.devis.confirmation", "Confirmation d'envoi"], ["transit.devis.autre", "Bouton nouvelle demande"],
    ].map(([cle, libelle]) => ({ cle: cle as CleTexteSite, libelle: libelle as string })),
  },
];

const EVENEMENT = "autoprime:textes-site-updated";
const CLE_STOCKAGE = "autoprime:textes-site";

function lire(): TextesSite {
  let stockes: Record<string, unknown> = {};
  try {
    const brut = window.localStorage.getItem(CLE_STOCKAGE);
    if (brut) stockes = JSON.parse(brut) as Record<string, unknown>;
  } catch {
    stockes = {};
  }
  return Object.fromEntries(
    Object.entries(TEXTES_SITE_PAR_DEFAUT).map(([cle, valeur]) => [
      cle,
      typeof stockes[cle] === "string" && stockes[cle] !== ANCIENS_TEXTES_PAR_DEFAUT[cle as CleTexteSite]
        ? stockes[cle]
        : valeur,
    ]),
  ) as TextesSite;
}

let cache = lire();
const abonnes = new Set<() => void>();

function notifier() {
  cache = lire();
  abonnes.forEach((abonne) => abonne());
}

if (typeof window !== "undefined") {
  window.addEventListener(EVENEMENT, notifier);
  window.addEventListener("storage", (event) => {
    if (!event.key || event.key === CLE_STOCKAGE) notifier();
  });
}

export function useTextesSite(): TextesSite {
  return useSyncExternalStore(
    (abonne) => {
      abonnes.add(abonne);
      return () => abonnes.delete(abonne);
    },
    () => cache,
    () => TEXTES_SITE_PAR_DEFAUT as TextesSite,
  );
}

export function lireTextesSite(): TextesSite {
  return lire();
}

let initialisationTextes: Promise<"saved" | "local" | "loaded" | "unknown"> | null = null;

/** Importe le contenu initial dans la base une seule fois, sans écraser l'existant. */
export function initialiserTextesSite(): Promise<"saved" | "local" | "loaded" | "unknown"> {
  if (initialisationTextes) return initialisationTextes;
  initialisationTextes = (async () => {
    await chargerParametresSite();
    const present = parametreSitePresent("textes-pages");
    if (present === null) return "unknown";
    if (present) return "loaded";
    return (await enregistrerTextesSite({ ...TEXTES_SITE_PAR_DEFAUT })) ? "saved" : "local";
  })();
  return initialisationTextes;
}

export async function enregistrerTextesSite(textes: TextesSite): Promise<boolean> {
  const complets = Object.fromEntries(
    Object.keys(TEXTES_SITE_PAR_DEFAUT).map((cle) => [
      cle,
      typeof textes[cle as CleTexteSite] === "string"
        ? textes[cle as CleTexteSite]
        : TEXTES_SITE_PAR_DEFAUT[cle as CleTexteSite],
    ]),
  ) as TextesSite;
  try {
    window.localStorage.setItem(CLE_STOCKAGE, JSON.stringify(complets));
  } catch {
    // L'enregistrement distant reste possible si le stockage local est indisponible.
  }
  window.dispatchEvent(new Event(EVENEMENT));
  return enregistrerParametreSite("textes-pages", complets);
}