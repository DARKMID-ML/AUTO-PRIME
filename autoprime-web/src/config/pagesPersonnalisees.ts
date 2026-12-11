import { useSyncExternalStore } from "react";
import { enregistrerParametreSite } from "@/config/parametresSite";
import type { PagePersonnalisee, ServicePageSection } from "@/types/admin";

const CLE = "autoprime:pages-libres";
const EVENEMENT = "autoprime:pages-libres-updated";

function estSection(value: unknown): value is ServicePageSection {
  if (!value || typeof value !== "object") return false;
  const section = value as Record<string, unknown>;
  if (typeof section.id !== "string" || typeof section.title !== "string") return false;
  if (section.type === "text") return typeof section.text === "string";
  if (section.type === "image") return typeof section.text === "string" && typeof section.imageUrl === "string";
  if (section.type === "video") return typeof section.text === "string" && typeof section.videoUrl === "string";
  if (section.type === "list") return Array.isArray(section.items) && section.items.every((item) => typeof item === "string");
  if (section.type === "cta") return typeof section.text === "string" && typeof section.buttonLabel === "string" && typeof section.href === "string";
  return false;
}

function estPage(value: unknown): value is PagePersonnalisee {
  if (!value || typeof value !== "object") return false;
  const page = value as Record<string, unknown>;
  return typeof page.id === "string" &&
    typeof page.slug === "string" &&
    typeof page.titre === "string" &&
    typeof page.surtitre === "string" &&
    typeof page.chapeau === "string" &&
    typeof page.imageUrl === "string" &&
    typeof page.publiee === "boolean" &&
    typeof page.afficherDansMenu === "boolean" &&
    (page.pageLayout === "narrow" || page.pageLayout === "standard" || page.pageLayout === "wide") &&
    Array.isArray(page.sections) && page.sections.every(estSection);
}

function lire(): PagePersonnalisee[] {
  try {
    const raw = window.localStorage.getItem(CLE);
    if (!raw) return [];
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? value.filter(estPage) : [];
  } catch {
    return [];
  }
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
    if (!event.key || event.key === CLE) notifier();
  });
}

export function usePagesPersonnalisees(): PagePersonnalisee[] {
  return useSyncExternalStore(
    (abonne) => {
      abonnes.add(abonne);
      return () => abonnes.delete(abonne);
    },
    () => cache,
    () => cache,
  );
}

export async function enregistrerPagesPersonnalisees(pages: PagePersonnalisee[]): Promise<boolean> {
  const valeur = pages.length ? JSON.stringify(pages) : null;
  if (valeur && valeur.length > 900_000) return false;
  try {
    if (valeur) window.localStorage.setItem(CLE, valeur);
    else window.localStorage.removeItem(CLE);
  } catch {
    // L'interface conserve l'état courant même si le stockage local est plein.
  }
  notifier();
  return enregistrerParametreSite("pages-libres", valeur ? pages : null);
}

export function normaliserSlugPage(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}

export function slugPageValide(value: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 60;
}

export function imagePageValide(value: string): boolean {
  const source = value.trim();
  return (source.startsWith("/") && !source.startsWith("//")) || /^https:\/\//i.test(source);
}
