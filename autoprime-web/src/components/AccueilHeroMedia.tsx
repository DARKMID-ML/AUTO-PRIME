import { useMediaAccueil, sourceMediaValide } from "@/config/accueil";

interface AccueilHeroMediaProps {
  className: string;
  fallback?: string;
}

/** Média décoratif du hero d'accueil, personnalisable dans Apparence du site. */
export default function AccueilHeroMedia({ className, fallback }: AccueilHeroMediaProps) {
  const media = useMediaAccueil();
  const sourcePersonnalisee = media.source.trim();
  const source = sourcePersonnalisee && sourceMediaValide(sourcePersonnalisee)
    ? sourcePersonnalisee
    : fallback;

  if (!source) return null;

  if (source === sourcePersonnalisee && media.type === "video") {
    return (
      <video
        src={source}
        className={className}
        autoPlay
        muted
        loop
        playsInline
        aria-hidden="true"
      />
    );
  }

  return <img src={source} alt="" className={className} aria-hidden="true" fetchPriority="high" />;
}
