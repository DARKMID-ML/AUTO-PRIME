import type { ServicePageLayout } from "@/types/admin";

const LARGEURS: Record<ServicePageLayout, string> = {
  narrow: "max-w-4xl",
  standard: "max-w-7xl",
  wide: "max-w-[92rem]",
};

export function largeurPageService(layout: ServicePageLayout | undefined): string {
  return LARGEURS[layout ?? "standard"];
}
