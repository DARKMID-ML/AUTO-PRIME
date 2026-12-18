import { NavLink } from "react-router-dom"
import type { LienNavigation } from "@/config/nav"

type Variante = "atelier" | "catalogue" | "signature"

interface MenuServicesProps {
  parent: LienNavigation
  pages: LienNavigation[]
  variante: Variante
  mobile?: boolean
  onNavigate?: () => void
}

const classesParent: Record<Variante, string> = {
  atelier: "border-b-2 px-3 py-2 text-sm font-semibold",
  catalogue: "relative inline-flex items-center gap-1 px-4 py-3 text-[13px] font-bold uppercase tracking-wide after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:origin-left after:scale-x-0 after:bg-brand-red after:transition-transform hover:after:scale-x-100",
  signature: "group relative py-2 font-medium transition-colors",
}

const classesSousMenu: Record<Variante, string> = {
  atelier: "block border-b border-[color:var(--at-line)] px-4 py-2.5 text-sm font-semibold",
  catalogue: "block border-b border-black/10 px-4 py-3 text-xs font-semibold uppercase tracking-wide",
  signature: "block px-4 py-2.5 text-sm font-medium",
}

export default function MenuServices({ parent, pages, variante, mobile = false, onNavigate }: MenuServicesProps) {
  const classesMobile = variante === "atelier"
    ? "flex items-center justify-between border-b border-[color:var(--at-line)] py-3 text-sm font-semibold"
    : variante === "catalogue"
      ? "block border-b border-black/10 py-3 text-sm font-semibold text-text-primary"
      : "block px-3 py-2 text-base font-medium text-text-primary"

  if (mobile) {
    return (
      <div>
        <NavLink to={parent.to} onClick={onNavigate} className={({ isActive }) => `${classesMobile} ${isActive ? "text-brand-red" : "text-text-primary"}`}>
          {parent.name}
          {pages.length > 0 && <span className="material-symbols-outlined text-base text-text-muted" aria-hidden="true">expand_more</span>}
        </NavLink>
        {pages.length > 0 && (
          <div className="ml-3 border-l border-border-light pl-3">
            {pages.map((page) => (
              <NavLink key={page.to} to={page.to} onClick={onNavigate} className={({ isActive }) => `${classesSousMenu[variante]} ${isActive ? "text-brand-red" : "text-text-secondary hover:text-brand-red"}`}>
                {page.name}
              </NavLink>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="group relative">
      <NavLink
        to={parent.to}
        className={({ isActive }) => `${classesParent[variante]} ${variante === "atelier"
          ? isActive ? "border-brand-red text-brand-red" : "border-transparent text-text-primary hover:border-[color:var(--at-line)] hover:text-brand-red"
          : isActive ? "text-brand-red" : "text-text-primary hover:text-brand-red"}`}
      >
        {parent.name}
        {pages.length > 0 && <span className="material-symbols-outlined text-base" aria-hidden="true">expand_more</span>}
        {variante === "signature" && <span className="absolute -bottom-0.5 left-0 h-0.5 w-0 bg-brand-red transition-all duration-300 group-hover:w-full" />}
      </NavLink>
      {pages.length > 0 && (
        <div className="invisible absolute left-0 top-full z-50 min-w-56 border border-border-light bg-white py-1 opacity-0 shadow-xl transition-[opacity,visibility] group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
          {pages.map((page) => (
            <NavLink
              key={page.to}
              to={page.to}
              className={({ isActive }) => `${classesSousMenu[variante]} ${isActive ? "text-brand-red" : "text-text-primary hover:bg-brand-light hover:text-brand-red"}`}
            >
              {page.name}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  )
}