import { useEffect, useState } from "react";
import { endPoint } from "@/config/api";

export type TypeMediaAccueil = "image" | "video";

export interface MediaAccueilElement {
  id: string;
  type: TypeMediaAccueil;
  source: string;
}

export interface MediaAccueil {
  type: TypeMediaAccueil;
  source: string;
  galerieAtelier?: MediaAccueilElement[];
  fondIntegralAtelier?: boolean;
}

export const MEDIA_ACCUEIL_DEFAUT: MediaAccueil = {
  type: "image",
  source: "/images/vehicules/toyota-land-cruiser.jpg",
  fondIntegralAtelier: false,
};

const CLE = "autoprime:accueil-media";
const EVENEMENT = "autoprime:accueil-updated";

function lireMediaAccueil(): MediaAccueil {
  try {
    const brut = window.localStorage.getItem(CLE);
    if (!brut) return MEDIA_ACCUEIL_DEFAUT;
    const valeur = JSON.parse(brut) as Partial<MediaAccueil>;
    const galerieAtelier = Array.isArray(valeur.galerieAtelier)
      ? valeur.galerieAtelier
          .filter((element): element is MediaAccueilElement =>
            typeof element?.id === "string"
            && typeof element.source === "string"
            && (element.type === "image" || element.type === "video"),
          )
          .slice(0, 12)
      : undefined;
    return {
      type: valeur.type === "video" ? "video" : "image",
      source: typeof valeur.source === "string" ? valeur.source : "",
      ...(galerieAtelier ? { galerieAtelier } : {}),
      fondIntegralAtelier: valeur.fondIntegralAtelier === true,
    };
  } catch {
    return MEDIA_ACCUEIL_DEFAUT;
  }
}

export function sourceMediaValide(source: string): boolean {
  const valeur = source.trim();
  if (!valeur) return true;
  if (valeur.startsWith("/") && !valeur.startsWith("//")) return true;
  try {
    const url = new URL(valeur);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function urlMediaAccueil(source: string): string {
  return source.startsWith("/api/site/media/") || source.startsWith("/api/site/medias/")
    ? endPoint(source)
    : source;
}

export function useMediaAccueil(): MediaAccueil {
  const [media, setMedia] = useState(lireMediaAccueil);

  useEffect(() => {
    const actualiser = () => setMedia(lireMediaAccueil());
    window.addEventListener(EVENEMENT, actualiser);
    window.addEventListener("storage", actualiser);
    actualiser();
    return () => {
      window.removeEventListener(EVENEMENT, actualiser);
      window.removeEventListener("storage", actualiser);
    };
  }, []);

  return media;
}

export function definirMediaAccueil(media: MediaAccueil) {
  const valeur: MediaAccueil = {
    type: media.type === "video" ? "video" : "image",
    source: media.source.trim(),
    ...(media.galerieAtelier
      ? { galerieAtelier: media.galerieAtelier.slice(0, 12) }
      : {}),
    fondIntegralAtelier: media.fondIntegralAtelier === true,
  };
  try {
    window.localStorage.setItem(CLE, JSON.stringify(valeur));
    window.dispatchEvent(new Event(EVENEMENT));
  } catch {
    // Le navigateur peut refuser l'accès au stockage local.
  }
}

export function reinitialiserMediaAccueil() {
  try {
    window.localStorage.removeItem(CLE);
    window.dispatchEvent(new Event(EVENEMENT));
  } catch {
    // Le navigateur peut refuser l'accès au stockage local.
  }
}
