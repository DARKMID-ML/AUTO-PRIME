import { useEffect, useMemo, useRef, useState } from "react";
import { useMediaAccueil, urlMediaAccueil, type MediaAccueilElement } from "@/config/accueil";

interface AccueilHeroCarouselProps {
  fallback: string;
  className: string;
  ariaLabel?: string;
  controlsClassName?: string;
  fallbackClassName?: string;
}

/** Défilement manuel et automatique des médias du hero d'accueil. */
export default function AccueilHeroCarousel({ fallback, className, ariaLabel = "Galerie de l'accueil", controlsClassName = "right-4 top-4 sm:right-5 sm:top-5", fallbackClassName }: AccueilHeroCarouselProps) {
  const media = useMediaAccueil();
  const slides = useMemo<MediaAccueilElement[]>(() => {
    if (media.galerieAtelier?.length) return media.galerieAtelier;
    if (media.source.trim()) {
      return [{ id: "media-accueil", type: media.type, source: media.source }];
    }
    return fallback ? [{ id: "image-defaut", type: "image", source: fallback }] : [];
  }, [fallback, media]);
  const [index, setIndex] = useState(0);
  const [survol, setSurvol] = useState(false);
  const [focus, setFocus] = useState(false);
  const [pauseManuelle, setPauseManuelle] = useState(false);
  const [mouvementReduit, setMouvementReduit] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const videoRef = useRef<HTMLVideoElement>(null);
  const enPause = survol || focus || pauseManuelle || mouvementReduit;
  const indexActif = slides.length > 0 ? index % slides.length : 0;
  const diapositive = slides[indexActif];
  const imageClassName = fallbackClassName && !media.galerieAtelier?.length && !media.source.trim()
    ? `${className} ${fallbackClassName}`
    : className;

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const actualiser = () => setMouvementReduit(preference.matches);
    preference.addEventListener("change", actualiser);
    return () => preference.removeEventListener("change", actualiser);
  }, []);

  useEffect(() => {
    if (slides.length < 2 || enPause) return;
    const minuterie = window.setInterval(() => {
      setIndex((actuel) => (actuel + 1) % slides.length);
    }, 7000);
    return () => window.clearInterval(minuterie);
  }, [enPause, slides.length]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (enPause) {
      video.pause();
    } else {
      void video.play().catch(() => undefined);
    }
  }, [diapositive?.id, enPause]);

  function allerA(etape: number) {
    setIndex((actuel) => (actuel + etape + slides.length) % slides.length);
  }

  if (!diapositive) return null;

  return (
    <div
      className="absolute inset-0"
      role="region"
      aria-roledescription="carrousel"
      aria-label={ariaLabel}
      onMouseEnter={() => setSurvol(true)}
      onMouseLeave={() => setSurvol(false)}
      onFocusCapture={() => setFocus(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocus(false);
      }}
    >
      {diapositive.type === "video" ? (
        <video
          ref={videoRef}
          key={diapositive.id}
          src={urlMediaAccueil(diapositive.source)}
          className={className}
          muted
          loop
          playsInline
          aria-hidden="true"
        />
      ) : (
        <img
          key={diapositive.id}
          src={urlMediaAccueil(diapositive.source)}
          alt=""
          className={imageClassName}
          aria-hidden="true"
          fetchPriority="high"
        />
      )}

      {slides.length > 1 && (
        <div className={`absolute z-20 flex items-center gap-1 border border-white/25 bg-black/45 p-1 text-white backdrop-blur-sm ${controlsClassName}`}>
          <span className="px-2 text-xs tabular-nums" aria-live={enPause ? "polite" : "off"}>
            {indexActif + 1} / {slides.length}
          </span>
          <button
            type="button"
            onClick={() => allerA(-1)}
            className="grid size-10 place-items-center transition-colors hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            aria-label="Média précédent"
          >
            <span className="material-symbols-outlined" aria-hidden="true">chevron_left</span>
          </button>
          {!mouvementReduit && (
            <button
              type="button"
              onClick={() => setPauseManuelle((pause) => !pause)}
              className="grid size-10 place-items-center transition-colors hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
              aria-label={pauseManuelle ? "Reprendre le défilement" : "Mettre le défilement en pause"}
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                {pauseManuelle ? "play_arrow" : "pause"}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={() => allerA(1)}
            className="grid size-10 place-items-center transition-colors hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            aria-label="Média suivant"
          >
            <span className="material-symbols-outlined" aria-hidden="true">chevron_right</span>
          </button>
        </div>
      )}
    </div>
  );
}
