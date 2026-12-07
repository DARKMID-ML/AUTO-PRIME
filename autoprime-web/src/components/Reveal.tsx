import { useEffect, useRef, useState, type ReactNode } from "react"

// Direction de l'apparition. Chaque composition choisit son vocabulaire :
// « up » pour Signature, « wipe »/« left » pour Atelier, « quick » pour Catalogue.
export type RevealVariant = "up" | "left" | "right" | "zoom" | "wipe"
export type RevealSpeed = "base" | "snappy" | "quick"

// Props du composant : un contenu à afficher progressivement au scroll
interface RevealProps {
  children: ReactNode
  // Classes Tailwind additionnelles (grille, marges...)
  className?: string
  // Délai avant l'animation (en ms) — permet d'écarter les cartes
  delay?: number
  // Direction de l'entrée (défaut : montée douce)
  variant?: RevealVariant
  // Durée : base 800 ms, snappy 500 ms (Atelier), quick 360 ms (Catalogue)
  speed?: RevealSpeed
}

const CLASSES_VARIANTE: Record<RevealVariant, string> = {
  up: "",
  left: "reveal--left",
  right: "reveal--right",
  zoom: "reveal--zoom",
  wipe: "reveal--wipe",
}

const CLASSES_VITESSE: Record<RevealSpeed, string> = {
  base: "",
  snappy: "reveal--snappy",
  quick: "reveal--quick",
}

// Enveloppe un bloc de page et le fait apparaître lorsqu'il entre dans le viewport.
// Respecte prefers-reduced-motion via les règles CSS .reveal* dans index.css.
export default function Reveal({
  children,
  className = "",
  delay = 0,
  variant = "up",
  speed = "base",
}: RevealProps) {
  const elementRef = useRef<HTMLDivElement>(null)
  // Repli sécurisé : sans IntersectionObserver, le contenu est visible d'emblée
  const [visible, setVisible] = useState(
    () => typeof IntersectionObserver === "undefined"
  )

  useEffect(() => {
    // Pas d'observer possible : rien à faire (déjà visible)
    if (typeof IntersectionObserver === "undefined") return

    const element = elementRef.current
    if (!element) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true)
            // Une seule fois : on n'observe plus après l'apparition
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    )

    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={elementRef}
      className={`reveal ${CLASSES_VARIANTE[variant]} ${CLASSES_VITESSE[speed]} ${
        visible ? "is-visible" : ""
      } ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}
